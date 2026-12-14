"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const endpoint = window.METI_CONFIG.endpoint;
const demo = !endpoint;
const dialog = $("#dialog");
const body = $("#dialog-body");
const svg = {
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
  directory:["Yearbook","年鑑"],adventures:["Adventures","日本での思い出"],farewell:["Farewell Film","記念映像"],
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
  adventureIntro:["Illustrated chapters for the cohort’s field notes.","参加者の記録を彩るイメージストーリー。"],
  realAdventureIntro:["Stories collected during the internship.","インターンシップで集めた思い出。"],
  farewellKicker:["THE CLOSING CHAPTER","最後の章"],farewellTitle:["Until we <em>meet again.</em>","<em>また会う日まで。</em>"],
  farewellText:["A winter farewell with an original instrumental score.","オリジナルのインストゥルメンタル曲で振り返る、冬のお別れ。"],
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
      [profile.name,profile.company,region(profile.country),pref?.name,pref?.ja,profile.city]
        .some(value => value?.toLocaleLowerCase().includes(query));
  });
  $("#result").textContent = state === "ready" ? (lang === "ja" ? matches.length+"件のプロフィール" : matches.length+" "+(matches.length === 1 ? "profile" : "profiles")) : t(state === "loading" ? "load" : "failed");
  $("#mode").textContent = demo ? t("sample") : "";
  $("#cards").replaceChildren();
  for (const profile of matches) {
    const card = $("#card").content.cloneNode(true);
    $("strong",card).textContent = profile.name;
    $(".company",card).textContent = [profile.company,prefectureName(profile.prefecture)].filter(Boolean).join(" · ");
    $(".country-pill",card).textContent = flags(profile.country)+" "+region(profile.country);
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
function openProfile(profile) {
  openDialog(profile.name);
  const detail = el("div","","profile-detail");
  const meta = el("div","","profile-meta");
  meta.append(el("p",profile.role),el("p",profile.company,"hint"));
  meta.append(el("p",[region(profile.country),profile.city,prefectureName(profile.prefecture)].filter(Boolean).join(" · "),"hint"));
  if (profile.quote) meta.append(el("blockquote",profile.quote));
  detail.append(portraitBox(profile),meta);
  const links = el("div","","profile-links");
  const publicLinks = [];
  Object.entries(social).forEach(([key,title]) => {
    const href = safeLink(profile[key]);
    if (!href) return;
    publicLinks.push(href);
    const anchor = el("a",title+" ↗","button secondary");
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    links.append(anchor);
  });
  if (publicLinks.length) detail.append(links);
  const qrCard = el("figure");
  const label = el("figcaption",t("qr"));
  try {
    const escape = value => String(value).replace(/\\/g,"\\\\").replace(/[\r\n]+/g,"\\n").replace(/([,;])/g,"\\$1");
    const card = ["BEGIN:VCARD","VERSION:3.0","N:;"+escape(profile.name)+";;;","FN:"+escape(profile.name),
      "ORG:"+escape(profile.company),"TITLE:"+escape(profile.role),...publicLinks.map(url => "URL:"+escape(url)),"END:VCARD"].join("\r\n")+"\r\n";
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    const code = qrcode(0,"M");
    code.addData(card,"Byte");
    code.make();
    const img = el("img");
    img.src = code.createDataURL(5);
    img.alt = t("qr");
    label.append(el("p",t("qrHint"),"hint"));
    qrCard.append(img,label);
  } catch { qrCard.append(el("p",t("qrError"),"hint")); }
  detail.append(qrCard);
  body.append(detail);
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
    const data = Object.fromEntries(["name","country","role","company","quote","city","prefecture","latitude","longitude",...Object.keys(social)].map(name => [name,fields.get(name).trim()]));
    for (const name of Object.keys(social)) {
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
  selectedPref = id;
  const data = prefectureById.get(id);
  if (data && selectedRegion && selectedRegion !== data.region) selectedRegion = "";
  renderMap();
  if (focus) $("#pref-filter").focus({preventScroll:true});
}
function projectedPoint(profile,pref) {
  if (profile.latitude === "" || profile.longitude === "" || profile.latitude == null || profile.longitude == null) return [pref.x,pref.y];
  const lon=Number(profile.longitude),lat=Number(profile.latitude);
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || lon < 122 || lon > 146 || lat < 24 || lat > 46) return [pref.x,pref.y];
  const x = pref.inset ? (lon-122)*29+51 : (lon-128)*34+125;
  const y = pref.inset ? (28.2-lat)*25+394 : (46.2-lat)*29+35;
  return x >= 0 && x <= 820 && y >= 0 && y <= 568 ? [x,y] : [pref.x,pref.y];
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
    return pref && (!selectedRegion || pref.region === selectedRegion) && (!selectedPref || pref.id === selectedPref);
  });
  const canvas = $("#atlas-japan");
  canvas.replaceChildren();
  const grid = Array.from({length:10},(_,i) => "M"+(i*91)+" 0V568").join("")+Array.from({length:8},(_,i) => "M0 "+(i*81)+"H820").join("");
  canvas.append(svgNode("path",{d:grid,class:"map-grid"}),svgNode("rect",{class:"map-inset",x:37,y:375,width:192,height:157,rx:9}),
    svgNode("text",{class:"atlas-caption",x:51,y:393},lang === "ja" ? "沖縄" : "OKINAWA"));
  for (const pref of prefectures) {
    const shape = svgNode("path",{d:pref.path,class:"pref-shape","data-prefecture":pref.id});
    shape.style.setProperty("--region",regionColors[regionKeys.indexOf(pref.region)]);
    shape.classList.toggle("is-selected",selectedPref === pref.id);
    shape.classList.toggle("is-dim",Boolean(selectedRegion && pref.region !== selectedRegion));
    shape.setAttribute("aria-pressed",String(selectedPref === pref.id));
    shape.append(svgNode("title",{},prefName(pref)));
    interactiveMapNode(shape,prefName(pref),() => selectPref(selectedPref === pref.id ? "" : pref.id,true));
    canvas.append(shape);
  }
  const groups = new Map();
  for (const profile of shown) {
    const pref = prefectureById.get(profile.prefecture);
    const [x,y] = projectedPoint(profile,pref);
    const existing = [...groups.values()].find(group => group.pref.id === pref.id && Math.hypot(group.x-x,group.y-y)<19);
    if (existing) existing.profiles.push(profile);
    else groups.set(profile.id,{pref,x,y,profiles:[profile]});
  }
  for (const {pref,x,y,profiles:members} of groups.values()) {
    const pin = svgNode("g",{class:"map-pin",transform:"translate("+x+" "+y+")"});
    const label = prefName(pref)+" · "+members.map(person => person.name).join(", ");
    pin.append(svgNode("title",{},label),svgNode("circle",{r:8.3}),svgNode("text",{y:4},String(members.length)));
    interactiveMapNode(pin,label,() => {
      if (members.length === 1) openProfile(members[0]);
      else selectPref(pref.id,true);
    });
    canvas.append(pin);
  }
  const panel = $("#placements");
  panel.replaceChildren();
  $("#map-note").textContent = state === "ready" ? (demo ? t("sample") : "") : t(state === "loading" ? "load" : "failed");
  if (state === "ready" && !shown.length) panel.append(el("p",t("noPlacements"),"hint"));
  for (const person of shown) {
    const card = el("button","","placement");
    card.type = "button";
    const text = el("span");
    text.append(el("strong",person.name),el("small",person.company+" · "+person.role),
      el("small",[person.city,prefectureName(person.prefecture)].filter(Boolean).join(", ")));
    card.append(portraitBox(person),text);
    card.addEventListener("click",() => openProfile(person));
    panel.append(card);
  }
}
function renderStories() {
  const list = $("#stories");
  list.replaceChildren();
  const column = lang === "ja" ? 1 : 0;
  $("#journal-intro").textContent = t(window.METI_CONTENT.illustrated ? "adventureIntro" : "realAdventureIntro");
  for (const story of window.METI_CONTENT.stories) {
    const article = el("article","","story");
    const image = el("img");
    image.src = story.image;
    image.alt = "";
    image.loading = "lazy";
    const copy = el("div");
    copy.append(el("span",story.place[column],"eyebrow section-label"),el("h3",story.title[column]),el("p",story.text[column]));
    article.append(image,copy);
    list.append(article);
  }
}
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
  for (let i=0;i<26;i++) {
    const flake = el("span");
    flake.style.setProperty("--start",(i*37%101)+"%");
    flake.style.setProperty("--size",(1+i%3)+"px");
    flake.style.setProperty("--duration",(9+i%10)+"s");
    flake.style.setProperty("--delay",(-i*.91)+"s");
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
  selectedRegion = event.target.value;
  selectedPref = "";
  renderMap();
});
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
