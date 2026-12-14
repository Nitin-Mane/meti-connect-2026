"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const endpoint = window.METI_CONFIG.endpoint;
const demo = !endpoint;
const dialog = $("#dialog");
const body = $("#dialog-body");
const svg = {
  plus:'<path d="M12 5v14M5 12h14"/>', moon:'<path d="M20.9 13.3A9 9 0 1 1 10.7 3.1a7 7 0 0 0 10.2 10.2Z"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M16 5a3 3 0 0 1 0 6m2 2a5 5 0 0 1 3 5v2"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  building:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M9 15h.01M15 15h.01M10 21v-3h4v3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m4 0h2"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  edit:'<path d="m14 5 5 5M4 20l5-1L21 7l-5-5L4 14z"/>', download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>'
};
function icons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(node => {
    node.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svg[node.dataset.icon] + '</svg>';
  });
}

const words = {
 yearbook:["COHORT YEARBOOK","デジタル年鑑"], home:["Home","ホーム"],directory:["Directory","参加者一覧"],farewell:["Farewell Poster","記念ポスター"],join:["Join Yearbook","年鑑に参加"],heroTag:["JAPAN INTERNSHIP · NOV–DEC 2026","日本インターンシップ · 2026年11月〜12月"],tagline:["Different Nations. One Journey.<br>Lifelong Connections.","国を越えて、ひとつの旅へ。<br>ずっと続くつながりを。"],meet:["Explore the cohort","仲間を探す"],add:["Add my profile","プロフィールを登録"],edition:["THE JAPAN EDITION","日本編"],profiles:["Yearbook profiles","掲載プロフィール"],countries:["Countries represented","参加国・地域"],hosts:["Host companies","受入企業"],dates:["Nov 4 – Dec 20","11月4日〜12月20日"],term:["Second in-person term","来日コース第2期"], directoryTag:["THE COHORT DIRECTORY","参加者ディレクトリ"],meetTitle:["Meet the <em>cohort.</em>","<em>仲間</em>に出会う。"],meetText:["Get to know the people who made Japan feel a little more like home.","日本での時間をともに過ごした仲間とつながりましょう。"],edit:["Edit my profile","プロフィールを編集"],search:["Search by name or host company…","名前・受入企業で検索…"],all:["All countries","すべての国・地域"],keepsake:["A COHORT KEEPSAKE","みんなの記念に"],farewellTitle:["Take the memories <em>with you.</em>","思い出を<em>持ち帰ろう。</em>"],farewellText:["Create a high-resolution farewell poster with the names and portraits of the people who opted in.","掲載に同意した参加者の名前と写真で、高解像度の記念ポスターを作成します。"],makePoster:["Create farewell poster","記念ポスターを作成"],credit:["A participant-run yearbook for the November–December cohort.","11月〜12月期の参加者が運営する年鑑です。"],official:["Official program ↗","公式プログラム ↗"],admin:["Admin","管理画面"],view:["View profile","プロフィールを見る"],sample:["Demo · fictional sample profiles","デモ · 架空のプロフィール"],none:["No profiles match your filters.","条件に一致するプロフィールはありません。"],empty:["No approved profiles yet.","掲載済みのプロフィールはまだありません。"],load:["Loading profiles…","読み込み中…"],failed:["The yearbook couldn’t connect. Refresh to retry.","接続できませんでした。ページを更新して再試行してください。"],registrations:["registrations","件の登録"],name:["Full name","氏名"],country:["Country or region","国・地域"],role:["Internship role","担当分野"],company:["Host company","受入企業"],bio:["About me","自己紹介"],message:["Farewell message","お別れのメッセージ"],portrait:["Portrait (JPEG, PNG or WebP)","顔写真（JPEG、PNG、WebP）"],zoom:["Zoom","拡大"],horizontal:["Horizontal","左右"],vertical:["Vertical","上下"],removePhoto:["Remove my portrait","写真を削除"],publicConsent:["Publish my profile and the details, photo and links I provide after approval.","承認後に入力内容・写真・リンクを公開することに同意します。"],posterConsent:["Include my name and portrait in downloadable farewell posters.","ダウンロード可能な記念ポスターへの氏名・写真掲載に同意します。"],send:["Submit for review","審査に送信"],save:["Save changes","変更を保存"],saved:["Saved for review. Save your private editing key below.","審査に送信しました。下の編集キーを保管してください。"],adminSaved:["Changes saved.","変更を保存しました。"],key:["Private editing key","編集キー"],keyHint:["Keep this key. Anyone with it can change your profile.","キーは大切に保管してください。知っている人は誰でも編集できます。"],loadProfile:["Open my profile","プロフィールを開く"],select:["Select a country or region","国・地域を選ぶ"],badPhoto:["Choose a readable JPEG, PNG or WebP image under 20 MB.","20 MB未満のJPEG・PNG・WebP画像を選択してください。"],wait:["Working…","処理中…"],error:["That action couldn’t be completed. Check your details and try again.","操作を完了できませんでした。入力内容を確認して再試行してください。"],posterEmpty:["No approved profiles have opted into the poster yet.","ポスターに同意した承認済みプロフィールはまだありません。"],download:["Download PNG","PNGをダウンロード"],adminKey:["Administrator key","管理者キー"],unlock:["Open dashboard","ダッシュボードを開く"],approve:["Approve","承認"],pending:["Pending","審査中"],approved:["Approved","承認済み"],remove:["Remove","削除"],removeConfirm:["Remove this profile from the yearbook?","このプロフィールを年鑑から削除しますか？"],modify:["Modify","編集"],export:["Export CSV","CSVをエクスポート"],back:["Back to dashboard","管理画面に戻る"],demoAdmin:["This dashboard manages only profiles added in this browser.","この管理画面では、このブラウザーで追加したプロフィールのみ管理できます。"],demoForm:["Demo changes stay in this browser. Use fictional details.","デモの変更はこのブラウザーに保存されます。架空の情報を使用してください。"],demoPoster:["FICTIONAL SAMPLE PROFILES","架空のサンプルプロフィール"],noEntries:["No submissions yet.","登録はまだありません。"],socialHint:["Optional public links (include https://)","公開するリンク（任意、https:// を含む）"],saveDraftKey:["Save your editing key before submitting so you can recover your profile if the connection drops.","接続が切れた場合に備えて、送信前に編集キーを保管してください。"]
};
let lang = localStorage.getItem("meti-lang") === "ja" ? "ja" : "en";
const t = key => words[key]?.[lang === "ja" ? 1 : 0] || key;
const samples = [
  ["Aarav Sharma","IN","Robotics Intern","Hoshino Motion"],
  ["Linh Nguyen","VN","Product Design Intern","Aoi Design Works"],
  ["Rizky Pratama","ID","Software Engineering Intern","Mirai Systems"],
  ["Pimchanok Srisai","TH","Business Development Intern","Sora Trading"]
].map(([name,country,role,company], i) => ({id:"sample-"+(i+1),name,country,role,company,photo:"assets/sample-"+(i+1)+".webp",poster:true}));
const flags = code => code ? String.fromCodePoint(...[...code].map(letter => 127397 + letter.charCodeAt(0))) : "";
const region = code => new Intl.DisplayNames([lang],{type:"region"}).of(code);
const initials = name => name.trim().split(/\s+/).slice(0,2).map(part => [...part][0]).join("").toUpperCase();
const regions = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const social = {linkedin:"LinkedIn", whatsapp:"WhatsApp", instagram:"Instagram", line:"LINE"};

