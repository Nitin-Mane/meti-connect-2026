"use strict";

const accountWords = {
  adminUsername:["Username (email address)","ユーザー名（メールアドレス）"],
  intakeTitle:["Form Intake","フォーム受付状況"],intakeTotal:["Total","合計"],intakeAll:["All","すべて"],
  intakeStatus:["Review status","審査状況"],intakeForm:["Form","フォーム"],
  intakeFiltered:["No responses match these filters.","条件に一致する回答はありません。"],
  adminAccount:["Admin account","管理者アカウント"],
  email:["Email address","メールアドレス"],password:["Password","パスワード"],
  signIn:["Sign in","サインイン"], signOut:["Sign out","サインアウト"],
  accountError:["The account is unavailable or the email and password are incorrect.","アカウントまたはメールアドレスとパスワードを確認してください。"],
  demoSignIn:["Browser demo","ブラウザーデモ"],adminReview:["Admin review","管理者による審査"],
  savedChanges:["Changes saved.","変更を保存しました。"],
  filmUrl:["Direct HTTPS video URL","動画ファイルのHTTPS URL"],filmCaption:["Film caption","動画の説明"],
  filmPublish:["Publish Japan, Together","「日本で、みんなと」を公開する"],filmUrlHelp:["Leave the URL blank to use the illustrated film. A hosted MP4 or WebM can replace it.","空欄の場合はイメージ版を使用します。公開MP4またはWebMのURLで差し替えられます。"],
  filmUnavailable:["Japan, Together is awaiting publication.","「日本で、みんなと」は公開準備中です。"],
  submitMapForm:["Submit internship placement","研修先をフォームで登録"],
  submitYearbookForm:["Open the yearbook form","年鑑フォームを開く"],
  submitAdventuresForm:["Share adventure photos","思い出の写真を共有"],
  noAdventures:["No published adventures yet.","公開された思い出はまだありません。"],
  formResponses:["Form responses","フォーム回答"],noFormResponses:["No form responses yet.","フォーム回答はまだありません。"],
  openResponsesSheet:["Open response spreadsheet","回答スプレッドシートを開く"],
  openPhotoFolder:["Open photo folder","写真フォルダを開く"],
  formQueueHint:["Approve a response here or set its status to approved in the Form_Intake sheet. The website reads approved responses automatically.","ここで回答を承認するか、Form_Intake シートのステータスを approved に設定してください。ウェブサイトに自動で反映されます。"],
  reviewed:["Reviewed","確認済み"],markReviewed:["Mark reviewed","確認済みにする"],
  publishForm:["Approve for website","ウェブサイトへの掲載を承認"],unpublishForm:["Unpublish","公開を取り消す"],
  adventurePhoto:["Adventure photo","思い出の写真"],companyWebsite:["Company website","企業サイト"]
};
const DEMO_ADMIN = {email:"admin@meti.example",password:"MetiDemoAdmin2026!"};

