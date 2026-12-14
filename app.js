"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const endpoint = window.METI_CONFIG.endpoint;
const demo = !endpoint;
const dialog = $("#dialog");
const body = $("#dialog-body");
const svg = {
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',minus:'<path d="M5 12h14"/>',target:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  compass:'<path d="m12 2 6 16-6-4-6 4 6-16Z"/>',pause:'<path d="M9 5v14m6-14v14"/>',
  facebook:'<path d="M14 21v-8h3l.5-4H14V7c0-1 1-2 2-2h2V2h-3a5 5 0 0 0-5 5v2H7v4h3v8"/>',
  linkedin:'<path d="M4 9v11m0-16v1M9 20V9m0 5a5 5 0 0 1 10 0v6"/>',
  whatsapp:'<path d="M4 19l1-4A8 8 0 1 1 9 20zm5-10c0 3 3 6 6 6l1-2-3-1-1 1-2-2 1-1-1-3Z"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  line:'<path d="M4 10a8 7 0 1 1 9 7l-4 3v-4c-3-1-5-3-5-6Z"/><path d="M8 10h.01m4 0h.01m4 0h.01"/>',
  pin:'<path d="M20 9c0 5-8 11-8 11S4 14 4 9a8 8 0 1 1 16 0Z"/><circle cx="12" cy="9" r="2.5"/>',
  play:'<path d="m9 5 12 7-12 7z"/>',
  mountain:'<path d="m2 19 7-11 3 4 3-6 7 13H2Z"/><path d="m11 13 4-2 3 2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', moon:'<path d="M20.9 13.3A9 9 0 1 1 10.7 3.1a7 7 0 0 0 10.2 10.2Z"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v2"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m4 0h2"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  edit:'<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z"/>'
};
function icons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(node => {
    node.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg[node.dataset.icon] + '</svg>';
  });
}

const words = {
  yearbook:["JAPAN INTERNSHIP YEARBOOK","日本インターンシップ年鑑"],home:["Home","ホーム"],map:["Internship Map","研修先マップ"],
  directory:["Yearbook","年鑑"],adventures:["Adventures","日本での思い出"],farewell:["Japan, Together","日本で、みんなと"],
  join:["Add profile","プロフィール登録"],add:["Add my profile","プロフィールを登録"],edit:["Edit my profile","プロフィールを編集"],
  heroTag:["NOVEMBER 4 — DECEMBER 20, 2026","2026年11月4日〜12月20日"],tagline:["Different Nations. One Journey.<br>Lifelong Connections.","国を越えて、ひとつの旅へ。<br>ずっと続くつながりを。"],
  meet:["Explore the yearbook","年鑑を見る"],edition:["THE NOVEMBER–DECEMBER COHORT","11月〜12月期"],chapters:["The yearbook <em>chapters.</em>","年鑑の<em>目次</em>"],
  meetText:["The people, places and memories that shaped a winter in Japan.","日本の冬を彩った人、場所、思い出。"],
  mapKicker:["PLACEMENTS ACROSS JAPAN","日本各地の研修先"],mapTitle:["Internship <em>Map.</em>","研修先<em>マップ</em>"],
  mapIntro:["Explore host companies and meet the interns working across Japan.","日本各地の受入企業と参加者を探す。"],
  mapHint:["Pins use public host-office coordinates where available, or a prefecture reference point.","ピンは公開されている研修先の座標、または都道府県の代表地点を示します。"],
  mapSource:["Map data · Natural Earth","地図データ · Natural Earth"],region:["Region","地方"],prefecture:["Prefecture","都道府県"],
  prefectures:["All prefectures","すべての都道府県"],allRegions:["All regions","すべての地方"],noPlacements:["No published placements in this area.","この地域に掲載中の研修先はありません。"],
  cities:["Host city or municipality","研修先の市区町村"],latitude:["Public office latitude","公開オフィスの緯度"],longitude:["Public office longitude","公開オフィスの経度"],
  locationHint:["Optional coordinates use the host company's public office location.","任意の座標には受入企業の公開オフィス所在地を入力してください。"],
  directoryTag:["THE NOVEMBER–DECEMBER COHORT","11月〜12月期"],meetTitle:["Meet the <em>cohort.</em>","<em>仲間</em>に出会う。"],
  rosterIntro:["Select an intern to see their quote, social links and business-card QR.","参加者を選ぶと、メッセージ、SNS、名刺のQRコードが表示されます。"],
  search:["Search by name, company or prefecture…","名前・企業・都道府県で検索…"],all:["All countries","すべての国・地域"],
  adventureKicker:["A WINTER JOURNAL","冬の旅の記録"],adventureTitle:["Beyond the <em>office.</em>","オフィスの<em>外へ。</em>"],
  adventureIntro:["An illustrated photo journal of winter weekends across Japan.","日本各地で過ごす冬の週末を描いたフォトジャーナル。"],
  realAdventureIntro:["Stories collected during the internship.","インターンシップで集めた思い出。"],
  farewellKicker:["THE COHORT IN MOTION","映像で振り返る研修"],farewellTitle:["Japan, <em>Together.</em>","日本で、<em>みんなと。</em>"],
  farewellText:["Weekend trips, winter festivals, meals with colleagues and friendships found along the way.","週末の旅、冬のお祭り、同僚と囲んだ食卓。日本で出会った仲間との思い出。"],
  filmNote:["Illustrated edition · Merry Christmas and Happy New Year.","イラスト版 · メリークリスマス、そして良いお年を。"],
  credit:["A participant-run yearbook for the November–December cohort.","11月〜12月期の参加者が運営する年鑑です。"],
  official:["Official program ↗","公式プログラム ↗"],admin:["Admin","管理画面"],view:["View profile","プロフィールを見る"],
  sample:["Fictional sample profiles","架空のプロフィール"],none:["No profiles match your filters.","条件に一致するプロフィールはありません。"],empty:["No approved profiles yet.","掲載済みのプロフィールはまだありません。"],
  load:["Loading profiles…","読み込み中…"],failed:["The yearbook couldn’t connect. Refresh to retry.","接続できませんでした。ページを更新してください。"],registrations:["registrations","件の登録"],
  name:["Full name","氏名"],country:["Country or region","国・地域"],role:["Internship role","担当分野"],company:["Host company","受入企業"],
  quote:["Personal quote","ひとことメッセージ"],portrait:["Passport-style portrait on white","白背景の証明写真風ポートレート"],
  photoHint:["Upload a head-and-shoulders photo with a plain white background. JPEG, PNG or WebP.","白背景で上半身を写したJPEG、PNG、WebP画像を使用してください。"],
  zoom:["Zoom","拡大"],horizontal:["Horizontal","左右"],vertical:["Vertical","上下"],
  publicConsent:["Publish my yearbook photo, quote, placement and any social links I provide after approval.","承認後、写真・メッセージ・研修先・入力したSNSリンクを公開することに同意します。"],
  pdfConsent:["Include my portrait and quote in the organizer’s PDF yearbook.","運営者が作成するPDF年鑑への写真とメッセージの掲載に同意します。"],
  send:["Submit for review","審査に送信"],save:["Save changes","変更を保存"],saved:["Saved for review","審査に送信しました"],
  key:["Private editing key","編集キー"],keyHint:["Keep this key. Anyone with it can change your profile.","キーは大切に保管してください。知っている人は誰でも編集できます。"],
  loadProfile:["Open my profile","プロフィールを開く"],select:["Select a country or region","国・地域を選ぶ"],selectPref:["Select a prefecture","都道府県を選ぶ"],
  badPhoto:["Choose a readable JPEG, PNG or WebP image under 20 MB.","20 MB未満のJPEG・PNG・WebP画像を選択してください。"],
  wait:["Working…","処理中…"],error:["Check the details and try again.","入力内容を確認して再試行してください。"],
  adminKey:["Administrator key","管理者キー"],unlock:["Open dashboard","ダッシュボードを開く"],approve:["Approve","承認"],pending:["Pending","審査中"],approved:["Approved","承認済み"],
  remove:["Remove","削除"],removeConfirm:["Remove this profile from the yearbook?","このプロフィールを年鑑から削除しますか？"],modify:["Modify","編集"],
  demoAdmin:["This dashboard manages only profiles added in this browser.","この管理画面では、このブラウザーで追加したプロフィールのみ管理できます。"],
  demoForm:["Demo changes stay in this browser. Use fictional details.","デモの変更はこのブラウザーに保存されます。架空の情報を使用してください。"],
  noEntries:["No submissions yet.","登録はまだありません。"],socialHint:["Optional public social links · use https://","公開するSNSリンク（任意、https:// を含む）"],
  saveDraftKey:["Save your editing key before submitting so you can recover your profile if the connection drops.","送信前に編集キーを保管してください。"],
  qr:["Business-card QR","名刺用QRコード"],qrHint:["Scan to add this public contact card.","スキャンして公開連絡先を追加できます。"],qrError:["The business-card QR couldn’t be generated.","名刺のQRコードを作成できませんでした。"],
  japaneseName:["Name in Japanese (kana)","日本語表記（かな）"],companyLogo:["Public company logo image URL","企業ロゴ画像の公開URL"],
  businessCard:["Business card","名刺"],backProfile:["Back to profile","プロフィールへ"],nextCard:["Next card","次の名刺"],socialMedia:["Social media","SNS"],
  scanSocial:["Scan to open this social profile.","スキャンしてSNSを開く。"],placements:["Intern placements","参加者の研修先"],
  zoomIn:["Zoom in","拡大"],zoomOut:["Zoom out","縮小"],fitMap:["Fit Japan","日本全体を表示"],okinawa:["Okinawa","沖縄"],
  allCities:["All cities","すべての都市"],pausePhotos:["Pause featured photos","写真の切り替えを停止"],playPhotos:["Play featured photos","写真の切り替えを再生"],
  close:["Close","閉じる"]
};
let lang = localStorage.getItem("meti-lang") === "ja" ? "ja" : "en";
const t = key => words[key]?.[lang === "ja" ? 1 : 0] || key;
const samples = window.METI_CONTENT.sampleProfiles;
const flags = code => code ? String.fromCodePoint(...[...code].map(letter => 127397 + letter.charCodeAt(0))) : "";
const region = code => new Intl.DisplayNames([lang],{type:"region"}).of(code);
const initials = name => name.trim().split(/\s+/).slice(0,2).map(part => [...part][0]).join("").toUpperCase();
const regions = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const social = {facebook:"Facebook",linkedin:"LinkedIn", whatsapp:"WhatsApp", instagram:"Instagram", line:"LINE"};

