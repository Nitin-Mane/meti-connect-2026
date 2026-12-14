const WEBSITE_ORIGINS = ["https://nitin-mane.github.io"];
const LIMIT = 120;
const CONSENT_VERSION = "2026-12-14-yearbook";
const FIELDS = {name:90,japaneseName:100,country:2,role:100,company:120,companyLogo:400,quote:100,prefecture:2,city:90,latitude:20,longitude:20,linkedin:300,whatsapp:300,instagram:300,line:300,facebook:300};
const HEADERS = {
  Interns:["id","keyHash","status","name","country","role","company","bio","linkedin","whatsapp","instagram","line","createdAt","updatedAt","quote","prefecture","city","latitude","longitude","facebook","japaneseName","companyLogo"],
  Countries:["code","nameEn","nameJa","flag"],
  Photos:["id","fileId","updatedAt"],
  Messages:["id","message","updatedAt"],
  Admins:["keyHash","label","enabled"],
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
  const settings = sheet.getSheetByName("Settings");
  if (settings.getLastRow() === 1) settings.appendRow(["acceptingRegistrations","yes"]);
  const countrySheet = sheet.getSheetByName("Countries");
  if (countrySheet.getLastRow() === 1) {
    const values = COUNTRY_NAMES.map(([code,nameEn,nameJa]) => [
      code,nameEn,nameJa,String.fromCodePoint(...code.split("").map(character => 127397+character.charCodeAt(0)))
    ]);
    countrySheet.getRange(2,1,values.length,4).setValues(values);
  }
  if (!props.getProperty("INVITE_HASH")) rotateInvitation_();
  if (sheet.getSheetByName("Admins").getLastRow() === 1) addAdmin_();
  console.log("Spreadsheet: "+sheet.getUrl());
  console.log("Drive: https://drive.google.com/drive/folders/"+props.getProperty("FOLDER_ID"));
}

function newSecret_() {
  return Utilities.getUuid().replace(/-/g,"")+Utilities.getUuid().replace(/-/g,"");
}

function addAdmin_() {
  const key = newSecret_();
  const tab = tabs_().sheet.getSheetByName("Admins");
  tab.appendRow([digest_(key),"Yearbook administrator",true]);
  console.log("Administrator key (store privately): "+key);
}

function rotateInvitation_() {
  const invite = newSecret_().slice(0,20);
  PropertiesService.getScriptProperties().setProperty("INVITE_HASH",digest_(invite));
  console.log("Cohort invitation code: "+invite);
}

