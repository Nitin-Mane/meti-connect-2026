const HEADERS = {
  Interns:["id","keyHash","status","name","country","role","company","bio","linkedin","whatsapp","instagram","line","createdAt","updatedAt","quote","prefecture","city","latitude","longitude","facebook","japaneseName","companyLogo"],
  Countries:["code","nameEn","nameJa","flag"],
  Photos:["id","fileId","updatedAt"],
  Messages:["id","message","updatedAt"],
  Admins:["keyHash","label","enabled","email"],
  Accounts:["id","label","keyHash","status","updatedAt","email"],
  Adventures:["id","ownerId","title","city","topic","caption","fileId","status","updatedAt"],
  Form_Intake:["id","kind","submittedAt","email","answers","status"],
  Settings:["key","value"],
  Consent:["id","publish","poster","version","updatedAt","pdf"],
  Activity_Log:["time","id","action"]
};

function setup_() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty("SHEET_ID")) {
    const sheet = SpreadsheetApp.create("METI_Connect_2026");
    props.setProperty("SHEET_ID",sheet.getId());
    const first = sheet.getSheets()[0];
    first.setName("Interns");
  }
  if (!props.getProperty("FOLDER_ID")) {
    const folder = DriveApp.createFolder("METI_Connect_2026 Portraits");
    props.setProperty("FOLDER_ID",folder.getId());
  }
  const sheet = SpreadsheetApp.openById(props.getProperty("SHEET_ID"));
  Object.entries(HEADERS).forEach(([name,headers]) => {
    const tab = sheet.getSheetByName(name) || sheet.insertSheet(name);
    tab.getRange(1,1,1,headers.length).setValues([headers]);
    tab.setFrozenRows(1);
  });
  const intake = sheet.getSheetByName("Form_Intake");
  const approval = SpreadsheetApp.newDataValidation().requireValueInList(["pending","reviewed","approved"],true).setAllowInvalid(false).build();
  intake.getRange(2,6,intake.getMaxRows()-1,1).setDataValidation(approval);
  const countrySheet = sheet.getSheetByName("Countries");
  if (countrySheet.getLastRow() === 1) {
    const values = COUNTRY_NAMES.map(([code,nameEn,nameJa]) => [
      code,nameEn,nameJa,String.fromCodePoint(...code.split("").map(character => 127397+character.charCodeAt(0)))
    ]);
    countrySheet.getRange(2,1,values.length,4).setValues(values);
  }
  const adminEmail = emailInput_(props.getProperty("ADMIN_EMAIL"));
  if (adminEmail && !read_(tabs_(),"Admins").some(admin => admin.enabled === true && admin.email === adminEmail)) addAdmin_();
  if (!adminEmail) console.log("Set the ADMIN_EMAIL script property, then run setup_ again to issue the administrator password.");
  console.log("Spreadsheet: "+sheet.getUrl());
  console.log("Drive: https://drive.google.com/drive/folders/"+props.getProperty("FOLDER_ID"));
}

function newSecret_() {
  return Utilities.getUuid().replace(/-/g,"")+Utilities.getUuid().replace(/-/g,"");
}

function addAdmin_() {
  const db = tabs_();
  const email = emailInput_(db.props.getProperty("ADMIN_EMAIL"));
  if (!email) fail_("Set ADMIN_EMAIL in Script Properties.");
  const existing = read_(db,"Admins").find(admin => admin.email === email);
  const key = newSecret_();
  const requests = [];
  write_(db,requests,"Admins",{keyHash:digest_(key),label:"Yearbook administrator",enabled:true,email},existing?.sheetRow);
  Sheets.Spreadsheets.batchUpdate({requests},db.id);
  console.log("Administrator email: "+email);
  console.log("Administrator password (store privately): "+key);
}