let profiles = demo ? samples : [];
let state = demo ? "ready" : "loading";
let adminKey = "";
let bridge;
const photoCache = new Map();
let runningPhotos = 0;
const photoQueue = [];
function pumpPhotos() {
  while (runningPhotos < 4 && photoQueue.length) {
    const job = photoQueue.shift();
    runningPhotos++;
    call("photo", {id:job.id}).then(job.resolve, job.reject).finally(() => { runningPhotos--; pumpPhotos(); });
  }
}

function connect() {
  return new Promise((resolve,reject) => {
    const nonce = crypto.randomUUID();
    const frame = document.createElement("iframe");
    frame.title = "Yearbook data connection";
    frame.hidden = true;
    const url = new URL(endpoint);
    if (url.origin !== "https://script.google.com" || !url.pathname.endsWith("/exec")) {
      reject(new Error("Invalid Apps Script endpoint"));
      return;
    }
    url.searchParams.set("bridge", nonce);
    const googleHost = /^https:\/\/(?:[a-z0-9-]+-script\.googleusercontent\.com|script\.googleusercontent\.com|script\.google\.com)$/;
    const timer = setTimeout(() => { window.removeEventListener("message", ready); frame.remove(); reject(new Error("Connection timeout")); },15000);
    function ready(event) {
      if (event.data?.type !== "meti-ready" || event.data.nonce !== nonce || !googleHost.test(event.origin) || !event.source) return;
      clearTimeout(timer);
      window.removeEventListener("message",ready);
      resolve({target:event.source, origin:event.origin, nonce});
    }
    window.addEventListener("message",ready);
    frame.src = url.href;
    document.body.append(frame);
  });
}
async function call(action,payload = {}) {
  if (demo) return localCall(action,payload);
  bridge ||= connect().catch(error => { bridge = undefined; throw error; });
  const {target,origin,nonce} = await bridge;
  const id = crypto.randomUUID();
  return new Promise((resolve,reject) => {
    const timer = setTimeout(() => { window.removeEventListener("message",receive); reject(new Error("Request timeout")); },35000);
    function receive(event) {
      const answer = event.data;
      if (event.source !== target || event.origin !== origin || answer?.type !== "meti-result" || answer.id !== id || answer.nonce !== nonce) return;
      clearTimeout(timer);
      window.removeEventListener("message",receive);
      if (answer.ok) resolve(answer.value);
      else reject(new Error(answer.error));
    }
    window.addEventListener("message",receive);
    target.postMessage({type:"meti-call",id,nonce,action,payload},origin);
  });
}
function localCall(action,payload) {
  const rows = JSON.parse(localStorage.getItem("meti-demo") || "[]");
  const row = rows.find(item => item.id === payload.id);
  const write = () => localStorage.setItem("meti-demo", JSON.stringify(rows));
  if (action === "directory") {
    const approved = rows.filter(item => item.status === "approved")
      .map(({key,pdf,publish,invite,status,...publicProfile}) => publicProfile);
    return {profiles:[...samples,...approved]};
  }
  if (action === "register" && row) {
    if (row.key !== payload.key) throw new Error("Invalid key");
    return {key:payload.key};
  }
  if (action === "register") { rows.push({...payload.data, id:payload.id, key:payload.key,status:"pending"}); write(); return {key:payload.key}; }
  if (action === "adminList") return rows;
  if (!row || (!action.startsWith("admin") && row.key !== payload.key)) throw new Error("Invalid key");
  if (action === "getMine") return row;
  if (action === "adminRemove") { rows.splice(rows.indexOf(row),1); write(); return {}; }
  if (action === "adminApprove") { row.status = "approved"; write(); return {}; }
  if (["update","adminUpdate"].includes(action)) {
    const photo = payload.data.photo || row.photo;
    Object.assign(row,payload.data,{photo,status:action === "update" ? "pending" : row.status});
    write(); return {};
  }
  throw new Error("Invalid action");
}

