"use strict";

const accountWords = {
  userAccount:["User account","ユーザーアカウント"],adminAccount:["Admin account","管理者アカウント"],
  email:["Email address","メールアドレス"],password:["Password","パスワード"],signIn:["Sign in","サインイン"],signOut:["Sign out","サインアウト"],
  cohortCode:["Cohort invitation code","招待コード"],
  userSignInHint:["Use the email and password issued by your yearbook admin.","年鑑の管理者から発行されたメールアドレスとパスワードを使用してください。"],
  accountError:["The account is unavailable or the email and password are incorrect.","アカウントまたはメールアドレスとパスワードを確認してください。"],
  demoSignIn:["Browser demo","ブラウザーデモ"],
  manageUsers:["Users","ユーザー管理"],profileSettings:["Profile and yearbook","プロフィールと年鑑"],
  createProfile:["Create profile","プロフィール作成"],missingProfile:["Create your profile before editing its placement.","研修先を編集する前にプロフィールを作成してください。"],
  profileAwaiting:["Profile and placement changes go to the admin for review.","プロフィールと研修先の変更は管理者が審査します。"],
  accountLabel:["Account name","アカウント名"],issueUser:["Create user account","ユーザーアカウントを作成"],
  keyIssued:["User sign-in details","ユーザーのログイン情報"],shareUserKey:["Share the email and password privately with this participant. The dashboard only shows the password when issued.","メールアドレスとパスワードを本人に個別に共有してください。パスワードは発行時のみ表示されます。"],
  activeAccount:["Active","有効"],suspendedAccount:["Suspended","停止中"],suspend:["Suspend access","アクセス停止"],
  restore:["Restore access","アクセス再開"],replaceKey:["Reset password","パスワードを再発行"],editEmail:["Edit email","メールアドレスを編集"],
  replaceKeyConfirm:["Reset this password? Their old password will stop working immediately.","パスワードを再発行しますか？旧パスワードはすぐに無効になります。"],
  deleteAccount:["Delete account","アカウントを削除"],
  deleteAccountConfirm:["Delete this account, profile, placement, and adventure submissions?","アカウント、プロフィール、研修先、投稿を削除しますか？"],
  noProfile:["Profile not created","プロフィール未作成"],reviewProfile:["Review profile","プロフィールを確認"],backAccount:["Back to account","アカウントへ戻る"],
  newAdventure:["Submit an adventure","思い出を投稿"],adventureCity:["City","都市"],adventureTopic:["Topic","テーマ"],
  adventureTitleField:["Title","タイトル"],adventureCaption:["Caption","説明"],adventurePhoto:["Adventure photo","思い出の写真"],
  adventureConsent:["I have permission to share this photo and caption on the public yearbook.","この写真と説明文を公開年鑑に掲載する許可を得ています。"],
  noAdventures:["No published adventures yet.","公開された思い出はまだありません。"],noSubmissions:["No adventure submissions yet.","思い出の投稿はまだありません。"],
  removeAdventure:["Delete adventure","投稿を削除"],removeAdventureConfirm:["Delete this adventure submission?","この投稿を削除しますか？"],
  returnStory:["Return for changes","修正を依頼"],rejected:["Changes requested","修正依頼中"],
  viewStory:["View submission","投稿を確認"],adminReview:["Admin review","管理者による審査"],savedChanges:["Changes saved.","変更を保存しました。"],
  filmUrl:["Direct HTTPS video URL","動画ファイルのHTTPS URL"],filmCaption:["Film caption","動画の説明"],
  filmPublish:["Publish Japan, Together","「日本で、みんなと」を公開する"],filmUrlHelp:["Leave the URL blank to use the illustrated film. A hosted MP4 or WebM can replace it.","空欄の場合はイメージ版を使用します。公開MP4またはWebMのURLで差し替えられます。"],
  filmUnavailable:["Japan, Together is awaiting publication.","「日本で、みんなと」は公開準備中です。"],
  submitMapForm:["Submit internship placement","研修先をフォームで登録"],
  submitYearbookForm:["Open the yearbook form","年鑑フォームを開く"],submitAdventuresForm:["Share adventure photos","思い出の写真を共有"],
  formResponses:["Form responses","フォーム回答"],noFormResponses:["No form responses yet.","フォーム回答はまだありません。"],
  formQueueHint:["Latest 100 submissions. Marking a submission reviewed records your review only.","最新100件の回答です。確認済みの操作は審査記録のみに反映されます。"],
  reviewed:["Reviewed","確認済み"],markReviewed:["Mark reviewed","確認済みにする"],returnToQueue:["Return to queue","未確認に戻す"]
};