let profiles = demo ? samples : [];
let state = demo ? "ready" : "loading";
let posterTitle = "METI CONNECT 2026";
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
  if (action === "directory") return {profiles:[...samples,...rows.filter(item => item.status === "approved")],registrations:rows.length};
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
    const photo = payload.data.removePhoto ? "" : payload.data.photo || row.photo;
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
  const matches = profiles.filter(profile => (!selected || profile.country === selected) &&
    [profile.name,profile.company,region(profile.country)].some(value => value.toLocaleLowerCase().includes(query)));
  $("#total").textContent = state === "ready" ? profiles.length : "–";
  $("#nations").textContent = state === "ready" ? codes.size : "–";
  $("#companies").textContent = state === "ready" ? new Set(profiles.map(p => p.company.trim().toLocaleLowerCase())).size : "–";
  $("#result").textContent = state === "ready" ? (lang === "ja" ? matches.length+"件のプロフィール" : matches.length+" "+(matches.length === 1 ? "profile" : "profiles")) : t(state === "loading" ? "load" : "failed");
  $("#mode").textContent = demo ? t("sample") : "";
  $("#cards").replaceChildren();
  for (const profile of matches) {
    const card = $("#card").content.cloneNode(true);
    $("h3",card).textContent = profile.name;
    $(".role",card).textContent = profile.role;
    $(".company span:last-child",card).textContent = profile.company;
    $(".country-pill",card).textContent = flags(profile.country)+" "+region(profile.country);
    $(".card-link span:first-child",card).textContent = t("view");
    $(".card-link",card).addEventListener("click",() => openProfile(profile));
    icons(card);
    showPortrait($(".portrait",card),profile);
    $("#cards").append(card);
  }
  if (state === "ready" && !matches.length) $("#cards").append(el("p",t(profiles.length ? "none" : "empty"),"empty"));
}
async function refresh() {
  try {
    const result = await call("directory");
    profiles = result.profiles;
    posterTitle = result.posterTitle || "METI CONNECT 2026";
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
function openProfile(profile) {
  openDialog(profile.name);
  const detail = el("div","","profile-detail");
  const portrait = el("div","","portrait");
  portrait.append(el("img"),el("span","","initials"),el("span",flags(profile.country)+" "+region(profile.country),"country-pill"));
  $("img",portrait).alt = "";
  showPortrait(portrait,profile);
  detail.append(portrait,el("p",profile.role+" · "+profile.company));
  if (profile.bio) detail.append(el("p",profile.bio));
  if (profile.message) detail.append(el("blockquote",profile.message));
  const links = el("div","","profile-links");
  Object.entries(social).forEach(([key,title]) => {
    const href = safeLink(profile[key]);
    if (!href) return;
    const anchor = el("a",title+" ↗","button secondary");
    anchor.href = href; anchor.target = "_blank"; anchor.rel = "noopener noreferrer";
    links.append(anchor);
  });
  detail.append(links);
  body.append(detail);
}

function field(name,title,options = {}) {
  const {type = "text",maxLength,value = "",required = false} = options;
  const wrap = el("label",title);
  const input = el(["select","textarea"].includes(type) ? type : "input");
  if (input.tagName === "INPUT") input.type = type;
  input.name = name; input.required = required;
  if (type === "select") input.append(...countryOptions(regions,value,t("select")));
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
  form.append(grid,field("bio",t("bio"),{type:"textarea",value:profile.bio,maxLength:500}),field("message",t("message"),{type:"textarea",value:profile.message,maxLength:280}),el("p",t("socialHint"),"hint"));
  const socials = el("div","","form-grid");
  Object.entries(social).forEach(([name,title]) => socials.append(field(name,title,{type:"url",value:profile[name],maxLength:300})));
  const photoField = field("image",t("portrait"),{type:"file"});
  const file = $("input",photoField); file.accept = "image/jpeg,image/png,image/webp";
  const crop = document.createElement("canvas");
  crop.width = crop.height = 420; crop.hidden = true; crop.className = "crop-preview";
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
    const size = Math.min(image.naturalWidth,image.naturalHeight)/zoom;
    crop.getContext("2d").drawImage(image,(image.naturalWidth-size)*x,(image.naturalHeight-size)*y,size,size,0,0,420,420);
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
  form.append(socials,photoField,crop,controls);
  if (!isNew) {
    form.append(field("removePhoto",t("removePhoto"),{type:"checkbox"}));
  }
  form.append(field("publish",t("publicConsent"),{type:"checkbox",required:true,value:!isNew}),field("poster",t("posterConsent"),{type:"checkbox",value:profile.poster}));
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
    const data = Object.fromEntries(["name","country","role","company","bio","message",...Object.keys(social)].map(name => [name,fields.get(name).trim()]));
    for (const name of Object.keys(social)) {
      if (data[name] && !safeLink(data[name])) throw new Error("Invalid link");
    }
    data.poster = fields.has("poster"); data.publish = fields.has("publish");
    if (fields.has("invite")) data.invite = fields.get("invite");
    data.removePhoto = fields.has("removePhoto");
    if (image && !data.removePhoto) data.photo = crop.toDataURL("image/jpeg",.84);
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
  if (records.length) body.append(button(t("export"),() => exportCsv(records)));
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
function download(blob,name) {
  const link = el("a");
  link.href = URL.createObjectURL(blob); link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href),5000);
}
function exportCsv(records) {
  const cols = ["name","country","role","company","bio","message",...Object.keys(social),"poster","status"];
  const encode = value => {
    const cell = String(value ?? "");
    return '"'+(/^[\s]*[=+\-@]|^[\t\r\n]/.test(cell) ? "'" : "")+cell.replaceAll('"','""')+'"';
  };
  const csv = [cols.map(encode).join(","),...records.map(record => cols.map(key => encode(record[key])).join(","))].join("\r\n");
  download(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}),"meti-connect-2026.csv");
}
function imageFrom(src) {
  return new Promise((resolve,reject) => {
    const image = new Image();
    image.onload = () => resolve(image); image.onerror = reject; image.src = src;
  });
}
async function poster() {
  openDialog(t("farewell"));
  const status = el("p",t("wait"),"form-status"); status.setAttribute("role","status");
  body.append(status);
  const members = profiles.filter(profile => profile.poster);
  if (!members.length) { status.textContent=t(state === "ready" ? "posterEmpty" : "failed"); return; }
  try {
    const [landscape, ...portraits] = await Promise.all([
      imageFrom("assets/fuji.webp"),
      ...members.map(async profile => {
        const src = await portraitSource(profile);
        return src ? imageFrom(src).catch(() => null) : null;
      })
    ]);
    const columns = Math.min(6,Math.max(2,Math.ceil(Math.sqrt(members.length))));
    const tile = 340, step = 385, margin = 95, top = 365;
    const canvas = document.createElement("canvas");
    canvas.className = "poster-preview";
    canvas.width = margin*2 + columns*step - (step-tile);
    canvas.height = top + Math.ceil(members.length/columns)*445+65;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle="#fcf0e8"; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(landscape,0,135,landscape.width,455,0,0,canvas.width,305);
    ctx.fillStyle="#3c1228a8"; ctx.fillRect(0,0,canvas.width,305);
    ctx.textAlign="center"; ctx.fillStyle="#fff2df";
    ctx.font="bold 71px Georgia"; ctx.fillText(posterTitle,canvas.width/2,151,canvas.width-80);
    ctx.font="27px system-ui";
    ctx.fillText((demo ? t("demoPoster")+" · " : "")+t("dates"),canvas.width/2,219,canvas.width-80);
    members.forEach((profile,i) => {
      const x=margin+(i%columns)*step, y=top+Math.floor(i/columns)*445, image=portraits[i];
      ctx.fillStyle="#ead1ca"; ctx.fillRect(x,y,tile,tile);
      if (image) {
        const size=Math.min(image.naturalWidth,image.naturalHeight);
        ctx.drawImage(image,(image.naturalWidth-size)/2,(image.naturalHeight-size)*.36,size,size,x,y,tile,tile);
      } else {
        ctx.fillStyle="#862e46"; ctx.font="bold 78px Georgia"; ctx.fillText(initials(profile.name),x+tile/2,y+196);
      }
      ctx.fillStyle="#502035"; ctx.font="bold 31px system-ui";
      ctx.fillText(profile.name,x+tile/2,y+381,tile);
      ctx.font="24px system-ui";
      ctx.fillText(region(profile.country),x+tile/2,y+416,tile);
    });
    canvas.setAttribute("aria-label",t("farewell"));
    if (!dialog.open || !status.isConnected) return;
    status.replaceWith(canvas);
    body.append(button(t("download"),() => canvas.toBlob(blob => {
      if (blob) download(blob,"meti-connect-2026-farewell.png");
    },"image/png"),"primary"));
  } catch { status.textContent=t("error"); }
}