function portraitSource(profile) {
  if (profile.photo) return Promise.resolve(profile.photo);
  if (!profile.hasPhoto) return Promise.resolve("");
  if (!photoCache.has(profile.id)) {
    photoCache.set(profile.id,new Promise((resolve,reject) => {
      photoQueue.push({id:profile.id,resolve,reject});
      pumpPhotos();
    }).catch(() => { photoCache.delete(profile.id); return ""; }));
  }
  return photoCache.get(profile.id);
}
function showPortrait(container,profile) {
  const img = $("img",container);
  img.hidden = true;
  $(".initials",container).textContent = initials(profile.name);
  portraitSource(profile).then(source => {
    if (source) { img.src = source; img.hidden = false; img.onerror = () => { img.hidden = true; }; }
  });
}
function countryOptions(codes, value, first) {
  const options = [new Option(first,"")];
  [...codes].sort((a,b) => region(a).localeCompare(region(b),lang)).forEach(code => options.push(new Option(flags(code)+" "+region(code),code)));
  if (value) options.find(option => option.value === value)?.setAttribute("selected","");
  return options;
}
function render() {
  const country = $("#country").value;
  const query = $("#search").value.trim().toLocaleLowerCase();
  const codes = new Set(profiles.map(profile => profile.country));
  $("#country").replaceChildren(...countryOptions(codes,country,t("all")));
  const selected = $("#country").value;
  const matches = profiles.filter(profile => {
    const pref = prefectureById.get(profile.prefecture);
    return (!selected || profile.country === selected) &&
      [profile.name,profile.japaneseName,profile.company,region(profile.country),pref?.name,pref?.ja,profile.city]
        .some(value => value?.toLocaleLowerCase().includes(query));
  });
  $("#result").textContent = state === "ready" ? (lang === "ja" ? matches.length+"件のプロフィール" : matches.length+" "+(matches.length === 1 ? "profile" : "profiles")) : t(state === "loading" ? "load" : "failed");
  $("#mode").textContent = demo ? t("sample") : "";
  $("#cards").replaceChildren();
  for (const profile of matches) {
    const card = $("#card").content.cloneNode(true);
    $("strong",card).textContent = profile.name;
    $(".card-japanese",card).textContent = profile.japaneseName || "";
    $(".card-japanese",card).hidden = !profile.japaneseName;
    $(".card-position",card).textContent = profile.role;
    $(".card-company",card).append(companyLine(profile));
    $(".card-country",card).append(countryLine(profile));
    $(".card-link",card).addEventListener("click",() => openProfile(profile));
    icons(card);
    showPortrait($(".portrait",card),profile);
    $("#cards").append(card);
  }
  if (state === "ready" && !matches.length) $("#cards").append(el("p",t(profiles.length ? "none" : "empty"),"empty"));
  if (currentPage() === "map") renderMap();
}
async function refresh() {
  try {
    const result = await call("directory");
    profiles = result.profiles;
    state = "ready";
  } catch { state = "failed"; }
  render();
}