let userSession = null;
const DEMO_ADMIN = {email:"admin@meti.example",password:"MetiDemoAdmin2026!"};
const DEMO_USER = {email:"intern@meti.example",password:"MetiDemoIntern2026!",id:"8ec983e7-84e8-4ee1-8fe2-7891771ec161"};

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
function accountTabs(items,active) {
  const tabs = el("div","","account-tabs");
  for (const [name,label,select] of items) {
    const control = button(label,select);
    control.setAttribute("aria-pressed",String(name === active));
    tabs.append(control);
  }
  return tabs;
}
function openAccount(admin = false) {
  if (admin && adminKey) { void adminDashboard(); return; }
  if (!admin && userSession) { void userDashboard(); return; }
  openDialog(t(admin ? "adminAccount" : "userAccount"));
  const form = el("form");
  const emailField = field("email",t("email"),{required:true,type:"email",maxLength:254});
  const passwordField = field("password",t("password"),{required:true,type:"password",maxLength:100});
  Object.assign($("input",emailField),{autocomplete:"username",autocapitalize:"none",spellcheck:false});
  $("input",passwordField).autocomplete = "current-password";
  if (demo) {
    const example = admin ? DEMO_ADMIN : DEMO_USER;
    form.append(el("p",t("demoSignIn")+" · "+example.email+" / "+example.password,"hint"));
  } else if (!admin) form.append(el("p",t("userSignInHint"),"hint"));
  const status = formStatus();
  form.append(emailField,passwordField,submitButton(t("signIn")),status);
  body.append(form);
  handleForm(form,status,async fields => {
    const email = fields.get("email").trim().toLowerCase();
    const password = fields.get("password");
    try {
      if (admin) {
        await call("adminSignIn",{email,key:password});
        const data = await call("adminDashboard",{key:password});
        adminKey = password;
        await adminDashboard("users",data);
      } else {
        const {id} = await call("userSignIn",{email,key:password});
        const key = id+"."+password;
        const data = await call("userHome",{id,key});
        userSession = {id,key};
        await userDashboard("","profile",data);
      }
    } catch { status.textContent = t("accountError"); }
  });
}
function signOut(admin) {
  if (admin) adminKey = "";
  else userSession = null;
  openAccount(admin);
}
async function userDashboard(message = "",tab = "profile",loaded) {
  if (!userSession) return openAccount();
  let data = loaded;
  try { data ||= await call("userHome",userSession); }
  catch { userSession = null; openAccount(); body.prepend(el("p",t("accountError"),"hint")); return; }
  openDialog(t("userAccount"));
  const top = el("div","","account-top");
  top.append(el("strong",data.label),button(t("signOut"),() => signOut(false)));
  body.append(top,accountTabs([
    ["profile",t("profileSettings"),() => userDashboard("","profile")],
    ["placement",t("map"),() => userDashboard("","placement")],
    ["adventures",t("adventures"),() => userDashboard("","adventures")]
  ],tab));
  if (message) {
    const note = el("p",message,"hint");
    note.setAttribute("role","status");
    body.append(note);
  }
  if (tab === "adventures") {
    body.append(button(t("newAdventure"),() => adventureForm(),"primary"));
    renderSubmissions(data.adventures,false);
    return;
  }
  const profile = data.profile;
  const summary = el("div","","account-box");
  if (tab === "placement") {
    if (!profile) summary.append(el("p",t("missingProfile"),"hint"));
    else {
      summary.append(el("strong",[profile.city,prefectureName(profile.prefecture)].filter(Boolean).join(", ")),
        el("p",profile.company+" · "+profile.role,"hint"),
        el("p",t("profileAwaiting"),"hint"),
        button(t("modify"),() => placementForm(profile),"primary"));
    }
  } else {
    summary.append(el("strong",profile?.name || t("noProfile")),el("p",profile ? t(profile.status) : t("profileAwaiting"),"hint"));
    summary.append(button(t(profile ? "edit" : "createProfile"),
      () => profileForm(profile || {id:userSession.id},profile ? "update" : "register",userSession.key),"primary"));
  }
  body.append(summary);
}
function placementForm(profile) {
  openDialog(t("map"));
  const form = el("form");
  const fields = el("div","","form-grid");
  fields.append(field("prefecture",t("prefecture"),{
    type:"select",required:true,choices:prefectureOptions(prefectures,t("selectPref"),profile.prefecture)
  }),field("city",t("cities"),{maxLength:90,value:profile.city}),
    field("latitude",t("latitude"),{type:"number",value:profile.latitude}),
    field("longitude",t("longitude"),{type:"number",value:profile.longitude}));
  Object.assign($('[name="latitude"]',fields),{min:24,max:46,step:"any"});
  Object.assign($('[name="longitude"]',fields),{min:122,max:146,step:"any"});
  const status = formStatus();
  form.append(fields,el("p",t("locationHint"),"hint"),submitButton(t("send")),status);
  body.append(form,button(t("backAccount"),() => userDashboard("","placement")));
  handleForm(form,status,async values => {
    const data = Object.fromEntries([...values].map(([field,value]) => [field,value.trim()]));
    if (Boolean(data.latitude) !== Boolean(data.longitude)) throw Error("Incomplete coordinates");
    await call("userPlacement",{...userSession,data});
    await userDashboard(t("saved"),"placement");
    void refresh();
  });
}
async function adminDashboard(tab = "users",loaded) {
  let data = loaded;
  try { data ||= await call("adminDashboard",{key:adminKey}); }
  catch { adminKey = ""; openAccount(true); body.prepend(el("p",t("accountError"),"hint")); return; }
  openDialog(t("adminAccount"));
  const top = el("div","","account-top");
  top.append(el("strong",t("adminReview")),button(t("signOut"),() => signOut(true)));
  body.append(top,accountTabs([
    ["users",t("manageUsers"),() => adminDashboard("users")],
    ["adventures",t("adventures"),() => adminDashboard("adventures")],
    ["forms",t("formResponses"),() => adminDashboard("forms")],
    ["film",t("farewell"),() => adminDashboard("film")]
  ],tab));
  if (tab === "film") { filmForm(data.film); return; }
  if (tab === "forms") { await formIntake(); return; }
  if (tab === "adventures") { renderSubmissions(data.adventures,true); return; }
  body.append(button(t("issueUser"),issueAccountForm,"primary"));
  if (!data.accounts.length) body.append(el("p",t("noEntries"),"hint"));
  for (const account of data.accounts) body.append(adminAccountRow(account));
}
async function formIntake() {
  const region = el("div");
  const status = formStatus();
  region.append(el("p",t("formQueueHint"),"hint"),status);
  body.append(region);
  const formNames = {map:"map",yearbook:"directory",adventures:"adventures"};
  status.textContent = t("load");
  try {
    const records = await call("adminFormIntake",{key:adminKey});
    status.textContent = "";
    if (!records.length) region.append(el("p",t("noFormResponses"),"hint"));
    for (const record of records) {
      const row = el("details","","admin-row");
      const reviewed = record.status === "reviewed";
      const summary = el("summary",[t(formNames[record.kind]),record.email,t(reviewed ? "reviewed" : "pending")].filter(Boolean).join(" · "));
      const answers = el("dl","","form-answers");
      for (const answer of record.answers) {
        const value = el("dd",answer.value);
        const links = answer.value.split(/\s*\n\s*/).filter(Boolean);
        if (links.length && links.every(link => /^https:\/\/drive\.google\.com\/(?:file\/d\/|open\?id=)[\w-]+/.test(link) && safeLink(link))) {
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
      const control = button(t(reviewed ? "returnToQueue" : "markReviewed"),async () => {
        control.disabled = true;
        try {
          await call("adminFormReview",{key:adminKey,intakeId:record.id,reviewed:!reviewed});
          await adminDashboard("forms");
        } catch {
          control.disabled = false;
          recordStatus.textContent = t("error");
        }
      });
      const recordStatus = formStatus();
      row.append(summary,el("p",record.submittedAt,"hint"),answers,control,recordStatus);
      region.append(row);
    }
  } catch { status.textContent = t("error"); }
}
function issueAccountForm() {
  openDialog(t("issueUser"));
  const form = el("form");
  const id = crypto.randomUUID();
  const accessKey = id+"."+crypto.randomUUID().replaceAll("-","");
  const status = formStatus();
  form.append(field("label",t("accountLabel"),{required:true,maxLength:90}),
    field("email",t("email"),{required:true,type:"email",maxLength:254}),submitButton(t("issueUser")),status);
  body.append(form,button(t("backAccount"),() => adminDashboard()));
  handleForm(form,status,async fields => {
    const result = await call("adminCreate",{key:adminKey,id,accessKey,label:fields.get("label").trim(),email:fields.get("email").trim()});
    showIssuedKey(result.email,result.key);
  });
}
function showIssuedKey(email,key) {
  openDialog(t("keyIssued"));
  const fields = [
    field("issuedEmail",t("email"),{value:email}),field("issuedPassword",t("password"),{value:key.slice(key.indexOf(".")+1)})
  ];
  for (const field of fields) Object.assign($("input",field),{className:"key-value",readOnly:true});
  body.append(el("p",t("shareUserKey"),"hint"),...fields,button(t("backAccount"),() => adminDashboard()));
}
function accountEmailForm(account) {
  openDialog(t("editEmail"));
  const form = el("form");
  const status = formStatus();
  form.append(field("email",t("email"),{required:true,type:"email",maxLength:254,value:account.email}),
    submitButton(t("save")),status);
  body.append(form,button(t("backAccount"),() => adminDashboard()));
  handleForm(form,status,async fields => {
    await call("adminEmail",{id:account.id,key:adminKey,email:fields.get("email").trim()});
    await adminDashboard();
  });
}
function actionRunner(row,controls,status,work) {
  return async () => {
    controls.querySelectorAll("button").forEach(control => { control.disabled = true; });
    status.textContent = t("wait");
    try { await work(); }
    catch { status.textContent = t("error"); }
    finally {
      if (row.isConnected) controls.querySelectorAll("button").forEach(control => { control.disabled = false; });
    }
  };
}
function adminAccountRow(account) {
  const row = el("article","","admin-row");
  const actions = el("div","","admin-actions");
  const status = formStatus();
  const profile = account.profile;
  row.append(el("strong",account.label),el("p",[
    account.email,
    t(account.status === "active" ? "activeAccount" : "suspendedAccount"),
    profile ? profile.name+" · "+t(profile.status) : t("noProfile")
  ].filter(Boolean).join(" · "),"hint"));
  function manage(action,extra = {},check = "") {
    return async () => {
      if (check && !confirm(t(check))) return;
      await actionRunner(row,actions,status,async () => {
        const result = await call(action,{key:adminKey,id:account.id,...extra});
        photoCache.delete(account.id);
        adventurePhotos.clear();
        if (result.key && result.email) showIssuedKey(result.email,result.key);
        else await adminDashboard();
        void refresh();
      })();
    };
  }
  if (profile) {
    actions.append(button(t("reviewProfile"),() => adminProfileReview(profile)),button(t("modify"),() => profileForm(profile,"adminUpdate",adminKey)));
    if (profile.status !== "approved") actions.append(button(t("approve"),manage("adminApprove"),"primary"));
  }
  actions.append(button(t("editEmail"),() => accountEmailForm(account)),
    button(t(account.status === "active" ? "suspend" : "restore"),
    manage("adminAccess",{enabled:account.status !== "active"})),
    button(t("deleteAccount"),manage("adminRemove",{},"deleteAccountConfirm")));
  if (account.email) actions.append(button(t("replaceKey"),manage("adminRotate",{},"replaceKeyConfirm")));
  row.append(actions,status);
  return row;
}
function adminProfileReview(profile) {
  openProfile(profile);
  const image = $(".profile-detail .portrait img",body);
  if (image && profile.hasPhoto && !profile.photo) {
    call("adminPortrait",{id:profile.id,key:adminKey}).then(source => {
      if (image.isConnected) { image.src = source; image.hidden = false; }
    }).catch(() => {});
  }
  body.append(button(t("backAccount"),() => adminDashboard()));
}
function filmForm(film) {
  const form = el("form");
  const status = formStatus();
  form.append(field("url",t("filmUrl"),{type:"url",maxLength:1200,value:film.url}),
    el("p",t("filmUrlHelp"),"hint"),field("caption",t("filmCaption"),{type:"textarea",maxLength:300,value:film.caption}),
    field("published",t("filmPublish"),{type:"checkbox",value:film.published}),submitButton(t("save")),status);
  body.append(form);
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

function showAdventurePhoto(image,story,action = "adventurePhoto",credentials = {}) {
  const fetchPhoto = () => {
    const payload = {...credentials,storyId:story.id};
    if (action !== "adventurePhoto") return call(action,payload);
    const cacheKey = story.id+":"+story.updatedAt;
    if (!adventurePhotos.has(cacheKey)) {
      adventurePhotos.set(cacheKey,new Promise((resolve,reject) => {
        photoQueue.push({action,payload,resolve,reject});
        pumpPhotos();
      }).catch(error => { adventurePhotos.delete(cacheKey); throw error; }));
    }
    return adventurePhotos.get(cacheKey);
  };
  const show = () => {
    fetchPhoto().then(source => { if (image.isConnected) image.src = source; }).catch(() => {});
  };
  if (action !== "adventurePhoto" || !window.IntersectionObserver) { show(); return; }
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); show(); }
  },{rootMargin:"160px"});
  observer.observe(image);
}
function renderSubmissions(stories,admin) {
  if (!stories.length) body.append(el("p",t("noSubmissions"),"hint"));
  for (const story of stories) {
    const row = el("article","","admin-row");
    const controls = el("div","","admin-actions");
    const status = formStatus();
    const credentials = admin ? {id:story.ownerId,key:adminKey} : userSession;
    controls.append(button(t("viewStory"),() => adventureReview(story,admin)),
      button(t("modify"),() => adventureForm(story,admin)));
    function change(decision) {
      return async () => {
        if (decision === "removed" && !confirm(t("removeAdventureConfirm"))) return;
        await actionRunner(row,controls,status,async () => {
          await call(admin ? "adminAdventureReview" : "userAdventureRemove",{...credentials,storyId:story.id,status:decision});
          adventurePhotos.clear();
          if (admin) await adminDashboard("adventures");
          else await userDashboard(t("savedChanges"),"adventures");
          void refresh();
        })();
      };
    }
    if (admin && story.status !== "approved") controls.append(button(t("approve"),change("approved"),"primary"));
    if (admin && story.status !== "rejected") controls.append(button(t("returnStory"),change("rejected")));
    controls.append(button(t("removeAdventure"),change("removed")));
    row.append(el("strong",story.title),el("p",[story.label,story.city,t(story.status)].filter(Boolean).join(" · "),"hint"),controls,status);
    body.append(row);
  }
}
function adventureReview(story,admin) {
  openDialog(story.title);
  const content = el("article","","journal-story");
  const image = el("img");
  image.alt = story.title;
  content.append(image,el("p",story.city+" · "+story.topic,"hint"),el("p",story.caption),
    button(t("backAccount"),() => admin ? adminDashboard("adventures") : userDashboard("","adventures")));
  body.append(content);
  if (story.hasPhoto) showAdventurePhoto(image,story,admin ? "adminAdventurePhoto" : "userAdventurePhoto",
    admin ? {id:story.ownerId,key:adminKey} : userSession);
}
async function adventureJPEG(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 20*1024*1024) throw Error("Invalid image");
  const url = URL.createObjectURL(file);
  try {
    const image = await imageFrom(url);
    const ratio = Math.min(1,900/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas = document.createElement("canvas");
    for (const scale of [1,.75,.55]) {
      canvas.width = Math.max(1,Math.round(image.naturalWidth*ratio*scale));
      canvas.height = Math.max(1,Math.round(image.naturalHeight*ratio*scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const jpeg = canvas.toDataURL("image/jpeg",.78);
      if (jpeg.length <= 240000) return jpeg;
    }
    throw Error("Image too large after compression");
  } finally { URL.revokeObjectURL(url); }
}
function adventureForm(story = {},admin = false) {
  openDialog(t(story.id ? "modify" : "newAdventure"));
  const form = el("form");
  const storyId = story.id || crypto.randomUUID();
  const status = formStatus();
  const image = field("image",t("adventurePhoto"),{type:"file",required:!story.hasPhoto});
  const file = $("input",image);
  file.accept = "image/jpeg,image/png,image/webp";
  form.append(field("title",t("adventureTitleField"),{value:story.title,required:true,maxLength:80}),
    field("city",t("adventureCity"),{value:story.city,required:true,maxLength:70}),
    field("topic",t("adventureTopic"),{value:story.topic,required:true,maxLength:50}),
    field("caption",t("adventureCaption"),{value:story.caption,type:"textarea",required:true,maxLength:500}),image);
  if (!admin) form.append(field("consent",t("adventureConsent"),{type:"checkbox",required:true}));
  form.append(submitButton(t(admin ? "save" : "send")),status);
  body.append(form,button(t("backAccount"),() => admin ? adminDashboard("adventures") : userDashboard("","adventures")));
  handleForm(form,status,async fields => {
    const data = Object.fromEntries(["title","city","topic","caption"].map(key => [key,fields.get(key).trim()]));
    data.consent = fields.has("consent");
    if (file.files[0]) {
      try { data.photo = await adventureJPEG(file.files[0]); }
      catch { status.textContent = t("badPhoto"); return; }
    }
    await call(admin ? "adminAdventureSave" : "userAdventureSave",{
      ...(admin ? {id:story.ownerId,key:adminKey} : userSession),storyId,data
    });
    adventurePhotos.clear();
    if (admin) await adminDashboard("adventures");
    else await userDashboard(t("saved"),"adventures");
    void refresh();
  });
}

/* Demo credentials and records are intentionally local and are never used in live mode. */
function demoRequest(action,request) {
  const storage = "meti-account-demo-v2";
  const state = JSON.parse(localStorage.getItem(storage) || "null") || (() => {
    const previous = JSON.parse(localStorage.getItem("meti-account-demo") || "null");
    const profiles = previous?.profiles || JSON.parse(localStorage.getItem("meti-demo") || "[]");
    const accounts = previous?.accounts || profiles.map(item => ({id:item.id,label:item.name,key:item.key,status:"active"}));
    accounts.push({id:DEMO_USER.id,label:"Demo intern",email:DEMO_USER.email,key:DEMO_USER.id+"."+DEMO_USER.password,status:"active"});
    return {profiles,accounts,adventures:previous?.adventures || [],film:previous?.film || {published:true,url:"",caption:""}};
  })();
  const save = () => { localStorage.setItem(storage,JSON.stringify(state)); return {}; };
  const admin = action.startsWith("admin");
  if (admin && request.key !== DEMO_ADMIN.password) throw Error("Invalid admin password");
  if (action === "adminSignIn") {
    if (request.email !== DEMO_ADMIN.email) throw Error("Invalid admin email");
    return {};
  }
  if (action === "userSignIn") {
    const account = state.accounts.find(item => item.email === request.email && item.status === "active" && item.key === item.id+"."+request.key);
    if (!account) throw Error("Invalid email or password");
    return {id:account.id};
  }
  const active = id => state.accounts.some(account => account.id === id && account.status === "active");
  const withoutKey = ({key,invite,...record}) => record;
  const storyView = ({photo,...story}) => ({...story,hasPhoto:Boolean(photo)});
  if (action === "directory") return {
    profiles:[...samples,...state.profiles.filter(item => item.status === "approved" && active(item.id))
      .map(({pdf,publish,status,...item}) => withoutKey(item))],
    adventures:state.adventures.filter(story => story.status === "approved" && active(story.ownerId)).map(storyView),
    film:state.film.published ? state.film : {published:false}
  };
  if (action === "adminDashboard") return {
    accounts:state.accounts.map(account => {
      const profile = state.profiles.find(item => item.id === account.id);
      return {...withoutKey(account),profile:profile ? withoutKey(profile) : null};
    }),
    adventures:state.adventures.map(item => ({...storyView(item),label:state.accounts.find(account => account.id === item.ownerId)?.label || ""})),
    film:state.film
  };
  if (action === "adminFilmSave") { state.film = request.data; save(); return state.film; }
  if (action === "adminFormIntake") return [];
  if (action === "adminCreate") {
    const email = request.email.toLowerCase();
    if (!request.label || !email || state.accounts.some(item => item.id !== request.id && item.email === email)) throw Error("Account email unavailable");
    if (!state.accounts.some(item => item.id === request.id)) state.accounts.push({id:request.id,label:request.label,email,key:request.accessKey,status:"active"});
    save();
    return {key:request.accessKey,email};
  }
  const id = request.id;
  const account = state.accounts.find(item => item.id === id);
  const profile = state.profiles.find(item => item.id === id);
  const story = state.adventures.find(item => item.id === request.storyId);
  if (action === "adventurePhoto" && story?.status === "approved" && active(story.ownerId)) return story.photo;
  if (!account || (!admin && (!active(id) || account.key !== request.key))) throw Error("Invalid account");
  if (action === "userHome") return {label:account.label,profile:profile ? withoutKey(profile) : null,
    adventures:state.adventures.filter(item => item.ownerId === id).map(storyView)};
  if (action === "adminPortrait") return profile?.photo;
  if (action === "adminRemove") {
    state.accounts = state.accounts.filter(item => item.id !== id);
    state.profiles = state.profiles.filter(item => item.id !== id);
    state.adventures = state.adventures.filter(item => item.ownerId !== id);
    return save();
  }
  if (action === "adminAccess") { account.status = request.enabled ? "active" : "suspended"; return save(); }
  if (action === "adminEmail") {
    const email = request.email.toLowerCase();
    if (!email || state.accounts.some(item => item.id !== id && item.email === email)) throw Error("Account email unavailable");
    account.email = email;
    return save();
  }
  if (action === "adminRotate") {
    account.key = id+"."+crypto.randomUUID().replaceAll("-","");
    save();
    return {key:account.key,email:account.email};
  }
  if (action.includes("Adventure")) {
    if (story && story.ownerId !== id) throw Error("Invalid adventure");
    if (action.endsWith("Photo")) return story?.photo;
    if (action === "userAdventureRemove" || request.status === "removed") {
      if (!story) throw Error("Invalid adventure");
      state.adventures = state.adventures.filter(item => item !== story);
    } else if (action === "adminAdventureReview") {
      if (!story || request.status === "approved" && !active(id)) throw Error("Invalid adventure");
      story.status = request.status;
    } else {
      if (!admin && !request.data.consent) throw Error("Consent required");
      const data = {...request.data,photo:request.data.photo || story?.photo,status:admin ? story.status : "pending"};
      delete data.consent;
      if (story) Object.assign(story,data,{updatedAt:new Date().toISOString()});
      else state.adventures.push({...data,id:request.storyId,ownerId:id,updatedAt:new Date().toISOString()});
    }
    return save();
  }
  if (action === "register") {
    if (!profile) state.profiles.push({...request.data,id,status:"pending"});
    return save();
  }
  if (!profile) throw Error("Profile unavailable");
  if (action === "adminApprove") { profile.status = "approved"; return save(); }
  if (action === "userPlacement") { Object.assign(profile,request.data,{status:"pending"}); return save(); }
  if (action === "update" || action === "adminUpdate") {
    const photo = request.data.photo || profile.photo;
    Object.assign(profile,request.data,{photo,status:admin ? profile.status : "pending"});
    return save();
  }
  throw Error("Unsupported action");
}