function doGet(e) {
  if (e.parameter.health === "1") {
    const props = PropertiesService.getScriptProperties();
    const origin = props.getProperty("METI_WEBSITE_ORIGIN");
    const ready = Boolean(origin && props.getProperty("METI_SYNC_READY_ORIGIN") === origin);
    return ContentService.createTextOutput(JSON.stringify({ready}))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const nonce = String(e.parameter.bridge || "");
  if (!/^[a-f0-9-]{36}$/i.test(nonce)) return HtmlService.createHtmlOutput("METI Connect yearbook service");
  const template = HtmlService.createTemplateFromFile("Bridge");
  template.nonce = nonce;
  const origin = PropertiesService.getScriptProperties().getProperty("METI_WEBSITE_ORIGIN") || "";
  template.origins = /^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(origin) ? [origin] : [];
  return template.evaluate().setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function rpc(action,payload) {
  try {
    const request = payload || {};
    const lock = LockService.getScriptLock();
    const mutates = action === "adminFormReview" || action === "adminFilmSave";
    if (mutates) lock.waitLock(15000);
    try {
      return {ok:true,value:run_(action,request)};
    } finally {
      if (mutates) lock.releaseLock();
    }
  } catch (error) {
    if (!error.isPublic) console.error(error.stack || String(error));
    return {ok:false,error:error.isPublic ? error.message : "The service could not complete the request."};
  }
}

function fail_(message) {
  const error = new Error(message);
  error.isPublic = true;
  throw error;
}
function digest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value,Utilities.Charset.UTF_8)
    .map(byte => ("0"+(byte & 255).toString(16)).slice(-2)).join("");
}
function equals_(a,b) {
  a = String(a || ""); b = String(b || "");
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i=0;i<a.length;i++) difference |= a.charCodeAt(i)^b.charCodeAt(i);
  return difference === 0;
}
function tabs_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("SHEET_ID");
  if (!id) fail_("The yearbook is not configured.");
  return {props,id,sheet:SpreadsheetApp.openById(id)};
}
function read_(db,name) {
  return db.sheet.getSheetByName(name).getDataRange().getValues().slice(1).map((row,index) => {
    const record = Object.fromEntries(HEADERS[name].map((key,column) => [key,row[column]]));
    record.sheetRow=index+1;
    return record;
  });
}
function write_(db,requests,name,data,rowIndex) {
  const sheetId = db.sheet.getSheetByName(name).getSheetId();
  const values = HEADERS[name].map(key => {
    const value = data[key] ?? "";
    return {userEnteredValue:typeof value === "boolean" ? {boolValue:value} : {stringValue:String(value)}};
  });
  const rows = [{values}];
  if (rowIndex == null) requests.push({appendCells:{sheetId,rows,fields:"userEnteredValue"}});
  else requests.push({updateCells:{start:{sheetId,rowIndex,columnIndex:0},rows,fields:"userEnteredValue"}});
}
function run_(action,request) {
  const routes = ["directory","formPhoto","adminSignIn","adminFilm","adminFilmSave","adminFormIntake","adminFormReview"];
  if (!routes.includes(action)) fail_("Invalid action.");
  const db = tabs_();
  if (action.startsWith("admin")) {
    const key = textInput_(request.key);
    const email = action === "adminSignIn" ? emailInput_(request.email) : "";
    const hashed = key && key.length <= 100 && digest_(key);
    const valid = hashed && read_(db,"Admins").some(admin => admin.enabled === true &&
      (action !== "adminSignIn" || Boolean(email && admin.email === email)) && equals_(admin.keyHash,hashed));
    if (!valid) fail_("Email or password is incorrect.");
    if (action === "adminSignIn") return {};
    if (action === "adminFilm") return filmSettings_(db).film;
    if (action === "adminFilmSave") return saveFilm_(db,request,new Date().toISOString());
    return reviewIntake_(db,action,request);
  }

  const content = publishedFormContent_(db);
  if (action === "formPhoto") return publishedFormPhoto_(content,request);
  const film = filmSettings_(db).film;
  return {
    profiles:content.profiles,
    adventures:content.adventures,
    film:film.published ? film : {published:false},
    forms:intakeFormLinks_(db.props)
  };
}