function el(tag,text,className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(text,onClick,kind = "secondary") {
  const node = el("button",text,"button "+kind);
  node.type = "button";
  if (onClick) node.addEventListener("click",onClick);
  return node;
}
function openDialog(title) {
  $("#dialog-title").textContent = title;
  body.replaceChildren();
  if (!dialog.open) dialog.showModal();
  return body;
}
function safeLink(value) {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password ? url.href : ""; }
  catch { return ""; }
}
function portraitBox(profile) {
  const box = el("div","","portrait");
  const img = el("img");
  img.alt = "";
  box.append(img,el("span","","initials"));
  showPortrait(box,profile);
  return box;
}
function companyMark(profile) {
  const mark = el("span",initials(profile.company),"company-mark");
  mark.setAttribute("aria-hidden","true");
  const source = safeLink(profile.companyLogo);
  if (source) {
    const image = el("img");
    image.alt = "";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error",() => image.remove());
    image.src = source;
    mark.append(image);
  }
  return mark;
}
function companyLine(profile) {
  const line = el("span","","identity-line");
  line.append(el("span",profile.company),companyMark(profile));
  return line;
}
function countryLine(profile) {
  const line = el("span","","identity-line");
  const flag = el("span",flags(profile.country),"country-flag");
  flag.setAttribute("aria-hidden","true");
  if (/^[A-Z]{2}$/.test(profile.country)) {
    const image = el("img");
    image.alt = "";
    image.addEventListener("error",() => image.remove());
    image.src = "assets/flags/"+profile.country.toLowerCase()+".svg";
    flag.append(image);
  }
  line.append(el("span",region(profile.country)),flag);
  return line;
}
function japaneseName(profile) {
  const name = el("p",profile.japaneseName || "","japanese-name");
  name.lang = "ja";
  name.hidden = !profile.japaneseName;
  return name;
}
function openPlacement(profile) {
  openDialog(profile.name);
  const detail = el("div","","placement-profile");
  const meta = el("div","","placement-meta");
  meta.append(el("p",profile.role),companyLine(profile));
  detail.append(portraitBox(profile),meta);
  body.append(detail);
}
function qrImage(value,label) {
  const code = qrcode(0,"M");
  qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  code.addData(value,"Byte");
  code.make();
  const image = el("img");
  image.width = image.height = 128;
  image.alt = label;
  image.src = code.createDataURL(5);
  return image;
}
function publicSocials(profile) {
  return Object.entries(social).flatMap(([key,title]) => {
    const url = safeLink(profile[key]);
    return url ? [{key,title,url}] : [];
  });
}
function contactQR(profile,links) {
  const escape = value => String(value).replace(/\\/g,"\\\\").replace(/[\r\n]+/g,"\\n").replace(/([,;])/g,"\\$1");
  const data = ["BEGIN:VCARD","VERSION:3.0","N:;"+escape(profile.name)+";;;","FN:"+escape(profile.name),
    "ORG:"+escape(profile.company),"TITLE:"+escape(profile.role),
    ...links.map(item => "URL:"+escape(item.url)),"END:VCARD",""].join("\r\n");
  return qrImage(data,t("qr"));
}
function profileNav(title,icon,action) {
  const control = button("",action);
  control.classList.add("profile-nav");
  control.append(el("span",title),iconNode(icon));
  icons(control);
  return control;
}
function iconNode(icon) {
  const span = el("span");
  span.dataset.icon = icon;
  return span;
}
let profileEffect = 0;
function motion(node) {
  node.classList.add(["cv-slide","cv-flip","cv-lift"][profileEffect++%3]);
}
function showBusinessCard(profile) {
  openDialog(t("businessCard"));
  const wrap = el("div","","business-stage");
  const scan = el("div","","business-scan");
  scan.append(el("p",t("qrHint"),"hint"));
  try { scan.prepend(contactQR(profile,publicSocials(profile))); }
  catch { scan.prepend(el("p",t("qrError"),"hint")); }
  const card = el("article","","business-card");
  const details = el("div","","business-copy");
  details.append(el("span","METI CONNECT 2026","eyebrow section-label"),el("h3",profile.name),japaneseName(profile),
    el("p",profile.role,"hint"),companyLine(profile),countryLine(profile));
  card.append(portraitBox(profile),details);
  const actions = el("div","","business-actions");
  actions.append(profileNav(t("backProfile"),"back",() => openProfile(profile)));
  const index = profiles.findIndex(item => item.id === profile.id);
  if (profiles.length > 1 && index >= 0) {
    actions.append(profileNav(t("nextCard"),"arrow",() => showBusinessCard(profiles[(index+1)%profiles.length])));
  }
  wrap.append(scan,card,actions);
  motion(card);
  body.append(wrap);
  dialog.scrollTop = 0;
  $("#dialog-title").focus({preventScroll:true});
}
function socialPanel(links) {
  const wrapper = el("section","","profile-social");
  if (!links.length) return wrapper;
  wrapper.append(el("h3",t("socialMedia")));
  const tabs = el("div","","social-icons");
  const panel = el("div","","social-qr");
  function select(contact,control) {
    [...tabs.children].forEach(item => item.setAttribute("aria-pressed",String(item === control)));
    const anchor = el("a",contact.title+" ↗","button secondary");
    anchor.href = contact.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    const meta = el("div");
    meta.append(el("p",contact.title),el("p",t("scanSocial"),"hint"),anchor);
    panel.replaceChildren(meta);
    try { panel.prepend(qrImage(contact.url,contact.title+" QR")); }
    catch { panel.prepend(el("p",t("qrError"),"hint")); }
  }
  for (const contact of links) {
    const tab = button("",() => select(contact,tab));
    tab.classList.add("social-icon");
    tab.title = contact.title;
    tab.setAttribute("aria-label",contact.title);
    tab.append(iconNode(contact.key));
    icons(tab);
    tabs.append(tab);
  }
  select(links[0],tabs.firstElementChild);
  wrapper.append(tabs,panel);
  return wrapper;
}
function openProfile(profile) {
  openDialog(profile.name);
  const detail = el("div","","profile-detail");
  const meta = el("div","","profile-meta");
  meta.append(japaneseName(profile),el("p",profile.role),companyLine(profile),countryLine(profile));
  if (profile.quote) meta.append(el("blockquote",profile.quote));
  detail.append(portraitBox(profile),meta);
  body.append(detail,socialPanel(publicSocials(profile)),profileNav(t("businessCard"),"arrow",() => showBusinessCard(profile)));
}

