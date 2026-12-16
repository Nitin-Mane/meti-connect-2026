"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const endpoint = window.METI_CONFIG.endpoint;
const demo = !endpoint;
const dialog = $("#dialog");
const body = $("#dialog-body");
const svg = {
  minus:'<path d="M5 12h14"/>',target:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  compass:'<path d="m12 2 6 16-6-4-6 4 6-16Z"/>',pause:'<path d="M9 5v14m6-14v14"/>',
  facebook:'<path d="M14 21v-8h3l.5-4H14V7c0-1 1-2 2-2h2V2h-3a5 5 0 0 0-5 5v2H7v4h3v8"/>',
  linkedin:'<path d="M4 9v11m0-16v1M9 20V9m0 5a5 5 0 0 1 10 0v6"/>',
  whatsapp:'<path d="M4 19l1-4A8 8 0 1 1 9 20zm5-10c0 3 3 6 6 6l1-2-3-1-1 1-2-2 1-1-1-3Z"/>',
  instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  line:'<path d="M4 10a8 7 0 1 1 9 7l-4 3v-4c-3-1-5-3-5-6Z"/><path d="M8 10h.01m4 0h.01m4 0h.01"/>',
  tiktok:'<path d="M14 3v12a5 5 0 1 1-5-5m5-7a6 6 0 0 0 6 6"/>',
  phone:'<path d="M8 3H5a2 2 0 0 0-2 2c0 9 7 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a12 12 0 0 1-6-6l2-2z"/>',
  email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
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
  add:["Add my profile","プロフィールを登録"],edit:["Edit my profile","プロフィールを編集"],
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
  none:["No profiles match your filters.","条件に一致するプロフィールはありません。"],empty:["No approved profiles yet.","掲載済みのプロフィールはまだありません。"],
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
  qr:["Business-card QR","名刺用QRコード"],qrHint:["Scan to add contact","スキャンして連絡先を追加"],qrError:["The business-card QR couldn’t be generated.","名刺のQRコードを作成できませんでした。"],
  japaneseName:["Name in Japanese (kana)","日本語表記（かな）"],companyLogo:["Public company logo image URL","企業ロゴ画像の公開URL"],
  businessCard:["Business card","名刺"],socialMedia:["Social media","SNS"],
  cardPhone:["Phone","電話"],cardEmail:["Email","メール"],
  openSocial:["Open profile","プロフィールを開く"],socialQrError:["This QR code couldn’t be generated.","QRコードを作成できませんでした。"],
  scanSocial:["Scan to open this social profile.","スキャンしてSNSを開く。"],placements:["Intern placements","参加者の研修先"],
  zoomIn:["Zoom in","拡大"],zoomOut:["Zoom out","縮小"],fitMap:["Fit Japan","日本全体を表示"],okinawa:["Okinawa","沖縄"],
  allCities:["All cities","すべての都市"],pausePhotos:["Pause featured photos","写真の切り替えを停止"],playPhotos:["Play featured photos","写真の切り替えを再生"],
  photoGallery:["Story photos","思い出の写真"],previousPhoto:["Previous photo","前の写真"],nextPhoto:["Next photo","次の写真"],
  photoUnavailable:["This photo could not load.","写真を読み込めませんでした。"],
  storyBy:["By {name}","投稿者：{name}"],
  close:["Close","閉じる"]
};
Object.assign(words,accountWords);
let lang = localStorage.getItem("meti-lang") === "ja" ? "ja" : "en";
const t = key => words[key]?.[lang === "ja" ? 1 : 0] || key;
const flags = code => code ? String.fromCodePoint(...[...code].map(letter => 127397 + letter.charCodeAt(0))) : "";
const region = code => new Intl.DisplayNames([lang],{type:"region"}).of(code);
const initials = name => name.trim().split(/\s+/).slice(0,2).map(part => [...part][0]).join("").toUpperCase();
const regions = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const social = {instagram:"Instagram",linkedin:"LinkedIn",whatsapp:"WhatsApp",line:"LINE",facebook:"Facebook",tiktok:"TikTok"};