function formStatus() {
  const status = el("p","","form-status");
  status.setAttribute("role","status");
  return status;
}
function submitButton(label) {
  const submit = button(label,null,"primary");
  submit.type = "submit";
  return submit;
}
function openAdmin() {
  if (adminKey) { void adminDashboard(); return; }
  openDialog(t("adminAccount"));
  const form = el("form");
  const emailField = field("email",t("adminUsername"),{required:true,type:"email",maxLength:254});
  const passwordField = field("password",t("password"),{required:true,type:"password",maxLength:100});
  Object.assign($("input",emailField),{autocomplete:"username",autocapitalize:"none",spellcheck:false});
  $("input",passwordField).autocomplete = "current-password";
  if (demo) form.append(el("p",t("demoSignIn")+" · "+DEMO_ADMIN.email+" / "+DEMO_ADMIN.password,"hint"));
  const status = formStatus();
  form.append(emailField,passwordField,submitButton(t("signIn")),status);
  body.append(form);
  handleForm(form,status,async fields => {
    const email = fields.get("email").trim().toLowerCase();
    const password = fields.get("password");
    try {
      await call("adminSignIn",{email,key:password});
      adminKey = password;
      await adminDashboard();
    } catch { status.textContent = t("accountError"); }
  });
}
async function adminDashboard(tab = "forms") {
  openDialog(t("adminAccount"));
  const top = el("div","","account-top");
  top.append(el("strong",t("adminReview")),button(t("signOut"),() => { adminKey = ""; openAdmin(); }));
  const tabs = el("div","","account-tabs");
  [["forms","intakeTitle"],["film","farewell"]].forEach(([id,label]) => {
    const control = button(t(label),() => adminDashboard(id));
    control.setAttribute("aria-pressed",String(id === tab));
    tabs.append(control);
  });
  const region = el("div");
  body.append(top,tabs,region);
  const status = formStatus();
  status.textContent = t("load");
  region.append(status);
  try {
    const data = await call(tab === "film" ? "adminFilm" : "adminFormIntake",{key:adminKey});
    if (!region.isConnected) return;
    region.replaceChildren();
    if (tab === "film") filmForm(data,region);
    else formIntake(data,region);
  } catch {
    status.textContent = t("accountError");
  }
}
function formIntake({rows:records,sheetUrl,counts},region) {
  const formNames = {yearbook:"directory",map:"map",adventures:"adventures"};
  const states = ["pending","reviewed","approved"];
  const table = el("table","","intake-summary");
  const headings = table.createTHead().insertRow();
  for (const label of ["intakeForm","intakeTotal",...states]) {
    const heading = el("th",t(label));
    heading.scope = "col";
    headings.append(heading);
  }
  const summary = table.createTBody();
  for (const [kind,label] of Object.entries(formNames)) {
    const row = summary.insertRow();
    const heading = el("th",t(label));
    heading.scope = "row";
    row.append(heading);
    const group = counts?.[kind];
    for (const key of ["total",...states]) {
      row.insertCell().textContent = String(group?.[key] ?? 0);
    }
  }
  region.append(table);
  region.append(el("p",t("formQueueHint"),"hint"));
  if (safeLink(sheetUrl)) {
    const link = el("a",t("openResponsesSheet")+" ↗","button secondary");
    Object.assign(link,{href:sheetUrl,target:"_blank",rel:"noopener noreferrer"});
    region.append(link);
  }
  if (!records.length) region.append(el("p",t("noFormResponses"),"hint"));
  if (!records.length) return;
  const filters = el("div","","intake-filters");
  function filter(label,options) {
    const field = el("label",t(label));
    const select = el("select");
    for (const [value,key] of [["","intakeAll"],...options]) {
      const option = el("option",t(key));
      option.value = value;
      select.append(option);
    }
    field.append(select);
    filters.append(field);
    return select;
  }
  const formFilter = filter("intakeForm",Object.entries(formNames));
  const statusFilter = filter("intakeStatus",states.map(state => [state,state]));
  const result = formStatus();
  const entries = [];
  function updateFilters() {
    let shown = 0;
    for (const {row,record} of entries) {
      row.hidden = Boolean((formFilter.value && record.kind !== formFilter.value) ||
        (statusFilter.value && record.status !== statusFilter.value));
      if (!row.hidden) shown++;
    }
    result.textContent = shown ? shown+" / "+records.length+" "+t("formResponses").toLocaleLowerCase() : t("intakeFiltered");
  }
  formFilter.addEventListener("change",updateFilters);
  statusFilter.addEventListener("change",updateFilters);
  region.append(filters,result);
  for (const record of records) {
    const row = el("details","","admin-row");
    const status = formStatus();
    row.append(el("summary",[t(formNames[record.kind]),record.email,t(record.status)].filter(Boolean).join(" · ")),
      el("p",record.submittedAt,"hint"));
    const answers = el("dl","","form-answers");
    for (const answer of record.answers) {
      const value = el("dd",answer.value);
      const links = answer.value.split(/\s*\n\s*/).filter(Boolean);
      const folderLink = answer.value.trim();
      if (record.kind === "adventures" && answer.title === "Google Drive folder link" &&
          /^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/[\w-]+(?:[/?#]|$)/.test(folderLink) && safeLink(folderLink)) {
        const anchor = el("a",t("openPhotoFolder")+" ↗","button secondary");
        Object.assign(anchor,{href:safeLink(folderLink),target:"_blank",rel:"noopener noreferrer"});
        value.replaceChildren(anchor);
      } else if (links.length && links.every(link => /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)[\w-]+/.test(link) && safeLink(link))) {
        value.replaceChildren();
        links.forEach((link,index) => {
          const anchor = el("a",t("adventurePhoto")+" "+(index+1)+" ↗","button secondary");
          anchor.href = safeLink(link);
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          value.append(anchor);
        });
      }
      answers.append(el("dt",answer.title),value);
    }
    row.append(answers);
    for (const note of record.notes) row.append(el("p",note,"hint"));
    const controls = el("div","","admin-actions");
    function review(next,label,kind) {
      controls.append(button(t(label),async () => {
        [...controls.children].forEach(control => { control.disabled = true; });
        try {
          await call("adminFormReview",{key:adminKey,intakeId:record.id,status:next});
          void refresh();
          await adminDashboard("forms");
        } catch (error) {
          status.textContent = error.message || t("error");
          [...controls.children].forEach(control => { control.disabled = false; });
        }
      },kind));
    }
    if (record.status === "approved") review("reviewed","unpublishForm");
    else {
      if (record.status !== "reviewed") review("reviewed","markReviewed");
      if (!record.notes.length) review("approved","publishForm","primary");
    }
    row.append(controls,status);
    region.append(row);
    entries.push({row,record});
  }
  updateFilters();
}
function filmForm(film,region) {
  const form = el("form");
  const status = formStatus();
  form.append(field("url",t("filmUrl"),{type:"url",maxLength:1200,value:film.url}),
    el("p",t("filmUrlHelp"),"hint"),field("caption",t("filmCaption"),{type:"textarea",maxLength:300,value:film.caption}),
    field("published",t("filmPublish"),{type:"checkbox",value:film.published}),submitButton(t("save")),status);
  region.append(form);
  handleForm(form,status,async fields => {
    const url = fields.get("url").trim();
    if (url && !safeLink(url)) throw Error("Invalid URL");
    publishedFilm = await call("adminFilmSave",{key:adminKey,data:{url,caption:fields.get("caption").trim(),published:fields.has("published")}});
    renderFilm();
    status.textContent = t("savedChanges");
  });
}
function renderFilm() {
  const frame = $(".film-frame");
  const video = $("#farewell-video");
  const media = $("source",video);
  const track = $("track",video);
  const url = safeLink(publishedFilm?.url);
  const next = url || "assets/farewell.mp4";
  if (media.getAttribute("src") !== next) {
    video.pause();
    media.setAttribute("src",next);
    if (url) media.removeAttribute("type");
    else media.setAttribute("type","video/mp4");
    if (track) track.track.mode = "disabled";
    if (url && track) track.remove();
    if (!url && !track) {
      const bundled = el("track");
      Object.assign(bundled,{kind:"captions",src:"assets/farewell.vtt",srclang:"en",label:"English"});
      video.append(bundled);
    }
    video.load();
  }
  frame.hidden = !publishedFilm?.published;
  $("#film-unavailable").hidden = !frame.hidden;
  if (frame.hidden) video.pause();
  $("#film-caption").textContent = publishedFilm?.caption || (url ? "" : t("filmNote"));
  $("#film-caption").hidden = !$("#film-caption").textContent;
}
function demoRequest(action,request) {
  const film = JSON.parse(localStorage.getItem("meti-demo-film") || "null") ||
    JSON.parse(localStorage.getItem("meti-account-demo-v2") || "null")?.film || {published:true,url:"",caption:""};
  if (action === "directory") return {profiles:[],adventures:[],film:film.published ? film : {published:false}};
  if (request.key !== DEMO_ADMIN.password) throw Error("Invalid admin password");
  if (action === "adminSignIn" && request.email === DEMO_ADMIN.email) return {};
  if (action === "adminFormIntake") return {rows:[],sheetUrl:""};
  if (action === "adminFilm") return film;
  if (action === "adminFilmSave") {
    localStorage.setItem("meti-demo-film",JSON.stringify(request.data));
    return request.data;
  }
  throw Error("Unsupported action");
}