function field(name,title,options = {}) {
  const {type = "text",maxLength,value = "",required = false,choices} = options;
  const wrap = el("label",title);
  const input = el(["select","textarea"].includes(type) ? type : "input");
  if (input.tagName === "INPUT") input.type = type;
  input.name = name; input.required = required;
  if (type === "select") input.append(...(choices || countryOptions(regions,value,t("select"))));
  else if (type === "checkbox") { input.checked = Boolean(value); wrap.className = "check"; }
  else if (type !== "file") input.value = value;
  if (maxLength) input.maxLength = maxLength;
  if (type === "checkbox") wrap.prepend(input); else wrap.append(input);
  return wrap;
}
function handleForm(form, status, run) {
  form.addEventListener("submit",async event => {
    event.preventDefault();
    const submit = $("button[type=submit]",form);
    submit.disabled = true;
    status.textContent = t("wait");
    try { await run(new FormData(form)); }
    catch { status.textContent = t("error"); }
    finally { submit.disabled = false; }
  });
}
function profileForm(profile = {}, mode = "register", key = "") {
  openDialog(t(mode === "register" ? "add" : mode === "adminUpdate" ? "modify" : "edit"));
  const isNew = mode === "register";
  const id = profile.id || crypto.randomUUID();
  key ||= isNew ? id+"."+crypto.randomUUID().replaceAll("-","") : "";
  const form = el("form");
  if (demo && mode !== "adminUpdate") form.append(el("p",t("demoForm"),"hint"));
  const grid = el("div","","form-grid");
  for (const [name,maxLength] of [["name",90],["country",2],["role",100],["company",120]]) {
    grid.append(field(name,t(name),{maxLength,value:profile[name],required:true,type:name === "country" ? "select" : "text"}));
  }
  grid.append(field("japaneseName",t("japaneseName"),{maxLength:100,value:profile.japaneseName,required:isNew}),
    field("companyLogo",t("companyLogo"),{type:"url",maxLength:400,value:profile.companyLogo}));
  const prefectureField = field("prefecture",t("prefecture"),{
    type:"select",required:true,choices:prefectureOptions(prefectures,t("selectPref"),profile.prefecture)
  });
  grid.append(prefectureField,field("city",t("cities"),{maxLength:90,value:profile.city}));
  const coords = el("div","","form-grid");
  coords.append(field("latitude",t("latitude"),{type:"number",value:profile.latitude}),field("longitude",t("longitude"),{type:"number",value:profile.longitude}));
  Object.assign($('[name="latitude"]',coords),{min:24,max:46,step:"any"});
  Object.assign($('[name="longitude"]',coords),{min:122,max:146,step:"any"});
  const quote = field("quote",t("quote"),{type:"textarea",value:profile.quote,required:true});
  const textarea = $("textarea",quote);
  textarea.rows = 2;
  const count = el("span","","hint");
  count.id = "quote-count";
  textarea.setAttribute("aria-describedby",count.id);
  function updateCount() {
    const letters = Array.from(textarea.value);
    if (letters.length > 100) textarea.value = letters.slice(0,100).join("");
    count.textContent = Math.min(letters.length,100)+" / 100";
  }
  textarea.addEventListener("input",updateCount);
  updateCount();
  quote.append(count);
  form.append(grid,coords,el("p",t("locationHint"),"hint"),quote,el("p",t("socialHint"),"hint"));
  const socials = el("div","","form-grid");
  Object.entries(social).forEach(([name,title]) => socials.append(field(name,title,{type:"url",value:profile[name],maxLength:300})));
  const photoField = field("image",t("portrait"),{type:"file",required:!profile.photo && !profile.hasPhoto});
  const file = $("input",photoField); file.accept = "image/jpeg,image/png,image/webp";
  const crop = document.createElement("canvas");
  crop.width = 400; crop.height = 500; crop.hidden = true; crop.className = "crop-preview";
  const controls = el("div","","photo-controls");
  controls.hidden = true;
  const sliders = [["zoom",100,300,100],["horizontal",0,100,50],["vertical",0,100,50]].map(([name,min,max,value]) => {
    const wrap = field(name,t(name),{type:"range"});
    const input = $("input",wrap);
    Object.assign(input,{min,max,value}); controls.append(wrap); return input;
  });
  let image;
  function drawCrop() {
    if (!image) return;
    const [zoom,x,y] = sliders.map(item => Number(item.value)/100);
    const ratio = crop.width/crop.height;
    const width = Math.min(image.naturalWidth,image.naturalHeight*ratio)/zoom;
    const height = width/ratio;
    const context = crop.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0,0,crop.width,crop.height);
    context.drawImage(image,(image.naturalWidth-width)*x,(image.naturalHeight-height)*y,width,height,0,0,crop.width,crop.height);
  }
  sliders.forEach(input => input.addEventListener("input",drawCrop));
  const status = el("p","","form-status"); status.setAttribute("role","status");
  file.addEventListener("change",async () => {
    const selected = file.files[0]; image = undefined; controls.hidden = crop.hidden = true;
    if (!selected) return;
    if (!/^image\/(jpeg|png|webp)$/.test(selected.type) || selected.size > 20*1024*1024) {
      status.textContent=t("badPhoto"); file.value=""; return;
    }
    const url = URL.createObjectURL(selected);
    try {
      const loaded = await imageFrom(url);
      if (file.files[0] !== selected) return;
      image = loaded; drawCrop(); controls.hidden = crop.hidden = false; status.textContent="";
    } catch { if (file.files[0] === selected) { status.textContent=t("badPhoto"); file.value=""; } }
    finally { URL.revokeObjectURL(url); }
  });
  form.append(socials,photoField,el("p",t("photoHint"),"hint"),crop,controls,
    field("publish",t("publicConsent"),{type:"checkbox",required:true,value:!isNew}),
    field("pdf",t("pdfConsent"),{type:"checkbox",value:profile.pdf}));
  if (isNew) {
    if (!demo) form.append(field("invite",lang === "ja" ? "招待コード" : "Cohort invitation code",{required:true,maxLength:100,type:"password"}));
    const entry = field("draftKey",t("key"),{value:key});
    $("input",entry).readOnly = true;
    form.append(el("p",t("saveDraftKey"),"hint"),entry);
  }
  const submit = button(t(isNew ? "send" : "save"),null,"primary"); submit.type = "submit";
  form.append(submit,status);
  body.append(form);
  handleForm(form,status,async fields => {
    if (file.files.length && !image) throw new Error("Photo not ready");
    const data = Object.fromEntries(["name","country","role","company","japaneseName","companyLogo","quote","city","prefecture","latitude","longitude",...Object.keys(social)].map(name => [name,fields.get(name).trim()]));
    for (const name of ["companyLogo",...Object.keys(social)]) {
      if (data[name] && !safeLink(data[name])) throw new Error("Invalid link");
    }
    data.publish = fields.has("publish"); data.pdf = fields.has("pdf");
    if (Boolean(data.latitude) !== Boolean(data.longitude)) throw new Error("Enter both coordinates");
    if (fields.has("invite")) data.invite = fields.get("invite");
    if (image) data.photo = crop.toDataURL("image/jpeg",.84);
    await call(mode,{id,key,data});
    photoCache.delete(id);
    if (mode === "adminUpdate") { await adminDashboard(); void refresh(); return; }
    openDialog(t("saved"));
    const keyField = field("savedKey",t("key"),{value:key});
    $("input",keyField).readOnly = true;
    body.append(keyField,el("p",t("keyHint"),"hint"));
    void refresh();
  });
}
function keyForm(admin = false) {
  openDialog(t(admin ? "admin" : "edit"));
  if (admin && demo) { void adminDashboard(); return; }
  const form = el("form");
  const keyField = field("key",t(admin ? "adminKey" : "key"),{required:true,type:admin ? "password" : "text"});
  const submit = button(t(admin ? "unlock" : "loadProfile"),null,"primary");
  submit.type = "submit";
  const status = el("p","","form-status"); status.setAttribute("role","status");
  form.append(keyField,submit,status); body.append(form);
  handleForm(form,status,async fields => {
    const key = fields.get("key").trim();
    if (admin) { adminKey = key; await adminDashboard(); return; }
    const id = key.split(".")[0];
    const profile = await call("getMine",{id,key});
    profileForm(profile,"update",key);
  });
}