function translate() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(node => { node.innerHTML = t(node.dataset.t); });
  document.querySelectorAll("[data-placeholder]").forEach(node => { node.placeholder = t(node.dataset.placeholder); });
  $("#language").setAttribute("aria-label",lang === "ja" ? "Switch to English" : "日本語に切り替える");
  $("#language").innerHTML = lang === "ja" ? '日 <span>·</span> EN' : 'EN <span>·</span> 日';
  $("#official").href = "https://internshipprogram.go.jp/"+(lang === "ja" ? "intern/" : "english/intern/");
  $("#search").setAttribute("aria-label",t("search"));
  $("#country").setAttribute("aria-label",t("country"));
  render();
}
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("#theme [data-icon]").dataset.icon = theme === "dark" ? "sun" : "moon";
  icons($("#theme"));
  $("#theme").setAttribute("aria-pressed",String(theme === "dark"));
}
const actions = {join:() => profileForm(),edit:() => keyForm(),poster,admin:() => keyForm(true)};
document.addEventListener("click",event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action && actions[action]) actions[action]();
});
$("#close-dialog").addEventListener("click",() => dialog.close());
$("#search").addEventListener("input",render);
$("#country").addEventListener("change",render);
$("#language").addEventListener("click",() => { lang = lang === "ja" ? "en" : "ja"; localStorage.setItem("meti-lang",lang); translate(); });
$("#theme").addEventListener("click",() => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("meti-theme",theme); setTheme(theme);
});
function navigation() { document.querySelectorAll("nav a").forEach(link => link.classList.toggle("active",link.hash === (location.hash || "#home"))); }
window.addEventListener("hashchange",navigation);
navigation();
setTheme(localStorage.getItem("meti-theme") === "dark" ? "dark" : "light");
icons();
translate();
void refresh();