const COUNTRY_NAMES = [
  ["AD","Andorra","アンドラ"],
  ["AE","United Arab Emirates","アラブ首長国連邦"],
  ["AF","Afghanistan","アフガニスタン"],
  ["AG","Antigua & Barbuda","アンティグア・バーブーダ"],
  ["AI","Anguilla","アンギラ"],
  ["AL","Albania","アルバニア"],
  ["AM","Armenia","アルメニア"],
  ["AO","Angola","アンゴラ"],
  ["AQ","Antarctica","南極"],
  ["AR","Argentina","アルゼンチン"],
  ["AS","American Samoa","米領サモア"],
  ["AT","Austria","オーストリア"],
  ["AU","Australia","オーストラリア"],
  ["AW","Aruba","アルバ"],
  ["AX","Åland Islands","オーランド諸島"],
  ["AZ","Azerbaijan","アゼルバイジャン"],
  ["BA","Bosnia & Herzegovina","ボスニア・ヘルツェゴビナ"],
  ["BB","Barbados","バルバドス"],
  ["BD","Bangladesh","バングラデシュ"],
  ["BE","Belgium","ベルギー"],
  ["BF","Burkina Faso","ブルキナファソ"],
  ["BG","Bulgaria","ブルガリア"],
  ["BH","Bahrain","バーレーン"],
  ["BI","Burundi","ブルンジ"],
  ["BJ","Benin","ベナン"],
  ["BL","St. Barthélemy","サン・バルテルミー"],
  ["BM","Bermuda","バミューダ"],
  ["BN","Brunei","ブルネイ"],
  ["BO","Bolivia","ボリビア"],
  ["BQ","Caribbean Netherlands","オランダ領カリブ"],
  ["BR","Brazil","ブラジル"],
  ["BS","Bahamas","バハマ"],
  ["BT","Bhutan","ブータン"],
  ["BV","Bouvet Island","ブーベ島"],
  ["BW","Botswana","ボツワナ"],
  ["BY","Belarus","ベラルーシ"],
  ["BZ","Belize","ベリーズ"],
  ["CA","Canada","カナダ"],
  ["CC","Cocos (Keeling) Islands","ココス(キーリング)諸島"],
  ["CD","Congo - Kinshasa","コンゴ民主共和国(キンシャサ)"],
  ["CF","Central African Republic","中央アフリカ共和国"],
  ["CG","Congo - Brazzaville","コンゴ共和国(ブラザビル)"],
  ["CH","Switzerland","スイス"],
  ["CI","Côte d’Ivoire","コートジボワール"],
  ["CK","Cook Islands","クック諸島"],
  ["CL","Chile","チリ"],
  ["CM","Cameroon","カメルーン"],
  ["CN","China","中国"],
  ["CO","Colombia","コロンビア"],
  ["CR","Costa Rica","コスタリカ"],
  ["CU","Cuba","キューバ"],
  ["CV","Cape Verde","カーボベルデ"],
  ["CW","Curaçao","キュラソー"],
  ["CX","Christmas Island","クリスマス島"],
  ["CY","Cyprus","キプロス"],
  ["CZ","Czechia","チェコ"],
  ["DE","Germany","ドイツ"],
  ["DJ","Djibouti","ジブチ"],
  ["DK","Denmark","デンマーク"],
  ["DM","Dominica","ドミニカ国"],
  ["DO","Dominican Republic","ドミニカ共和国"],
  ["DZ","Algeria","アルジェリア"],
  ["EC","Ecuador","エクアドル"],
  ["EE","Estonia","エストニア"],
  ["EG","Egypt","エジプト"],
  ["EH","Western Sahara","西サハラ"],
  ["ER","Eritrea","エリトリア"],
  ["ES","Spain","スペイン"],
  ["ET","Ethiopia","エチオピア"],
  ["FI","Finland","フィンランド"],
  ["FJ","Fiji","フィジー"],
  ["FK","Falkland Islands","フォークランド諸島"],
  ["FM","Micronesia","ミクロネシア連邦"],
  ["FO","Faroe Islands","フェロー諸島"],
  ["FR","France","フランス"],
  ["GA","Gabon","ガボン"],
  ["GB","United Kingdom","イギリス"],
  ["GD","Grenada","グレナダ"],
  ["GE","Georgia","ジョージア"],
  ["GF","French Guiana","仏領ギアナ"],
  ["GG","Guernsey","ガーンジー"],
  ["GH","Ghana","ガーナ"],
  ["GI","Gibraltar","ジブラルタル"],
  ["GL","Greenland","グリーンランド"],
  ["GM","Gambia","ガンビア"],
  ["GN","Guinea","ギニア"],
  ["GP","Guadeloupe","グアドループ"],
  ["GQ","Equatorial Guinea","赤道ギニア"],
  ["GR","Greece","ギリシャ"],
  ["GS","South Georgia & South Sandwich Islands","サウスジョージア・サウスサンドウィッチ諸島"],
  ["GT","Guatemala","グアテマラ"],
  ["GU","Guam","グアム"],
  ["GW","Guinea-Bissau","ギニアビサウ"],
  ["GY","Guyana","ガイアナ"],
  ["HK","Hong Kong SAR China","中華人民共和国香港特別行政区"],
  ["HM","Heard & McDonald Islands","ハード島・マクドナルド諸島"],
  ["HN","Honduras","ホンジュラス"],
  ["HR","Croatia","クロアチア"],
  ["HT","Haiti","ハイチ"],
  ["HU","Hungary","ハンガリー"],
  ["ID","Indonesia","インドネシア"],
  ["IE","Ireland","アイルランド"],
  ["IL","Israel","イスラエル"],
  ["IM","Isle of Man","マン島"],
  ["IN","India","インド"],
  ["IO","British Indian Ocean Territory","英領インド洋地域"],
  ["IQ","Iraq","イラク"],
  ["IR","Iran","イラン"],
  ["IS","Iceland","アイスランド"],
  ["IT","Italy","イタリア"],
  ["JE","Jersey","ジャージー"],
  ["JM","Jamaica","ジャマイカ"],
  ["JO","Jordan","ヨルダン"],
  ["JP","Japan","日本"],
  ["KE","Kenya","ケニア"],
  ["KG","Kyrgyzstan","キルギス"],
  ["KH","Cambodia","カンボジア"],
  ["KI","Kiribati","キリバス"],
  ["KM","Comoros","コモロ"],
  ["KN","St. Kitts & Nevis","セントクリストファー・ネーヴィス"],
  ["KP","North Korea","北朝鮮"],
  ["KR","South Korea","韓国"],
  ["KW","Kuwait","クウェート"],
  ["KY","Cayman Islands","ケイマン諸島"],
  ["KZ","Kazakhstan","カザフスタン"],
  ["LA","Laos","ラオス"],
  ["LB","Lebanon","レバノン"],
  ["LC","St. Lucia","セントルシア"],
  ["LI","Liechtenstein","リヒテンシュタイン"],
  ["LK","Sri Lanka","スリランカ"],
  ["LR","Liberia","リベリア"],
  ["LS","Lesotho","レソト"],
  ["LT","Lithuania","リトアニア"],
  ["LU","Luxembourg","ルクセンブルク"],
  ["LV","Latvia","ラトビア"],
  ["LY","Libya","リビア"],
  ["MA","Morocco","モロッコ"],
  ["MC","Monaco","モナコ"],
  ["MD","Moldova","モルドバ"],
  ["ME","Montenegro","モンテネグロ"],
  ["MF","St. Martin","サン・マルタン"],
  ["MG","Madagascar","マダガスカル"],
  ["MH","Marshall Islands","マーシャル諸島"],
  ["MK","North Macedonia","北マケドニア"],
  ["ML","Mali","マリ"],
  ["MM","Myanmar (Burma)","ミャンマー (ビルマ)"],
  ["MN","Mongolia","モンゴル"],
  ["MO","Macao SAR China","中華人民共和国マカオ特別行政区"],
  ["MP","Northern Mariana Islands","北マリアナ諸島"],
  ["MQ","Martinique","マルティニーク"],
  ["MR","Mauritania","モーリタニア"],
  ["MS","Montserrat","モントセラト"],
  ["MT","Malta","マルタ"],
  ["MU","Mauritius","モーリシャス"],
  ["MV","Maldives","モルディブ"],
  ["MW","Malawi","マラウイ"],
  ["MX","Mexico","メキシコ"],
  ["MY","Malaysia","マレーシア"],
  ["MZ","Mozambique","モザンビーク"],
  ["NA","Namibia","ナミビア"],
  ["NC","New Caledonia","ニューカレドニア"],
  ["NE","Niger","ニジェール"],
  ["NF","Norfolk Island","ノーフォーク島"],
  ["NG","Nigeria","ナイジェリア"],
  ["NI","Nicaragua","ニカラグア"],
  ["NL","Netherlands","オランダ"],
  ["NO","Norway","ノルウェー"],
  ["NP","Nepal","ネパール"],
  ["NR","Nauru","ナウル"],
  ["NU","Niue","ニウエ"],
  ["NZ","New Zealand","ニュージーランド"],
  ["OM","Oman","オマーン"],
  ["PA","Panama","パナマ"],
  ["PE","Peru","ペルー"],
  ["PF","French Polynesia","仏領ポリネシア"],
  ["PG","Papua New Guinea","パプアニューギニア"],
  ["PH","Philippines","フィリピン"],
  ["PK","Pakistan","パキスタン"],
  ["PL","Poland","ポーランド"],
  ["PM","St. Pierre & Miquelon","サンピエール島・ミクロン島"],
  ["PN","Pitcairn Islands","ピトケアン諸島"],
  ["PR","Puerto Rico","プエルトリコ"],
  ["PS","Palestinian Territories","パレスチナ自治区"],
  ["PT","Portugal","ポルトガル"],
  ["PW","Palau","パラオ"],
  ["PY","Paraguay","パラグアイ"],
  ["QA","Qatar","カタール"],
  ["RE","Réunion","レユニオン"],
  ["RO","Romania","ルーマニア"],
  ["RS","Serbia","セルビア"],
  ["RU","Russia","ロシア"],
  ["RW","Rwanda","ルワンダ"],
  ["SA","Saudi Arabia","サウジアラビア"],
  ["SB","Solomon Islands","ソロモン諸島"],
  ["SC","Seychelles","セーシェル"],
  ["SD","Sudan","スーダン"],
  ["SE","Sweden","スウェーデン"],
  ["SG","Singapore","シンガポール"],
  ["SH","St. Helena","セントヘレナ"],
  ["SI","Slovenia","スロベニア"],
  ["SJ","Svalbard & Jan Mayen","スバールバル諸島・ヤンマイエン島"],
  ["SK","Slovakia","スロバキア"],
  ["SL","Sierra Leone","シエラレオネ"],
  ["SM","San Marino","サンマリノ"],
  ["SN","Senegal","セネガル"],
  ["SO","Somalia","ソマリア"],
  ["SR","Suriname","スリナム"],
  ["SS","South Sudan","南スーダン"],
  ["ST","São Tomé & Príncipe","サントメ・プリンシペ"],
  ["SV","El Salvador","エルサルバドル"],
  ["SX","Sint Maarten","シント・マールテン"],
  ["SY","Syria","シリア"],
  ["SZ","Eswatini","エスワティニ"],
  ["TC","Turks & Caicos Islands","タークス・カイコス諸島"],
  ["TD","Chad","チャド"],
  ["TF","French Southern Territories","仏領極南諸島"],
  ["TG","Togo","トーゴ"],
  ["TH","Thailand","タイ"],
  ["TJ","Tajikistan","タジキスタン"],
  ["TK","Tokelau","トケラウ"],
  ["TL","Timor-Leste","東ティモール"],
  ["TM","Turkmenistan","トルクメニスタン"],
  ["TN","Tunisia","チュニジア"],
  ["TO","Tonga","トンガ"],
  ["TR","Türkiye","トルコ"],
  ["TT","Trinidad & Tobago","トリニダード・トバゴ"],
  ["TV","Tuvalu","ツバル"],
  ["TW","Taiwan","台湾"],
  ["TZ","Tanzania","タンザニア"],
  ["UA","Ukraine","ウクライナ"],
  ["UG","Uganda","ウガンダ"],
  ["UM","U.S. Outlying Islands","合衆国領有小離島"],
  ["US","United States","アメリカ合衆国"],
  ["UY","Uruguay","ウルグアイ"],
  ["UZ","Uzbekistan","ウズベキスタン"],
  ["VA","Vatican City","バチカン市国"],
  ["VC","St. Vincent & Grenadines","セントビンセント及びグレナディーン諸島"],
  ["VE","Venezuela","ベネズエラ"],
  ["VG","British Virgin Islands","英領ヴァージン諸島"],
  ["VI","U.S. Virgin Islands","米領ヴァージン諸島"],
  ["VN","Vietnam","ベトナム"],
  ["VU","Vanuatu","バヌアツ"],
  ["WF","Wallis & Futuna","ウォリス・フツナ"],
  ["WS","Samoa","サモア"],
  ["YE","Yemen","イエメン"],
  ["YT","Mayotte","マヨット"],
  ["ZA","South Africa","南アフリカ"],
  ["ZM","Zambia","ザンビア"],
  ["ZW","Zimbabwe","ジンバブエ"]
];

function textInput_(value) {
  return typeof value === "string" ? value.trim() : "";
}
function emailInput_(value) {
  const email = textInput_(value).toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ? email : "";
}
function commit_(db,action,id,now,writes) {
  const requests = [];
  for (const [tab,values,row] of writes) write_(db,requests,tab,values,row);
  write_(db,requests,"Activity_Log",{id,time:now,action});
  Sheets.Spreadsheets.batchUpdate({requests},db.id);
}
function filmSettings_(db) {
  const row = read_(db,"Settings").find(item => item.key === "film");
  return {row,film:row ? JSON.parse(row.value) : {published:true,url:"",caption:""}};
}
function saveFilm_(db,request,now) {
  const url = textInput_(request.data?.url);
  const caption = textInput_(request.data?.caption);
  if (url.length > 1200 || (url && !/^https:\/\/[a-z\d][a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(url))) fail_("Enter a direct HTTPS video URL.");
  if (Array.from(caption).length > 300) fail_("Keep the caption under 300 characters.");
  const film = {url,caption,published:request.data?.published === true};
  commit_(db,"adminFilmSave","film",now,[["Settings",{key:"film",value:JSON.stringify(film)},filmSettings_(db).row?.sheetRow]]);
  return film;
}