async function adminDashboard() {
  const records = await call("adminList",{key:adminKey});
  openDialog(t("admin"));
  const note = demo ? t("demoAdmin") : "";
  if (note) body.append(el("p",note,"hint"));
  body.append(el("p",records.length+" "+t("registrations"),"hint"));
  for (const record of records) {
    const row = el("article","","admin-row");
    row.append(el("strong",record.name),el("p",record.company+" · "+t(record.status),"hint"));
    const actions = el("div","","admin-actions");
    const update = async action => {
      if (action === "adminRemove" && !confirm(t("removeConfirm"))) return;
      status.textContent = t("wait");
      actions.querySelectorAll("button").forEach(item => { item.disabled = true; });
      try {
        await call(action,{id:record.id,key:adminKey});
        photoCache.delete(record.id);
        await adminDashboard();
        void refresh();
      } catch { status.textContent = t("error"); actions.querySelectorAll("button").forEach(item => { item.disabled = false; }); }
    };
    if (record.status !== "approved") actions.append(button(t("approve"),() => update("adminApprove"),"primary"));
    actions.append(button(t("modify"),() => profileForm(record,"adminUpdate",adminKey)),button(t("remove"),() => update("adminRemove")));
    const status = el("p","","form-status"); status.setAttribute("role","status");
    row.append(actions,status); body.append(row);
  }
  if (!records.length) body.append(el("p",t("noEntries"),"hint"));
}
const prefectures = window.METI_PREFECTURES;
const prefectureById = new Map(prefectures.map(pref => [pref.id,pref]));
const regionsJP = {"Hokkaido":"北海道","Tohoku":"東北","Kanto":"関東","Chubu":"中部","Kansai":"近畿","Chugoku":"中国","Shikoku":"四国","Kyushu & Okinawa":"九州・沖縄"};
const regionColors = ["#8b6785","#a4738d","#bd7b94","#a97986","#c58b94","#b67983","#bf8485","#996d87"];
const regionKeys = Object.keys(regionsJP);
const svgNS = "http://www.w3.org/2000/svg";
const prefName = pref => lang === "ja" ? pref.ja : pref.name;
const prefectureName = id => prefectureById.has(id) ? prefName(prefectureById.get(id)) : "";
let selectedRegion = "";
let selectedPref = "";