function doGet(e) {
  const nonce = String(e.parameter.bridge || "");
  if (!/^[a-f0-9-]{36}$/i.test(nonce)) return HtmlService.createHtmlOutput("METI Connect yearbook service");
  const template = HtmlService.createTemplateFromFile("Bridge");
  template.nonce = nonce;
  template.origins = WEBSITE_ORIGINS;
  return template.evaluate().setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function rpc(action,payload) {
  try {
    const request = payload || {};
    const lock = LockService.getScriptLock();
    const mutates = ["register","update","adminUpdate","adminApprove","adminRemove"].includes(action);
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
function public_(intern,photo) {
  const keys = ["id","name","japaneseName","country","role","company","companyLogo","quote","prefecture","city","latitude","longitude","linkedin","whatsapp","instagram","line","facebook"];
  return {...Object.fromEntries(keys.map(key => [key,intern[key] ?? ""])),hasPhoto:Boolean(photo?.fileId)};
}
function keyed_(records) {
  return new Map(records.map(record => [record.id,record]));
}
function validate_(data) {
  if (!data || data.publish !== true) fail_("Publication consent is required.");
  const result = {};
  Object.entries(FIELDS).forEach(([key,max]) => {
    const value = typeof data[key] === "string" ? data[key].trim() : "";
    if (Array.from(value).length > max || (["name","country","role","company","quote","prefecture"].includes(key) && !value)) fail_("Check required fields and length limits.");
    if (["companyLogo","linkedin","whatsapp","instagram","line","facebook"].includes(key) && value && !/^https:\/\/[a-z\d][a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(value)) fail_("Enter a valid HTTPS URL.");
    result[key] = value;
  });
  if (!COUNTRY_CODES.split(" ").includes(result.country)) fail_("Choose a valid country or region.");
  if (!/^(?:0[1-9]|[1-3][0-9]|4[0-7])$/.test(result.prefecture)) fail_("Choose a valid prefecture.");
  if (result.latitude || result.longitude) {
    const decimal = /^\d{2,3}(?:\.\d+)?$/;
    const lat = Number(result.latitude), lon = Number(result.longitude);
    if (!decimal.test(result.latitude) || !decimal.test(result.longitude) || lat < 24 || lat > 46 || lon < 122 || lon > 146) fail_("Enter both public office coordinates in Japan.");
  }
  return result;
}
function photoBlob_(value,id) {
  if (typeof value !== "string" || value.length > 250000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) fail_("Upload a cropped JPEG under 180 KB.");
  const bytes = Utilities.base64Decode(value.split(",")[1]);
  if (bytes.length < 4 || bytes.length > 180000 || (bytes[0]&255)!==255 || (bytes[1]&255)!==216 || (bytes[bytes.length-2]&255)!==255 || (bytes[bytes.length-1]&255)!==217) fail_("Invalid JPEG portrait.");
  return Utilities.newBlob(bytes,"image/jpeg",id+"-"+Utilities.getUuid()+".jpg");
}
function trash_(id) {
  if (!id) return;
  try { DriveApp.getFileById(id).setTrashed(true); }
  catch (error) { console.error("Unable to trash portrait file: "+id); }
}
function run_(action,request) {
  const allowed = ["directory","photo","register","getMine","update","adminList","adminUpdate","adminApprove","adminRemove"];
  if (!allowed.includes(action)) fail_("Invalid action.");
  const db = tabs_();
  const isAdmin = action.startsWith("admin");
  const key = String(request.key || "");
  if (key.length > 100) fail_("Invalid key.");
  if (isAdmin && (!key || !read_(db,"Admins").some(admin => admin.enabled === true && equals_(admin.keyHash,digest_(key))))) fail_("Invalid administrator key.");

  const interns = read_(db,"Interns");
  const consents = keyed_(read_(db,"Consent"));
  const photos = keyed_(read_(db,"Photos"));
  const settings = action === "register" ? Object.fromEntries(read_(db,"Settings").map(entry => [entry.key,entry.value])) : {};
  const visible = intern => intern?.status === "approved" && consents.get(intern.id)?.publish === true;
  const serialize = intern => public_(intern,photos.get(intern.id));
  const editable = intern => ({...serialize(intern),pdf:consents.get(intern.id)?.pdf === true});
  if (action === "directory") return {profiles:interns.filter(visible).map(serialize)};
  if (action === "adminList") return interns.filter(intern => intern.status !== "removed").map(intern => ({...editable(intern),status:intern.status}));

  const id = String(request.id || "");
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id)) fail_("Invalid profile ID.");
  const intern = interns.find(item => item.id === id);
  const previousPhoto = photos.get(id);
  const previousConsent = consents.get(id);
  if (action === "photo") {
    if (!visible(intern) || !previousPhoto?.fileId) fail_("Portrait unavailable.");
    return "data:image/jpeg;base64,"+Utilities.base64Encode(DriveApp.getFileById(previousPhoto.fileId).getBlob().getBytes());
  }
  const isNew = action === "register";
  const keyValid = key.startsWith(id+".") && /^[a-f\d]{32}$/i.test(key.split(".")[1] || "") && key.length === 69;
  const owns = keyValid && equals_(intern?.keyHash,digest_(key));
  if (isNew && intern && owns && intern.status !== "removed") return {key};
  if (isNew) {
    const invite = typeof request.data?.invite === "string" ? request.data.invite.trim() : "";
    if (!keyValid || intern || invite.length > 100 || !equals_(db.props.getProperty("INVITE_HASH"),digest_(invite))) fail_("Invalid registration details or invitation.");
    if (String(settings.acceptingRegistrations).toLowerCase() !== "yes" || interns.filter(item => item.status !== "removed").length >= LIMIT) fail_("Registration is closed.");
  } else if (!intern || intern.status === "removed" || (!isAdmin && !owns)) {
    fail_("Profile or editing key not found.");
  }
  if (action === "getMine") return editable(intern);

  const now = new Date().toISOString();
  const requests = [];
  let fileId = previousPhoto?.fileId || "";
  if (action === "adminApprove") {
    if (previousConsent?.publish !== true) fail_("Publication consent is required.");
    write_(db,requests,"Interns",{...intern,status:"approved",updatedAt:now},intern.sheetRow);
  } else if (action === "adminRemove") {
    write_(db,requests,"Interns",{id,status:"removed",updatedAt:now},intern.sheetRow);
    write_(db,requests,"Consent",{id,publish:false,poster:false,pdf:false,version:CONSENT_VERSION,updatedAt:now},previousConsent?.sheetRow);
    const legacyMessage = read_(db,"Messages").find(record => record.id === id);
    if (legacyMessage) write_(db,requests,"Messages",{id,updatedAt:now},legacyMessage.sheetRow);
    fileId = "";
  } else {
    const data = validate_(request.data);
    if (isNew && !data.japaneseName) fail_("Enter the Japanese name.");
    if (!fileId && !request.data.photo) fail_("A portrait is required.");
    if (request.data.photo) {
      const blob = photoBlob_(request.data.photo,id);
      fileId = DriveApp.getFolderById(db.props.getProperty("FOLDER_ID")).createFile(blob).getId();
    }
    write_(db,requests,"Interns",{
      ...intern,...data,id,keyHash:isNew ? digest_(key) : intern.keyHash,status:action === "adminUpdate" ? intern.status : "pending",
      createdAt:intern?.createdAt || now,updatedAt:now
    },intern?.sheetRow);
    write_(db,requests,"Consent",{id,publish:true,poster:previousConsent?.poster === true,pdf:request.data.pdf === true,version:CONSENT_VERSION,updatedAt:now},previousConsent?.sheetRow);
  }
  if (fileId !== (previousPhoto?.fileId || "")) write_(db,requests,"Photos",{id,fileId,updatedAt:now},previousPhoto?.sheetRow);
  write_(db,requests,"Activity_Log",{id,time:now,action});
  try {
    Sheets.Spreadsheets.batchUpdate({requests},db.id);
  } catch (error) {
    if (fileId && fileId !== previousPhoto?.fileId) {
      // A missing response can follow a successful commit. Check the live photo reference before cleanup.
      const range = Sheets.Spreadsheets.Values.get(db.id,"Photos!A:B").values || [];
      if (!range.some(([recordId,driveId]) => recordId === id && driveId === fileId)) trash_(fileId);
    }
    throw error;
  }
  if (fileId !== previousPhoto?.fileId) trash_(previousPhoto?.fileId);
  return isNew ? {key} : {};
}
const COUNTRY_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW";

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