let profiles = [];
let state = demo ? "ready" : "loading";
let publishedAdventures = [];
let publishedPlacements;
let publishedFilm = {published:demo,url:"",caption:""};
let adminKey = "";
let bridge;
const photoCache = new Map();
let runningPhotos = 0;
const photoQueue = [];
function pumpPhotos() {
  while (runningPhotos < 4 && photoQueue.length) {
    const job = photoQueue.shift();
    runningPhotos++;
    call("formPhoto",job.payload).then(job.resolve, job.reject).finally(() => { runningPhotos--; pumpPhotos(); });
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
    const timer = setTimeout(() => { window.removeEventListener("message", ready); frame.remove(); reject(new Error("Connection timeout")); },30000);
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
  if (demo) return demoRequest(action,payload);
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
const photoListeners = new WeakMap();
const photoObserver = window.IntersectionObserver ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.target.isConnected || entry.isIntersecting) {
      photoObserver.unobserve(entry.target);
      if (entry.isIntersecting) photoListeners.get(entry.target)?.();
      photoListeners.delete(entry.target);
    }
  }
},{rootMargin:"140px"}) : null;
function whenPhotoVisible(target,load) {
  if (!photoObserver) { load(); return; }
  photoListeners.set(target,load);
  photoObserver.observe(target);
}
function publicPhoto(id,index,version) {
  const cacheKey = id+":"+index+":"+version;
  if (!photoCache.has(cacheKey)) {
    if (photoCache.size >= 256) photoCache.delete(photoCache.keys().next().value);
    photoCache.set(cacheKey,new Promise((resolve,reject) => {
      photoQueue.push({payload:{id,index},resolve,reject});
      pumpPhotos();
    }).catch(() => { photoCache.delete(cacheKey); return ""; }));
  }
  return photoCache.get(cacheKey);
}
function showPortrait(container,profile) {
  const img = $("img",container);
  img.hidden = true;
  $(".initials",container).textContent = initials(profile.name);
  const show = source => {
    if (source && img.isConnected) { img.src = source; img.hidden = false; img.onerror = () => { img.hidden = true; }; }
  };
  if (profile.photo) queueMicrotask(() => show(profile.photo));
  else if (profile.hasPhoto) whenPhotoVisible(container,() => publicPhoto(profile.id,0,profile.photoVersion).then(show));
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
      [cardName(profile),profile.japaneseName,profile.company,region(profile.country),pref?.name,pref?.ja,profile.city]
        .some(value => value?.toLocaleLowerCase().includes(query));
  });
  $("#result").textContent = state === "ready" ? (lang === "ja" ? matches.length+"件のプロフィール" : matches.length+" "+(matches.length === 1 ? "profile" : "profiles")) : t(state === "loading" ? "load" : "failed");
  $("#cards").replaceChildren();
  for (const profile of matches) {
    const card = $("#card").content.cloneNode(true);
    $("strong",card).textContent = cardName(profile);
    $(".card-japanese",card).textContent = profile.japaneseName || "";
    $(".card-japanese",card).hidden = !profile.japaneseName;
    $(".card-position",card).textContent = profile.role;
    $(".card-position",card).hidden = !profile.role;
    $(".card-company",card).hidden = !profile.company;
    $(".card-company",card).append(companyLine(profile));
    $(".card-country",card).append(countryLine(profile));
    $(".card-link",card).addEventListener("click",() => openProfile(profile));
    appendPersonalQuote($(".card",card),profile.quote);
    icons(card);
    showPortrait($(".portrait",card),profile);
    $("#cards").append(card);
  }
  if (state === "ready" && !matches.length) $("#cards").append(el("p",t(profiles.length ? "none" : "empty"),"empty"));
  if (currentPage() === "map") renderMap();
}
let directorySignature;
let refreshing = false;
async function refresh() {
  if (refreshing) return;
  refreshing = true;
  try {
    const result = await call("directory");
    const signature = JSON.stringify(result);
    if (state === "ready" && signature === directorySignature) return;
    directorySignature = signature;
    profiles = result.profiles;
    publishedAdventures = result.adventures || [];
    publishedPlacements = result.placements;
    publishedFilm = result.film;
    renderFormLinks(result.forms);
    state = "ready";
  } catch {
    if (state === "ready") return;
    state = "failed";
  } finally { refreshing = false; }
  render();
  renderStories();
  renderFilm();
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
function renderFormLinks(links = {}) {
  for (const anchor of document.querySelectorAll("[data-form]")) {
    const url = safeLink(links[anchor.dataset.form] ?? window.METI_CONFIG.forms?.[anchor.dataset.form]);
    const allowed = /^https:\/\/docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform(?:[?#].*)?$|^https:\/\/forms\.gle\/[\w-]+(?:[?#].*)?$/;
    anchor.hidden = !allowed.test(url);
    if (anchor.hidden) anchor.removeAttribute("href");
    else anchor.href = url;
  }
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
  line.hidden = !profile.company;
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
function cardName(profile) {
  return [profile.honorific,profile.name].filter(Boolean).join(" ");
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
function cardContacts(profile) {
  const {publicPhone,publicEmail} = profile;
  return [
    /^\+[1-9]\d{6,14}$/.test(publicPhone || "") && {icon:"phone",label:"cardPhone",value:publicPhone,href:"tel:"+publicPhone},
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(publicEmail || "") && {icon:"email",label:"cardEmail",value:publicEmail,
      href:"mailto:"+encodeURIComponent(publicEmail).replace("%40","@")}
  ].filter(Boolean);
}
// Business-card QR: prefix, first name, last name, email and phone only.
function contactVCard(profile,contacts) {
  const escape = value => String(value).replace(/\\/g,"\\\\").replace(/[\r\n]+/g,"\\n").replace(/([,;])/g,"\\$1");
  const first = profile.firstName || profile.name || "";
  const last = profile.lastName || "";
  const lines = ["BEGIN:VCARD","VERSION:3.0",
    "N:"+escape(last)+";"+escape(first)+";;"+escape(profile.honorific || "")+";","FN:"+escape(cardName(profile))];
  for (const contact of contacts) {
    const property = contact.icon === "phone" ? "TEL;TYPE=CELL" : "EMAIL;TYPE=INTERNET";
    lines.push(property+":"+escape(contact.value));
  }
  return [...lines,"END:VCARD",""].map(foldContactLine).join("\r\n");
}
function foldContactLine(line) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  let folded = "";
  let length = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (length + bytes > 75) {
      folded += "\r\n ";
      length = 1;
    }
    folded += character;
    length += bytes;
  }
  return folded;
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
function appendPersonalQuote(container,text) {
  const words = text?.trim().replace(/^(?:"([\s\S]*)"|“([\s\S]*)”)$/,(_match,straight,curly) => straight ?? curly).trim();
  if (!words) return;
  const quote = el("blockquote","","personal-quote");
  const open = el("span","“","quote-mark");
  const close = el("span","”","quote-mark quote-close");
  open.setAttribute("aria-hidden","true");
  close.setAttribute("aria-hidden","true");
  const content = el("p",words);
  content.append(close);
  quote.append(open,content);
  container.append(quote);
}
function showBusinessCard(profile) {
  openDialog(t("businessCard"));
  const wrap = el("div","","business-stage");
  const scan = el("figure","","business-scan");
  const contacts = cardContacts(profile);
  try {
    scan.append(qrImage(contactVCard(profile,contacts),t("qr")),el("figcaption",t("qrHint"),"hint"));
  } catch {
    scan.append(el("figcaption",t("qrError"),"hint"));
  }
  const card = el("article","","business-card");
  const details = el("div","","business-copy");
  details.append(el("span","METI CONNECT 2026","eyebrow section-label"),el("h3",cardName(profile)));
  for (const contact of contacts) {
    const link = el("a","","business-contact");
    link.href = contact.href;
    link.setAttribute("aria-label",t(contact.label)+" "+contact.value);
    link.append(iconNode(contact.icon),el("span",contact.value));
    details.append(link);
  }
  icons(details);
  card.append(portraitBox(profile),details,scan);
  wrap.append(card);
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
  panel.id = "profile-social-qr";
  panel.setAttribute("aria-live","polite");
  function select(contact,control) {
    [...tabs.children].forEach(item => item.setAttribute("aria-pressed",String(item === control)));
    const anchor = el("a",t("openSocial")+" ↗","button secondary");
    anchor.setAttribute("aria-label",t("openSocial")+" · "+contact.title);
    anchor.href = contact.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    const meta = el("div");
    meta.append(el("p",contact.title),el("p",t("scanSocial"),"hint"),anchor);
    panel.replaceChildren(meta);
    try { panel.prepend(qrImage(contact.url,contact.title+" QR")); }
    catch { panel.prepend(el("p",t("socialQrError"),"hint")); }
  }
  for (const contact of links) {
    const tab = button("",() => select(contact,tab));
    tab.classList.add("social-icon");
    tab.dataset.platform = contact.key;
    tab.title = contact.title;
    tab.setAttribute("aria-label",contact.title);
    tab.setAttribute("aria-controls",panel.id);
    tab.append(iconNode(contact.key));
    icons(tab);
    tabs.append(tab);
  }
  select(links[0],tabs.firstElementChild);
  wrapper.append(tabs,panel);
  return wrapper;
}
function openProfile(profile) {
  openDialog(cardName(profile));
  const detail = el("div","","profile-detail");
  const meta = el("div","","profile-meta");
  meta.append(japaneseName(profile),el("p",profile.role),companyLine(profile),countryLine(profile));
  const website = safeLink(profile.companyWebsite);
  if (website) {
    const link = el("a",t("companyWebsite")+" ?","hint");
    Object.assign(link,{href:website,target:"_blank",rel:"noopener noreferrer"});
    meta.append(link);
  }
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
const prefectures = window.METI_PREFECTURES;
const prefectureById = new Map(prefectures.map(pref => [pref.id,pref]));
const regionsJP = {"Hokkaido":"北海道","Tohoku":"東北","Kanto":"関東","Chubu":"中部","Kansai":"近畿","Chugoku":"中国","Shikoku":"四国","Kyushu & Okinawa":"九州・沖縄"};
const regionColors = ["#80abae","#7b96bd","#b37d9f","#858fb8","#b88780","#a285a9","#8b9d88","#ab819c"];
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
let mapAnimation;
const japanMap = $("#atlas-japan");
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
function viewMap(view,animate = false) {
  cancelAnimationFrame(mapAnimation);
  function draw(frame) {
    mapView = frame;
    japanMap.setAttribute("viewBox",[frame.x,frame.y,frame.w,frame.h].join(" "));
  }
  if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    draw(view);
    return;
  }
  const start = mapView;
  const began = performance.now();
  function step(now) {
    const progress = Math.min(1,(now-began)/360);
    const eased = 1-(1-progress)**3;
    draw(Object.fromEntries(Object.keys(view).map(key => [key,start[key]+(view[key]-start[key])*eased])));
    if (progress < 1) mapAnimation = requestAnimationFrame(step);
  }
  mapAnimation = requestAnimationFrame(step);
}
function zoomMap(scale) {
  const {x,y,w,h} = mapView;
  const factor = Math.max(150/w,Math.min(1050/w,scale));
  viewMap({x:x+w*(1-factor)/2,y:y+h*(1-factor)/2,w:w*factor,h:h*factor},true);
}
function fitPrefectures(items) {
  if (!items.length || items.length === prefectures.length) {
    viewMap({...mapHome},true);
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
  viewMap({x:(left+right-width)/2,y:(top+bottom-height)/2,w:width,h:height},true);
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
  const shown = (publishedPlacements || profiles).filter(profile => {
    const pref = prefectureById.get(profile.prefecture);
    return pref && (!selectedRegion || pref.region === selectedRegion) && (!selectedPref || pref.id === selectedPref);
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
  const weather = mapWeatherLocation(selectedRegion,prefectureById.get(selectedPref));
  const weatherStation = svgNode("g",{class:"atlas-station","aria-hidden":"true",
    transform:"translate("+((weather.lon-128)*34+125)+" "+((46.2-weather.lat)*29+35)+")"});
  weatherStation.append(svgNode("circle",{class:"atlas-station-ring",r:9}),svgNode("circle",{r:3}));
  japanMap.append(weatherStation);
  renderMapWeather(weather,selectedRegion,lang);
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
  cancelAnimationFrame(mapAnimation);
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
setInterval(() => {
  if (currentPage() === "map" && !document.hidden) {
    renderMapWeather(mapWeatherLocation(selectedRegion,prefectureById.get(selectedPref)),selectedRegion,lang);
  }
},60000);

let activeCity = "";
let reelCursor = 0;
let reelAdvancers = [];
let reelTicks = 0;
const photoMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let journalMoves = !photoMotion.matches;
function allStories() {
  return demo && !publishedAdventures.length ? window.METI_CONTENT.stories : publishedAdventures.map(story => ({
    ...story,place:[story.city,story.city],topic:[story.topic,story.topic],
    title:[story.title,story.title],text:[story.caption,story.caption]
  }));
}
function cityStories() {
  return allStories().filter(story => !activeCity || story.city === activeCity);
}
function storyImage(story,index = 0) {
  const image = el("img");
  if (story.image) image.src = story.image;
  else if (story.hasPhoto) whenPhotoVisible(image,() => {
    publicPhoto(story.id,index,story.updatedAt).then(source => { if (source && image.isConnected) image.src = source; });
  });
  image.alt = "";
  image.loading = "lazy";
  return image;
}
function storyPhotoSource(story,index) {
  return story.image ? Promise.resolve(story.image) : publicPhoto(story.id,index,story.updatedAt);
}
async function loadStoryPhoto(story,index) {
  const source = await storyPhotoSource(story,index);
  if (!source) return null;
  const image = el("img");
  image.src = source;
  try { await image.decode(); } catch { return null; }
  return image;
}
function swapStoryPhoto(frame,photo,offset = 0) {
  const images = [...frame.querySelectorAll(":scope > img")];
  const previous = images.pop();
  images.forEach(image => image.remove());
  const caption = frame.querySelector(":scope > .reel-caption");
  if (!previous && !caption) frame.replaceChildren();
  frame.insertBefore(photo,caption);
  if (photoMotion.matches || !previous) {
    previous?.remove();
    return;
  }
  photo.animate([{opacity:0,transform:"translateX("+offset+"px) scale(1.025)"},{opacity:1,transform:"none"}],
    {duration:260,easing:"cubic-bezier(.2,.7,.3,1)"}).finished.then(() => previous.remove(),() => previous.remove());
}
function openStory(story,index = 0,cover) {
  const column = lang === "ja" ? 1 : 0;
  openDialog(story.title[column]);
  const article = el("article","","journal-story");
  if (story.image || story.hasPhoto) article.append(storySlider(story,column,index,cover));
  body.append(article);
}
function storyDetails(story,column) {
  const copy = el("div","","journal-details");
  copy.append(el("p",story.place[column]+" / "+story.topic[column],"eyebrow section-label"));
  copy.append(el("p",story.text[column]));
  const metadata = [story.location,story.prefecture,story.visitDate,story.credit].filter(Boolean);
  if (metadata.length) copy.append(el("p",metadata.join(" / "),"hint"));
  return copy;
}
function storyByline(story) {
  return t("storyBy").replace("{name}",() => story.byline);
}
function storySlider(story,column,start,cover) {
  const count = story.photoCount || 1;
  const slider = el("section","","journal-slider");
  slider.setAttribute("aria-label",t("photoGallery"));
  const frame = el("div","","journal-frame");
  const position = el("span","","journal-position");
  position.setAttribute("role","status");
  slider.append(frame);
  let index = start;
  let requestNumber = 0;

  async function showPhoto(step = 0,readyPhoto) {
    index = (index + step + count) % count;
    const request = ++requestNumber;
    frame.setAttribute("aria-busy","true");
    const photo = readyPhoto || await loadStoryPhoto(story,index);
    if (request !== requestNumber) return;
    position.textContent = (index+1)+" / "+count;
    frame.setAttribute("aria-busy","false");
    if (!photo) {
      frame.replaceChildren(el("p",t("photoUnavailable"),"hint"));
      return;
    }
    photo.className = "journal-slide";
    photo.loading = "eager";
    photo.alt = story.title[column]+" · "+position.textContent;
    swapStoryPhoto(frame,photo,Math.sign(step)*18);
    if (count > 1 && !story.image) {
      const direction = Math.sign(step) || 1;
      void storyPhotoSource(story,(index + direction + count) % count);
      if (count > 2) void storyPhotoSource(story,(index - direction + count) % count);
    }
  }

  if (count > 1) {
    const controls = el("div","","journal-slider-controls");
    const arrow = (label,step) => {
      const control = button("",() => showPhoto(step),"secondary journal-arrow");
      control.setAttribute("aria-label",t(label));
      control.title = t(label);
      control.append(iconNode("arrow"));
      return control;
    };
    controls.append(arrow("previousPhoto",-1),position,arrow("nextPhoto",1));
    slider.append(controls);
    slider.addEventListener("keydown",event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      showPhoto(event.key === "ArrowLeft" ? -1 : 1);
    });
    let touch;
    frame.addEventListener("touchstart",event => { touch = event.touches.length === 1 ? event.touches[0] : null; },{passive:true});
    frame.addEventListener("touchend",event => {
      if (!touch) return;
      const end = event.changedTouches[0];
      const distance = end.clientX - touch.clientX;
      const vertical = end.clientY - touch.clientY;
      touch = null;
      if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(vertical)) showPhoto(distance < 0 ? 1 : -1);
    },{passive:true});
    icons(controls);
  }
  void showPhoto(0,cover?.naturalWidth ? cover.cloneNode() : null);
  return slider;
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
  const gallery = $("#stories");
  const stories = cityStories();
  const column = lang === "ja" ? 1 : 0;
  const start = stories.length ? reelCursor % stories.length : 0;
  const ordered = [...stories.slice(start),...stories.slice(0,start)];
  list.replaceChildren();
  reelAdvancers = [];
  for (const [i,story] of ordered.slice(0,4).entries()) {
    const feature = el("article","","reel-story");
    const button = el("button","","reel-feature");
    button.type = "button";
    button.style.setProperty("--story-delay",(i*65)+"ms");
    let cover = storyImage(story);
    let coverIndex = 0;
    button.append(cover);
    const copy = el("span","","reel-caption");
    copy.append(el("span",story.place[column],"eyebrow"),el("strong",story.title[column]),iconNode("arrow"));
    if (story.byline) copy.append(el("span",storyByline(story),"reel-byline"));
    button.append(copy);
    button.addEventListener("click",() => openStory(story,coverIndex,cover));
    if (story.photoCount > 1) {
      const order = Array.from({length:story.photoCount-1},(_,imageIndex) => imageIndex+1);
      for (let index=order.length-1;index>0;index--) {
        const next = Math.floor(Math.random()*(index+1));
        [order[index],order[next]] = [order[next],order[index]];
      }
      order.unshift(0);
      let cursor = 0;
      let loading = false;
      const visible = () => {
        const bounds = button.getBoundingClientRect();
        return bounds.bottom > 0 && bounds.top < window.innerHeight;
      };
      cover.addEventListener("load",() => {
        if (journalMoves && button.isConnected && visible()) void storyPhotoSource(story,order[1]);
      },{once:true});
      reelAdvancers.push(async () => {
        if (loading || !visible()) return;
        loading = true;
        cursor = (cursor+1)%order.length;
        const index = order[cursor];
        const photo = await loadStoryPhoto(story,index);
        loading = false;
        if (!photo || !button.isConnected || !journalMoves || dialog.open) return;
        photo.alt = "";
        swapStoryPhoto(button,photo);
        cover = photo;
        coverIndex = index;
        void storyPhotoSource(story,order[(cursor+1)%order.length]);
      });
    }
    feature.append(button,storyDetails(story,column));
    list.append(feature);
  }
  icons(list);
  gallery.replaceChildren();
  for (const story of ordered.slice(4)) {
    const article = el("article","","story");
    const view = el("button","","story-media");
    view.type = "button";
    view.setAttribute("aria-label",story.title[column]);
    const cover = storyImage(story);
    view.append(cover);
    view.addEventListener("click",() => openStory(story,0,cover));
    const copy = el("div");
    copy.append(el("span",story.place[column]+" / "+story.topic[column],"eyebrow section-label"),el("h3",story.title[column]));
    if (story.byline) copy.append(el("p",storyByline(story),"journal-byline"));
    copy.append(el("p",story.text[column]));
    article.append(view,copy);
    gallery.append(article);
  }
  gallery.hidden = !gallery.childElementCount;
  $("#pause-journal").hidden = !reelAdvancers.length && stories.length <= 4;
}
function renderStories() {
  const rail = $("#cities");
  rail.replaceChildren();
  const column = lang === "ja" ? 1 : 0;
  const available = allStories();
  $("#journal-intro").textContent = t(!available.length ? "noAdventures" : demo && !publishedAdventures.length ? "adventureIntro" : "realAdventureIntro");
  const cities = new Map(available.map(story => [story.city,lang === "ja" ? story.place[1] : story.city]));
  if (!cities.has(activeCity)) activeCity = "";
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
    [$("#reel"),$("#stories")].some(section => section.matches(":hover, :focus-within"))) return;
  const count = cityStories().length;
  if (count <= 4 || ++reelTicks%4 !== 0) {
    reelAdvancers.forEach(advance => void advance());
    return;
  }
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
  renderFilm();
  render();
}
const actions = {admin:openAdmin};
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
renderFormLinks();
translate();
navigation();
void refresh();
if (!demo) setInterval(() => { if (!document.hidden && !dialog.open) void refresh(); },60000);