function svgNode(tag,attrs={},content) {
  const node = document.createElementNS(svgNS,tag);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  if (content) node.textContent = content;
  return node;
}
function interactiveMapNode(node,label,activate) {
  node.setAttribute("role","button");
  node.setAttribute("tabindex","0");
  node.setAttribute("aria-label",label);
  node.addEventListener("click",activate);
  node.addEventListener("keydown",event => {
    if (["Enter"," "].includes(event.key)) { event.preventDefault(); activate(); }
  });
}
function selectPref(id, focus = false) {
  const data = prefectureById.get(id);
  selectRegion(data?.region || selectedRegion,id);
  if (focus) $("#pref-filter").focus({preventScroll:true});
}
const mapHome = {x:-102,y:11,w:870,h:690};
let mapView = {...mapHome};
const japanMap = $("#atlas-japan");
const demoMapIds = new Set(window.METI_CONTENT.sampleProfiles.map(person => person.id));
const labels = [
  ["Hokkaido",680,92],["Tohoku",667,235],["Kanto",585,371],["Chubu",374,261],
  ["Kansai",394,445],["Chugoku",236,286],["Shikoku",268,488],["Kyushu & Okinawa",55,530]
];
function mapPosition(x,y,inset) {
  return inset ? [x*(34/29)-138.793103,y*1.16+99.96] : [x,y];
}
function projectedPoint(profile,pref) {
  const lat = Number(profile.latitude), lon = Number(profile.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lon) && lon >= 122 && lon <= 146 && lat >= 24 && lat <= 46) {
    return [(lon-128)*34+125,(46.2-lat)*29+35];
  }
  return mapPosition(pref.x,pref.y,pref.inset);
}
function viewMap(view) {
  mapView = view;
  japanMap.setAttribute("viewBox",[view.x,view.y,view.w,view.h].join(" "));
}
function zoomMap(scale) {
  const {x,y,w,h} = mapView;
  const factor = Math.max(150/w,Math.min(1050/w,scale));
  viewMap({x:x+w*(1-factor)/2,y:y+h*(1-factor)/2,w:w*factor,h:h*factor});
}
function fitPrefectures(items) {
  if (!items.length || items.length === prefectures.length) {
    viewMap({...mapHome});
    return;
  }
  const bounds = items.map(pref => {
    const shape = $('[data-prefecture="'+pref.id+'"]',japanMap);
    const {x,y,width,height} = shape.getBBox();
    const [left,top] = mapPosition(x,y,pref.inset);
    const [right,bottom] = mapPosition(x+width,y+height,pref.inset);
    return {left,top,right,bottom};
  });
  const left=Math.min(...bounds.map(item=>item.left)),top=Math.min(...bounds.map(item=>item.top));
  const right=Math.max(...bounds.map(item=>item.right)),bottom=Math.max(...bounds.map(item=>item.bottom));
  const ratio=mapHome.w/mapHome.h;
  const width=Math.max(170,(right-left)*1.28,(bottom-top)*1.28*ratio);
  const height=width/ratio;
  viewMap({x:(left+right-width)/2,y:(top+bottom-height)/2,w:width,h:height});
}
function selectRegion(regionName,prefectureId = "") {
  selectedRegion = regionName;
  selectedPref = prefectureId;
  renderMap();
  fitPrefectures(prefectures.filter(pref => selectedPref ? pref.id === selectedPref : !selectedRegion || pref.region === selectedRegion));
}
function prefectureOptions(list,placeholder,value) {
  const options = [new Option(placeholder,""),...list.map(pref => new Option(prefName(pref),pref.id))];
  options.find(option => option.value === value)?.setAttribute("selected","");
  return options;
}
function renderMap() {
  const visible = prefectures.filter(pref => !selectedRegion || pref.region === selectedRegion);
  const regionOptions = [new Option(t("allRegions"),""),...regionKeys.map(key => new Option(lang === "ja" ? regionsJP[key] : key,key))];
  $("#region").replaceChildren(...regionOptions);
  $("#region").value = selectedRegion;
  $("#pref-filter").replaceChildren(...prefectureOptions(visible,t("prefectures"),selectedPref));
  const shown = profiles.filter(profile => {
    const pref = prefectureById.get(profile.prefecture);
    return !demoMapIds.has(profile.id) && pref && (!selectedRegion || pref.region === selectedRegion) && (!selectedPref || pref.id === selectedPref);
  });
  const rail = $("#region-rail");
  rail.replaceChildren();
  for (const [key,title,id] of [["",t("allRegions"),""],...regionKeys.map(key => [key,lang === "ja" ? regionsJP[key] : key,""]),["Kyushu & Okinawa",t("okinawa"),"47"]]) {
    const tab = button(title,() => {
      selectRegion(key,id);
      $('[aria-pressed="true"]',rail)?.focus({preventScroll:true});
    });
    const marker = iconNode(key ? "pin" : "globe");
    marker.style.color = key ? regionColors[regionKeys.indexOf(key)] : "";
    tab.prepend(marker);
    const active = key === selectedRegion && (id ? id === selectedPref : selectedPref !== "47");
    tab.setAttribute("aria-pressed",String(active));
    rail.append(tab);
  }
  icons(rail);
  japanMap.replaceChildren();
  viewMap(mapView);
  const grid=Array.from({length:18},(_,i) => "M"+(i*72-215)+" -120V850").join("")+
    Array.from({length:14},(_,i) => "M-250 "+(i*74-140)+"H1050").join("");
  japanMap.append(svgNode("path",{d:grid,class:"map-grid"}));
  japanMap.append(svgNode("path",{d:"M-140 485 Q140 341 350 606 M-135 521 Q130 389 334 643 M-130 555 Q106 439 310 671 M411 135 Q535 29 728 33",class:"map-contours"}));
  for (const pref of prefectures) {
    const shape = svgNode("path",{d:pref.path,class:"pref-shape","data-prefecture":pref.id,"vector-effect":"non-scaling-stroke"});
    if (pref.inset) shape.setAttribute("transform","matrix(1.172414 0 0 1.16 -138.793103 99.96)");
    shape.style.setProperty("--region",regionColors[regionKeys.indexOf(pref.region)]);
    shape.classList.toggle("is-selected",selectedPref === pref.id);
    shape.classList.toggle("is-dim",Boolean(selectedRegion && pref.region !== selectedRegion));
    shape.setAttribute("aria-pressed",String(selectedPref === pref.id));
    shape.append(svgNode("title",{},prefName(pref)));
    interactiveMapNode(shape,prefName(pref),() => selectPref(selectedPref === pref.id ? "" : pref.id,true));
    japanMap.append(shape);
  }
  for (const [key,x,y] of labels) {
    japanMap.append(svgNode("text",{class:"atlas-caption",x,y},lang === "ja" ? regionsJP[key] : key.toUpperCase()));
  }
  japanMap.append(svgNode("text",{class:"atlas-caption ocean-caption",x:35,y:230},lang === "ja" ? "日本海" : "SEA OF JAPAN"));
  japanMap.append(svgNode("text",{class:"atlas-caption ocean-caption",x:515,y:524},lang === "ja" ? "太平洋" : "PACIFIC OCEAN"));
  const groups = [];
  for (const profile of shown) {
    const pref = prefectureById.get(profile.prefecture);
    const [x,y] = projectedPoint(profile,pref);
    const existing = groups.find(group => group.pref.id === pref.id && Math.hypot(group.x-x,group.y-y)<15);
    if (existing) existing.profiles.push(profile);
    else groups.push({pref,x,y,profiles:[profile]});
  }
  for (const {pref,x,y,profiles:members} of groups) {
    const pin = svgNode("g",{class:"map-pin",transform:"translate("+x+" "+y+")"});
    const label = prefName(pref)+" · "+members.map(person => person.name).join(", ");
    pin.append(svgNode("title",{},label),svgNode("path",{class:"pin-head",d:"M0 8C-5 3-10-1-10-7a10 10 0 1 1 20 0C10-1 5 3 0 8Z"}),
      svgNode("text",{y:-3},String(members.length)));
    interactiveMapNode(pin,label,() => {
      if (members.length === 1) openPlacement(members[0]);
      else selectPref(pref.id,true);
    });
    japanMap.append(pin);
  }
  const panel = $("#placements");
  panel.replaceChildren();
  $("#map-note").textContent = state === "ready" ? "" : t(state === "loading" ? "load" : "failed");
  if (state === "ready" && !shown.length) panel.append(el("p",t("noPlacements"),"hint"));
  for (const person of shown) {
    const card = el("button","","placement");
    card.type = "button";
    const text = el("span");
    text.append(el("strong",person.name),el("small",person.role),el("small",person.company));
    card.append(portraitBox(person),text,companyMark(person));
    card.addEventListener("click",() => openPlacement(person));
    panel.append(card);
  }
}
let mapDrag;
japanMap.addEventListener("pointerdown",event => {
  if (!event.isPrimary || event.button !== 0) return;
  const inverse = japanMap.getScreenCTM()?.inverse();
  if (!inverse) return;
  mapDrag = {id:event.pointerId,x:event.clientX,y:event.clientY,scaleX:inverse.a,scaleY:inverse.d,origin:{...mapView},active:false};
});
japanMap.addEventListener("pointermove",event => {
  if (mapDrag?.id !== event.pointerId) return;
  const dx=event.clientX-mapDrag.x,dy=event.clientY-mapDrag.y;
  if (!mapDrag.active && Math.hypot(dx,dy)<5) return;
  if (!mapDrag.active) japanMap.setPointerCapture(event.pointerId);
  mapDrag.active = true;
  japanMap.classList.add("is-dragging");
  viewMap({...mapDrag.origin,x:mapDrag.origin.x-dx*mapDrag.scaleX,y:mapDrag.origin.y-dy*mapDrag.scaleY});
});
function endDrag() { mapDrag=undefined; japanMap.classList.remove("is-dragging"); }
japanMap.addEventListener("pointerup",endDrag);
japanMap.addEventListener("pointercancel",endDrag);
japanMap.addEventListener("lostpointercapture",endDrag);
japanMap.addEventListener("wheel",event => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  zoomMap(event.deltaY > 0 ? 1.13 : 0.885);
},{passive:false});

let activeCity = "";
let reelCursor = 0;
const photoMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let journalMoves = !photoMotion.matches;
function cityStories() {
  return window.METI_CONTENT.stories.filter(story => !activeCity || story.city === activeCity);
}
function storyImage(story) {
  const image = el("img");
  image.src = story.image;
  image.alt = "";
  image.loading = "lazy";
  return image;
}
function openStory(story) {
  const column = lang === "ja" ? 1 : 0;
  openDialog(story.title[column]);
  const article = el("article","","journal-story");
  article.append(storyImage(story),el("span",story.place[column]+" · "+story.topic[column],"eyebrow section-label"),el("p",story.text[column]));
  body.append(article);
}
function updateJournalButton() {
  const title = t(journalMoves ? "pausePhotos" : "playPhotos");
  const control = $("#pause-journal");
  control.title = title;
  control.setAttribute("aria-label",title);
  control.replaceChildren(iconNode(journalMoves ? "pause" : "play"));
  icons(control);
}
function renderReel() {
  const list = $("#reel");
  const stories = cityStories();
  const column = lang === "ja" ? 1 : 0;
  const count = Math.min(stories.length,4);
  list.replaceChildren();
  for (let i=0;i<count;i++) {
    const story = stories[(reelCursor+i)%stories.length];
    const button = el("button","","reel-feature");
    button.type = "button";
    button.style.setProperty("--story-delay",(i*65)+"ms");
    button.append(storyImage(story));
    const copy = el("span","","reel-caption");
    copy.append(el("span",story.place[column],"eyebrow"),el("strong",story.title[column]),iconNode("arrow"));
    button.append(copy);
    button.addEventListener("click",() => openStory(story));
    list.append(button);
  }
  icons(list);
}
function renderStories() {
  const list = $("#stories");
  const rail = $("#cities");
  list.replaceChildren();
  rail.replaceChildren();
  const column = lang === "ja" ? 1 : 0;
  $("#journal-intro").textContent = t(window.METI_CONTENT.illustrated ? "adventureIntro" : "realAdventureIntro");
  const cities = new Map(window.METI_CONTENT.stories.map(story => [story.city,lang === "ja" ? story.place[1] : story.city]));
  for (const [city,name] of [["",t("allCities")],...cities]) {
    const tab = button(name,() => {
      activeCity = city;
      reelCursor = 0;
      renderStories();
      $('[aria-pressed="true"]',rail)?.focus();
    });
    tab.setAttribute("aria-pressed",String(city===activeCity));
    rail.append(tab);
  }
  const stories = cityStories();
  const gallery = activeCity ? stories : [...stories.slice(4),...stories.slice(0,4)];
  for (const story of gallery) {
    const article = el("article","","story");
    const view = el("button","","story-media");
    view.type = "button";
    view.setAttribute("aria-label",story.title[column]);
    view.append(storyImage(story));
    view.addEventListener("click",() => openStory(story));
    const copy = el("div");
    copy.append(el("span",story.place[column]+" · "+story.topic[column],"eyebrow section-label"),
      el("h3",story.title[column]),el("p",story.text[column]));
    article.append(view,copy);
    list.append(article);
  }
  renderReel();
  updateJournalButton();
}
$("#pause-journal").addEventListener("click",() => {
  journalMoves = !journalMoves;
  updateJournalButton();
});
photoMotion.addEventListener("change",event => {
  journalMoves = !event.matches;
  updateJournalButton();
});
setInterval(() => {
  if (currentPage() !== "adventures" || !journalMoves || dialog.open || document.hidden ||
    $("#reel").matches(":hover, :focus-within") || cityStories().length < 2) return;
  const count = cityStories().length;
  reelCursor = (reelCursor+1+Math.floor(Math.random()*Math.min(3,count-1)))%count;
  renderReel();
},5200);

function currentPage() {
  const hash = location.hash.slice(1);
  if (hash === "directory") return "yearbook";
  return ["map","yearbook","adventures","farewell"].includes(hash) ? hash : "home";
}
function navigation(focus = false) {
  const active = currentPage();
  document.querySelectorAll("[data-page]").forEach(page => { page.hidden = page.id !== active; });
  document.querySelectorAll("nav a").forEach(link => {
    const current = link.hash === "#"+active;
    link.classList.toggle("active",current);
    if (current) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
  if (active !== "farewell") $("#farewell-video").pause();
  if (active === "map") renderMap();
  if (focus) {
    window.scrollTo({top:0,behavior:"instant"});
    $("#"+active+" h2[tabindex]")?.focus({preventScroll:true});
  }
}
function snow() {
  const layer = $("#snow");
  const hero = $(".hero");
  if (!photoMotion.matches && window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove",event => {
      if (photoMotion.matches) return;
      const {left,top,width,height}=hero.getBoundingClientRect();
      hero.style.setProperty("--hero-x",((event.clientX-left)/width-.5)*14+"px");
      hero.style.setProperty("--hero-y",((event.clientY-top)/height-.5)*9+"px");
    });
    hero.addEventListener("pointerleave",() => {
      hero.style.removeProperty("--hero-x");
      hero.style.removeProperty("--hero-y");
    });
  }
  for (let i=0;i<56;i++) {
    const flake = el("span");
    flake.style.setProperty("--start",(i*37%101)+"%");
    flake.style.setProperty("--size",(1+i%4)+"px");
    flake.style.setProperty("--duration",(9+i%10)+"s");
    flake.style.setProperty("--delay",(-i*.73)+"s");
    layer.append(flake);
  }
}
function imageFrom(src) {
  return new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}
function translate() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(node => { node.innerHTML = t(node.dataset.t); });
  document.querySelectorAll("[data-placeholder]").forEach(node => { node.placeholder = t(node.dataset.placeholder); });
  $("#language").setAttribute("aria-label",lang === "ja" ? "Switch to English" : "日本語に切り替える");
  $("#language").innerHTML = lang === "ja" ? '日 <span>·</span> EN' : 'EN <span>·</span> 日';
  $("#official").href = "https://internshipprogram.go.jp/"+(lang === "ja" ? "" : "english/");
  $("#search").setAttribute("aria-label",t("search"));
  $("#country").setAttribute("aria-label",t("country"));
  $("#close-dialog").setAttribute("aria-label",t("close"));
  $("#region").setAttribute("aria-label",t("region"));
  $("#map-zoom-in").setAttribute("aria-label",t("zoomIn"));
  $("#map-zoom-out").setAttribute("aria-label",t("zoomOut"));
  $("#map-reset").setAttribute("aria-label",t("fitMap"));
  $("#pref-filter").setAttribute("aria-label",t("prefecture"));
  renderStories();
  render();
}
const actions = {join:() => profileForm(),edit:() => keyForm(),admin:() => keyForm(true)};
document.addEventListener("click",event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action && actions[action]) actions[action]();
});
$("#close-dialog").addEventListener("click",() => dialog.close());
$("#search").addEventListener("input",render);
$("#country").addEventListener("change",render);
$("#region").addEventListener("change",event => {
  selectRegion(event.target.value);
});
$("#map-zoom-in").addEventListener("click",() => zoomMap(.76));
$("#map-zoom-out").addEventListener("click",() => zoomMap(1.31));
$("#map-reset").addEventListener("click",() => selectRegion(""));
$("#pref-filter").addEventListener("change",event => selectPref(event.target.value));
$("#language").addEventListener("click",() => {
  lang = lang === "ja" ? "en" : "ja";
  localStorage.setItem("meti-lang",lang);
  translate();
});
window.addEventListener("hashchange",() => navigation(true));
snow();
icons();
translate();
navigation();
void refresh();
