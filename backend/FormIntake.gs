const METI_YEARBOOK_FORM_ID = "1iMoAGXoR1bfGeoaDqk_8Wol0zLEx6XmsDcLvxHFKhY8";
const METI_FORM_LINKS = {
  map:"METI_MAP_FORM_URL", yearbook:"METI_YEARBOOK_FORM_URL", adventures:"METI_ADVENTURES_FORM_URL"
};
const METI_PARTICIPANT_SHEETS_VERSION = "1";
const MAP_PREFECTURES = ("Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa").split(" ");
const MAP_FORM_FIELDS = [
  {title:"Full name",required:true}, {title:"Email address",type:"email",required:true,help:"Use the same address as on your METI yearbook submission. Organizers use it privately to match records."},
  {title:"Name in Japanese (kana)"}, {title:"Country or region",required:true},
  {title:"Public placement portrait link",type:"url",help:"Optional. Add a Google Drive link to a portrait you want displayed on the public Internship Map. Share access with the organizer."},
  {title:"Host company name",required:true}, {title:"Internship position or department",required:true},
  {title:"Official company website",type:"url",required:true}, {title:"Company logo image URL",type:"url",help:"Optional. Use a URL the company has authorized for public use."},
  {title:"Host prefecture",type:"choice",choices:MAP_PREFECTURES,required:true}, {title:"Host city or ward",required:true},
  {title:"Public office address",help:"Use the company office address."},
  {title:"Public Google Maps pin",type:"url",help:"Link to the host office location."},
  {title:"Public office latitude",type:"number",min:24,max:46}, {title:"Public office longitude",type:"number",min:122,max:146},
  {title:"Internship description",type:"paragraph",limit:300,help:"Describe your work in one or two lines. Omit confidential details."},
  {title:"Internship Map publication consent",type:"consent",required:true,help:"I agree to publication of my name, host company, position and public office location after organizer review."}
];
const ADVENTURE_FOLDER_TITLE = "Google Drive folder link";
const ADVENTURE_BYLINE_TITLE = "Name to show on your story";
const ADVENTURE_LEGACY_PHOTO_TITLE = "Google Drive photo links";
const ADVENTURE_FOLDER_PATTERN = /^https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]{10,})\/?(?:\?[^\s#]+)?(?:#[^\s]*)?$/;
const PHOTO_MIME_TYPES = ["image/jpeg","image/png","image/webp"];
const ADVENTURE_FORM_FIELDS = [
  {title:"Full name",required:true}, {title:"Email address",type:"email",required:true,help:"Use the same address as on your METI yearbook submission. Organizers use it privately to match records."},
  {title:ADVENTURE_BYLINE_TITLE,limit:90,help:"Optional. Enter the name you want shown publicly on your Adventures story."},
  {title:"Adventure title",required:true,limit:80}, {title:"City or town",required:true,help:"This is used to group your story on the Adventures page."},
  {title:"Category",type:"choice",required:true,
    choices:["Group outing","Solo visit","Snow or nature","Dance or party","Festival","Temple or cultural site","Restaurant or colleagues","Other"]},
  {title:"Photo caption",type:"paragraph",required:true,limit:500,help:"Tell us what happened in a few sentences. Only identify other people with their permission."},
  {title:ADVENTURE_FOLDER_TITLE,type:"paragraph",pattern:ADVENTURE_FOLDER_PATTERN.source,required:true,
    help:"Put your JPEG, PNG or WebP photos directly in one Google Drive folder. Share the folder with mnitin59@gmail.com as a Viewer and paste the folder link here. Keep downloads enabled for viewers."},
  {title:"Adventure publication consent",type:"consent",required:true,help:"I have permission to share these photos and captions for possible publication after organizer review."}
];
const YEARBOOK_FORM_FIELDS = [
  {title:"Title for your yearbook card",type:"choice",choices:["Mr.","Ms."],help:"Optional. Choose how you want to be addressed on your card."},
  {title:"Full name",aliases:["name","full name","intern name"],required:true},
  {title:"Email address",aliases:["email","email address","e-mail"],type:"email",required:true,help:"Used privately to match your three submissions."},
  {title:"Name in Japanese (kana)",aliases:["name in japanese","japanese name","katakana","kana"],required:true},
  {title:"Country or region",aliases:["country","nationality","country of origin"],required:true},
  {title:"White-background portrait link",aliases:["portrait","photo","passport photo","profile photo"],type:"url",required:true,help:"Use a Drive link for a white-background headshot and share it with the organizer. Upload a portrait only."},
  {title:"Personal quote",aliases:["quote","personal quote","message"],limit:100},
  {title:"LinkedIn URL",aliases:["linkedin","linkedin url"],type:"url"},
  {title:"Instagram URL",aliases:["instagram","instagram url"],type:"url"},
  {title:"Facebook URL",aliases:["facebook","facebook url"],type:"url"},
  {title:"WhatsApp URL",aliases:["whatsapp","whatsapp url"],type:"url"},
  {title:"LINE URL",aliases:["line","line url","line id"],type:"url"},
  {title:"Website yearbook publication consent",type:"consent",required:true,help:"I agree to publication of the portrait, quote, and social links I supplied after organizer review."},
  {title:"PDF yearbook publication consent",type:"consent",help:"I agree to inclusion of my portrait and quote in the organizer's PDF yearbook."}
];
const PUBLIC_CONTACT_FIELDS = [
  {title:"Public WhatsApp link",help:"Optional. Enter a WhatsApp link or an international WhatsApp number with + and the country code. Share only a number or link you want to publish."}
];
const YEARBOOK_PHONE_TITLES = ["Phone number","Phone number with country code","WhatsApp Number","Mobile number","Contact number","Phone"];
const YEARBOOK_EMAIL_TITLES = ["Email ID","Email address","Email","E-mail","Email Id"];
const YEARBOOK_CONTACT_PUBLICATION = "Publish my submitted email and WhatsApp number too";
const SOCIAL_PROFILES = {
  instagram:{titles:["Instagram URL","Instagram link","Instagram ID","Instagram"],domains:["instagram.com"],prefix:"https://www.instagram.com/",handle:/^[a-z\d_.]{1,30}$/i},
  linkedin:{titles:["LinkedIn URL","LinkedIn link","LinkedIn ID","LinkedIn"],domains:["linkedin.com","lnkd.in"],prefix:"https://www.linkedin.com/in/",handle:/^[a-z\d-]{3,100}$/i},
  facebook:{titles:["Facebook URL","Facebook link","Facebook ID","Facebook"],domains:["facebook.com","fb.com","fb.me"],prefix:"https://www.facebook.com/",handle:/^[a-z\d.]{1,50}$/i},
  line:{titles:["LINE URL","LINE link","LINE ID","LINE"],domains:["line.me","lin.ee"],prefix:"https://line.me/R/ti/p/~",handle:/^[a-z\d_.-]{1,30}$/i},
  tiktok:{titles:["TikTok URL","Tik Tok link","TikTok ID","TikTok"],domains:["tiktok.com"],prefix:"https://www.tiktok.com/@",handle:/^[a-z\d_.]{2,24}$/i},
  whatsapp:{titles:["Public WhatsApp link","WhatsApp URL","WhatsApp link","WhatsApp"],domains:["whatsapp.com","wa.me"]}
};

function initializeMETIProduction() {
  const owner = emailInput_(Session.getEffectiveUser().getEmail());
  if (!owner || emailInput_(Session.getActiveUser().getEmail()) !== owner) fail_("Run setup from the script owner account.");
  initializeMETIProduction_();
}

function connectMETIParticipantForms() {
  initializeMETIProduction();
  const yearbook = FormApp.openById(METI_YEARBOOK_FORM_ID);
  const consent = YEARBOOK_FORM_FIELDS.find(field => field.title === "Website yearbook publication consent");
  if (!yearbook.getItems().some(item => ["websiteyearbookpublicationconsent","yearbookpublicationconsent"].includes(fieldKey_(item.getTitle())))) {
    addMETIFormItem_(yearbook,{...consent,required:false});
  }
  setupMETIForms_();
}

function configureMETIPublicContacts() {
  const owner = emailInput_(Session.getEffectiveUser().getEmail());
  if (!owner || emailInput_(Session.getActiveUser().getEmail()) !== owner) fail_("Run setup from the script owner account.");
  const form = FormApp.openById(METI_YEARBOOK_FORM_ID);
  const quote = form.getItems().find(item => ["personalquote","quote"].includes(fieldKey_(item.getTitle())));
  if (quote?.getType() === FormApp.ItemType.TEXT) quote.asTextItem().setRequired(false);
  if (quote?.getType() === FormApp.ItemType.PARAGRAPH_TEXT) quote.asParagraphTextItem().setRequired(false);
  const consent = form.getItems(FormApp.ItemType.CHECKBOX)
    .find(item => ["websiteyearbookpublicationconsent","yearbookpublicationconsent"].includes(fieldKey_(item.getTitle())))?.asCheckboxItem();
  if (consent) {
    const choices = consent.getChoices().map(choice => choice.getValue());
    if (!choices.includes(YEARBOOK_CONTACT_PUBLICATION)) consent.setChoiceValues([...choices,YEARBOOK_CONTACT_PUBLICATION]);
    consent.setHelpText("Select I agree to publish your portrait, quote and social links after approval. Select the contact option as well to include the email and international WhatsApp number you already entered on your public card and QR code.");
  }
  const titles = new Set(form.getItems().map(item => fieldKey_(item.getTitle())));
  const identityFields = YEARBOOK_FORM_FIELDS.filter(field => ["Title for your yearbook card","Name in Japanese (kana)"].includes(field.title));
  for (const field of [...identityFields,...PUBLIC_CONTACT_FIELDS]) {
    if (![field.title,...(field.aliases || [])].some(title => titles.has(fieldKey_(title)))) {
      addMETIFormItem_(form,{...field,required:false});
    }
  }
  const socialTitles = new Set(Object.entries(SOCIAL_PROFILES).filter(([key]) => key !== "whatsapp")
    .flatMap(([,platform]) => platform.titles.map(fieldKey_)));
  for (const item of form.getItems(FormApp.ItemType.TEXT)) {
    const key = fieldKey_(item.getTitle());
    const field = item.asTextItem();
    if (YEARBOOK_PHONE_TITLES.some(title => fieldKey_(title) === key)) {
      field.setHelpText("Enter your WhatsApp number with + and the country code. You can include it on your public card using the existing publication question.");
      continue;
    }
    if (key === "publicbusinesscardemail" || key === "publicbusinesscardphone") {
      field.setHelpText("Optional alternate contact detail. Leave blank if you are sharing the contact details above.");
      continue;
    }
    if (!socialTitles.has(key) && key !== "publicwhatsapplink") continue;
    field.clearValidation().setHelpText(key === "publicwhatsapplink" ? PUBLIC_CONTACT_FIELDS[0].help :
      "Optional. Enter your public profile link or username. Share only the account you want displayed on the public yearbook.");
  }
}

function updateMETIParticipantForms() {
  configureMETIPublicContacts();
  setupMETIForms_();
  connectMETIParticipantSheets_();
  updateMETIAdventuresForm_();
}

function updateMETIAdventuresForm_() {
  const db = tabs_();
  const headers = HEADERS.Form_Intake;
  db.sheet.getSheetByName("Form_Intake").getRange(1,headers.length).setValue(headers[headers.length-1]);
  const form = FormApp.openById(db.props.getProperty("METI_ADVENTURES_FORM_ID"));
  const fields = new Map(ADVENTURE_FORM_FIELDS.map(field => [field.title,field]));
  const items = form.getItems();
  if (!items.some(item => item.getTitle() === ADVENTURE_BYLINE_TITLE)) {
    addMETIFormItem_(form,fields.get(ADVENTURE_BYLINE_TITLE));
  }
  for (const item of items) {
    if (item.getTitle() === ADVENTURE_LEGACY_PHOTO_TITLE) item.setTitle(ADVENTURE_FOLDER_TITLE);
    const field = fields.get(item.getTitle());
    if (field?.help) item.setHelpText(field.help);
    if (field?.pattern) setMETIPattern_(item.asParagraphTextItem(),field.pattern);
  }
  const retired = new Set(["Prefecture","Public location or landmark","Date of visit","Photo credit"]);
  const obsolete = items.filter(item => retired.has(item.getTitle()));
  if (!obsolete.length) return {removed:0};
  const accepting = form.isAcceptingResponses();
  if (accepting) form.setAcceptingResponses(false);
  try {
    if (form.getResponses().length) fail_("The Adventures form contains responses. Its four old questions were preserved.");
    obsolete.reverse().forEach(item => form.deleteItem(item));
    return {removed:obsolete.length};
  } finally {
    if (accepting) form.setAcceptingResponses(true);
  }
}

function connectMETIParticipantSheets_() {
  const db = tabs_();
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (db.props.getProperty("METI_PARTICIPANT_SHEETS_VERSION") === METI_PARTICIPANT_SHEETS_VERSION) return;
    const forms = ["METI_MAP_FORM_ID","METI_ADVENTURES_FORM_ID"].map(key => {
      const id = db.props.getProperty(key);
      if (!id) fail_("The Map and Adventures forms must be configured first.");
      return FormApp.openById(id);
    });
    const destinations = forms.map(form => {
      try {
        return form.getDestinationId();
      } catch (error) {
        if (!/no (?:response )?destination|does not have an? (?:response )?destination|応答先がありません/i.test(String(error.message))) throw error;
        return "";
      }
    });
    forms.forEach((form,index) => {
      if (!destinations[index]) form.setDestination(FormApp.DestinationType.SPREADSHEET,db.id);
    });
    const portrait = MAP_FORM_FIELDS.find(field => field.title === "Public placement portrait link");
    if (!forms[0].getItems().some(item => item.getTitle() === portrait.title)) addMETIFormItem_(forms[0],portrait);
  } finally {
    lock.releaseLock();
  }
  syncMETIFormResponses_(true);
  db.props.setProperty("METI_PARTICIPANT_SHEETS_VERSION",METI_PARTICIPANT_SHEETS_VERSION);
}

function initializeMETIProduction_() {
  const props = PropertiesService.getScriptProperties();
  const yearbook = FormApp.openById(METI_YEARBOOK_FORM_ID);
  const sheetId = yearbook.getDestinationId();
  if (!sheetId) fail_("Link the yearbook form to Google Sheets before initializing.");
  const sheet = SpreadsheetApp.openById(sheetId);
  const responses = sheet.getSheets().find(tab => tab.getFormUrl()?.includes("/"+METI_YEARBOOK_FORM_ID+"/")) ||
    sheet.getSheets().find(tab => tab.getSheetId() === 71227237);
  if (!responses) fail_("Could not locate the linked yearbook response tab.");
  if (props.getProperty("SHEET_ID") && props.getProperty("SHEET_ID") !== sheetId) fail_("This script is already associated with another spreadsheet.");
  props.setProperties({SHEET_ID:sheetId,METI_YEARBOOK_RESPONSE_TAB:String(responses.getSheetId())});
  if (!props.getProperty("METI_WEBSITE_ORIGIN")) {
    props.setProperty("METI_WEBSITE_ORIGIN","https://meti-connect-2026.vercel.app");
  }
  if (!props.getProperty("ADMIN_EMAIL")) {
    const email = emailInput_(Session.getEffectiveUser().getEmail());
    if (!email) fail_("Set ADMIN_EMAIL in Script Properties before initializing.");
    props.setProperty("ADMIN_EMAIL",email);
  }
  setup_();
  if (yearbook.getPublishedUrl() && (!yearbook.supportsAdvancedResponderPermissions() || yearbook.isPublished())) {
    props.setProperty(METI_FORM_LINKS.yearbook,yearbook.getPublishedUrl());
  }
  if (!ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === "syncMETIYearbookSheet_")) {
    ScriptApp.newTrigger("syncMETIYearbookSheet_").forSpreadsheet(sheet).onFormSubmit().create();
  }
  syncMETIYearbookSheet_();
  props.setProperty("METI_SYNC_READY_ORIGIN",props.getProperty("METI_WEBSITE_ORIGIN"));
}

function syncMETIYearbookSheet_(event) {
  const db = tabs_();
  const tabId = Number(db.props.getProperty("METI_YEARBOOK_RESPONSE_TAB"));
  const tab = db.sheet.getSheets().find(sheet => sheet.getSheetId() === tabId);
  if (!tab || (event?.range && event.range.getSheet().getSheetId() !== tabId)) return;
  const columns = tab.getLastColumn();
  const [headers] = tab.getRange(1,1,1,columns).getDisplayValues();
  const start = event?.range?.getRow() || 2;
  const count = event?.range?.getNumRows() || tab.getLastRow()-1;
  if (count < 1) return;
  const emailColumn = headers.findIndex(title => YEARBOOK_EMAIL_TITLES.map(fieldKey_).includes(fieldKey_(title)));
  const portraitColumn = headers.findIndex(title => fieldKey_(title) === "passportphoto");
  const values = tab.getRange(start,1,count,columns).getValues();
  const portraits = portraitColumn < 0 ? [] : tab.getRange(start,portraitColumn+1,count,1).getRichTextValues();
  const records = values.flatMap((values,index) => {
    if (!(values[0] instanceof Date) || !Number.isFinite(values[0].getTime())) return [];
    const submittedAt = values[0].toISOString();
    const email = String(values[emailColumn] ?? "").trim();
    const links = portraits[index]?.[0]?.getRuns().map(run => run.getLinkUrl()).filter(Boolean) || [];
    const fields = headers.slice(1).flatMap((title,offset) => {
      const column = offset+1;
      const value = column === portraitColumn && links.length ? links.join("\n") : String(values[column] ?? "");
      return title && title.trim() !== "Comment for the developer" ? [{title:title.trim(),value:value.slice(0,2000)}] : [];
    });
    return [{id:digest_(METI_YEARBOOK_FORM_ID+":"+submittedAt+":"+email.toLowerCase()),kind:"yearbook",submittedAt,
      email,answers:JSON.stringify(fields),status:"pending"}];
  });
  upsertMETIIntake_(db,records);
}

function setupMETIForms_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const db = tabs_();
    const yearbook = FormApp.openById(METI_YEARBOOK_FORM_ID);
    const map = ensureMETIForm_(db.props,"METI_MAP_FORM_ID","METI Connect 2026 | Internship Map",
      "Tell us about your internship placement in Japan. The organizer reviews submissions before adding placements to the website.",MAP_FORM_FIELDS);
    const adventures = ensureMETIForm_(db.props,"METI_ADVENTURES_FORM_ID","METI Connect 2026 | Adventures",
      "Share a weekend or internship memory for the yearbook. The organizer reviews submissions before publication.",ADVENTURE_FORM_FIELDS);
    const forms = {map,yearbook,adventures};
    const triggers = ScriptApp.getProjectTriggers().filter(trigger => trigger.getHandlerFunction() === "captureMETIFormSubmission_");
    for (const [kind,form] of Object.entries(forms)) {
      if (!(kind === "yearbook" && db.props.getProperty("METI_YEARBOOK_RESPONSE_TAB")) &&
          !triggers.some(trigger => trigger.getTriggerSourceId() === form.getId())) {
        ScriptApp.newTrigger("captureMETIFormSubmission_").forForm(form).onFormSubmit().create();
      }
      const installed = "METI_"+kind.toUpperCase()+"_FORM_INITIALIZED";
      if (kind !== "yearbook" && !db.props.getProperty(installed)) {
        if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);
        db.props.setProperty(installed,"yes");
      }
      const url = form.getPublishedUrl();
      if (url && (!form.supportsAdvancedResponderPermissions() || form.isPublished())) {
        db.props.setProperty(METI_FORM_LINKS[kind],url);
      } else {
        db.props.deleteProperty(METI_FORM_LINKS[kind]);
      }
      console.log(kind+" editor: "+form.getEditUrl());
      console.log(kind+" respondent: "+(db.props.getProperty(METI_FORM_LINKS[kind]) || "Awaiting publication"));
    }
  } finally {
    lock.releaseLock();
  }
}

function reviewExistingMETIYearbookForm_() {
  const form = FormApp.openById(METI_YEARBOOK_FORM_ID);
  console.log(form.getTitle()+": "+form.getItems().map(item => String(item.getType())+" / "+item.getTitle()).join(" | "));
}

// Run only after reviewing the existing form. This adds missing questions without editing any existing ones.
function addMissingMETIYearbookQuestions_() {
  const form = FormApp.openById(METI_YEARBOOK_FORM_ID);
  const titleKey = value => value.toLowerCase().trim().replace(/[^\p{L}\p{N} ]/gu,"").replace(/\s+/g," ");
  const titles = new Set(form.getItems().map(item => titleKey(item.getTitle())));
  for (const field of YEARBOOK_FORM_FIELDS) {
    if (field.type === "email" && form.collectsEmail()) continue;
    if ([field.title,...(field.aliases || [])].some(title => titles.has(titleKey(title)))) continue;
    addMETIFormItem_(form,field);
  }
}

function ensureMETIForm_(props,property,title,description,fields) {
  const saved = props.getProperty(property);
  const form = saved ? FormApp.openById(saved) : FormApp.create(title,false);
  if (!saved) {
    props.setProperty(property,form.getId());
    form.setDescription(description).setConfirmationMessage("Thanks. The yearbook organizers will review your submission.");
  }
  const titles = new Set(form.getItems().map(item => item.getTitle()));
  if (titles.has(ADVENTURE_LEGACY_PHOTO_TITLE)) titles.add(ADVENTURE_FOLDER_TITLE);
  for (const field of fields) if (!titles.has(field.title)) addMETIFormItem_(form,field);
  return form;
}

function addMETIFormItem_(form,field) {
  let item;
  if (field.type === "choice") item = form.addListItem().setChoiceValues(field.choices);
  else if (field.type === "consent") item = form.addCheckboxItem().setChoiceValues(["I agree"]);
  else if (field.type === "date") item = form.addDateItem().setIncludesYear(true);
  else if (field.type === "paragraph") {
    item = form.addParagraphTextItem();
    if (field.limit) item.setValidation(FormApp.createParagraphTextValidation().requireTextLengthLessThanOrEqualTo(field.limit).build());
    if (field.pattern) setMETIPattern_(item,field.pattern);
  } else {
    item = form.addTextItem();
    if (field.type === "email") item.setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
    if (field.type === "url") item.setValidation(FormApp.createTextValidation().requireTextIsUrl().build());
    if (field.type === "number") item.setValidation(FormApp.createTextValidation().requireNumberBetween(field.min,field.max).build());
    if (field.limit) item.setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(field.limit).build());
  }
  item.setTitle(field.title).setRequired(Boolean(field.required));
  if (field.help) item.setHelpText(field.help);
}

function setMETIPattern_(item,pattern) {
  item.setValidation(FormApp.createParagraphTextValidation().requireTextMatchesPattern(pattern)
    .setHelpText("Paste one Google Drive folder link.").build());
}

function captureMETIFormSubmission_(event) {
  if (!event?.source || !event.response) return;
  const db = tabs_();
  writeFormResponses_(db,event.source.getId(),[event.response]);
}

function syncMETIFormResponses_(skipYearbook = false) {
  const db = tabs_();
  const nativeYearbook = db.props.getProperty("METI_YEARBOOK_RESPONSE_TAB");
  if (nativeYearbook && !skipYearbook) syncMETIYearbookSheet_();
  const ids = [nativeYearbook || skipYearbook ? "" : METI_YEARBOOK_FORM_ID,
    db.props.getProperty("METI_MAP_FORM_ID"),db.props.getProperty("METI_ADVENTURES_FORM_ID")].filter(Boolean);
  for (const id of ids) {
    const responses = FormApp.openById(id).getResponses();
    for (let start=0;start<responses.length;start+=40) writeFormResponses_(db,id,responses.slice(start,start+40));
  }
}

function writeFormResponses_(db,id,responses) {
  const kind = id === METI_YEARBOOK_FORM_ID ? "yearbook" : id === db.props.getProperty("METI_MAP_FORM_ID") ? "map" :
    id === db.props.getProperty("METI_ADVENTURES_FORM_ID") ? "adventures" : "";
  if (!kind) return;
  upsertMETIIntake_(db,responses.filter(response => response.getId()).map(response => serializeFormResponse_(kind,id,response)));
}

function upsertMETIIntake_(db,prepared) {
  if (!prepared.length) return;
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const existing = new Map(read_(db,"Form_Intake").map(row => [row.id,row]));
    for (const data of prepared) {
      const previous = existing.get(data.id);
      if (previous && previous.answers === data.answers && previous.email === data.email) continue;
      if (data.kind === "adventures") {
        const folder = adventureFolder_(answerLookup_(data)(ADVENTURE_FOLDER_TITLE));
        if (folder) data.adventurePhotos = JSON.stringify(adventureFolderFiles_(folder));
      }
      writeRow_(db,"Form_Intake",data,previous?.sheetRow);
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function serializeFormResponse_(kind,id,response) {
  const fields = response.getItemResponses().map(itemResponse => {
    const item = itemResponse.getItem();
    const answer = itemResponse.getResponse();
    if (item.getType() === FormApp.ItemType.FILE_UPLOAD) {
      return {title:item.getTitle(),value:(Array.isArray(answer) ? answer : [answer]).filter(value => /^[\w-]+$/.test(value))
        .map(value => "https://drive.google.com/open?id="+value).join("\n")};
    }
    const value = answer instanceof Date ? Utilities.formatDate(answer,Session.getScriptTimeZone(),"yyyy-MM-dd") :
      Array.isArray(answer) ? answer.join("\n") : String(answer ?? "");
    const title = item.getTitle();
    return {title:title === ADVENTURE_FOLDER_TITLE && driveFiles_(value).length ? ADVENTURE_LEGACY_PHOTO_TITLE : title,value:value.slice(0,2000)};
  }).filter(field => field.title !== ADVENTURE_BYLINE_TITLE || field.value.trim());
  const email = response.getRespondentEmail() || fields.find(field => /^e[ -]?mail(?: address)?$/i.test(field.title))?.value || "";
  const encoded = [];
  let length = 2;
  for (const field of fields) {
    const item = JSON.stringify(field);
    if (length+item.length+1 > 45000) {
      encoded.push(JSON.stringify({title:"Additional answers",value:"Review the complete response in Google Forms."}));
      break;
    }
    encoded.push(item);
    length += item.length+1;
  }
  return {id:digest_(id+":"+response.getId()),kind,submittedAt:response.getTimestamp().toISOString(),
    email,answers:"["+encoded.join(",")+"]",status:"pending"};
}

function intakeFormLinks_(props) {
  return Object.fromEntries(Object.entries(METI_FORM_LINKS).map(([key,property]) => [key,props.getProperty(property) || ""]));
}

function reviewIntake_(db,action,request) {
  const rows = read_(db,"Form_Intake");
  if (action === "adminFormIntake") {
    const counts = Object.fromEntries(["yearbook","map","adventures"].map(kind =>
      [kind,{total:0,pending:0,reviewed:0,approved:0}]));
    for (const row of rows) {
      if (!Object.hasOwn(counts,row.kind)) continue;
      const group = counts[row.kind];
      group.total++;
      if (["pending","reviewed","approved"].includes(row.status)) group[row.status]++;
    }
    const visible = rows.filter(row => Object.hasOwn(counts,row.kind));
    return {
      counts,
      sheetUrl:"https://docs.google.com/spreadsheets/d/"+db.id+"/edit#gid="+db.sheet.getSheetByName("Form_Intake").getSheetId(),
      rows:visible.slice(-100).reverse().map(row => ({
        id:row.id,kind:row.kind,submittedAt:String(row.submittedAt),email:row.email,
        answers:responseAnswers_(row),status:row.status,notes:normalizeFormRow_(row).notes
      }))
    };
  }
  const row = rows.find(item => item.id === request.intakeId);
  if (!row) fail_("Form response unavailable.");
  const status = request.status;
  if (!["approved","pending","reviewed"].includes(status)) fail_("Invalid review status.");
  const update = {...row,status};
  if (status === "approved") {
    const {notes,folder,files} = normalizeFormRow_(row);
    if (notes.length) fail_(notes[0]);
    if (folder && !files.length) {
      const photos = adventureFolderFiles_(folder);
      if (!photos.length) fail_("Add at least one JPEG, PNG or WebP photo directly to the folder and share it with mnitin59@gmail.com as a Viewer.");
      update.adventurePhotos = JSON.stringify(photos);
    }
  }
  commit_(db,action,row.id,new Date().toISOString(),[["Form_Intake",update,row.sheetRow]]);
  return {};
}

function responseAnswers_(row) {
  try {
    const answers = JSON.parse(row.answers);
    return Array.isArray(answers) ? answers.filter(field => field && typeof field.title === "string" && typeof field.value === "string") : [];
  } catch { return []; }
}
function fieldKey_(value) {
  return textInput_(value).normalize("NFKD").toLowerCase().replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}]+/gu,"");
}
function answerLookup_(row) {
  const values = new Map(responseAnswers_(row).map(({title,value}) => [fieldKey_(title),value.trim()]));
  return (...names) => names.map(name => values.get(fieldKey_(name))).find(Boolean) || "";
}
function consentGranted_(value) {
  return ["iagree","yes","agree","同意する","同意します"].includes(fieldKey_(value));
}
function publicationLink_(value) {
  return value.length <= 400 && /^https:\/\/[a-z\d][a-z\d.-]+(?::\d+)?(?:[/?#][^\s\\]*)?$/i.test(value) ? value : "";
}
const CALLING_CODES = Object.fromEntries(("AE971 AF93 AM374 AO244 AR54 AT43 AU61 AZ994 BD880 BE32 BH973 BN673 BR55 BT975 BY375 CA1 "+
  "CH41 CI225 CL56 CM237 CN86 CO57 CZ420 DE49 DK45 DZ213 EG20 ES34 ET251 FI358 FJ679 FR33 GB44 GE995 GH233 GR30 HK852 HU36 "+
  "ID62 IE353 IL972 IN91 IQ964 IR98 IT39 JO962 JP81 KE254 KG996 KH855 KR82 KW965 KZ7 LA856 LB961 LK94 LY218 MA212 MG261 MM95 "+
  "MN976 MO853 MU230 MV960 MX52 MY60 MZ258 NG234 NL31 NO47 NP977 NZ64 OM968 PE51 PG675 PH63 PK92 PL48 PT351 QA974 RO40 RU7 "+
  "RW250 SA966 SD249 SE46 SG65 SN221 SY963 TH66 TJ992 TL670 TM993 TN216 TR90 TW886 TZ255 UA380 UG256 US1 UZ998 VN84 YE967 "+
  "ZA27 ZM260 ZW263").split(" ").map(entry => [entry.slice(0,2),entry.slice(2)]));
// Numbers typed without "+" are completed with the intern's country calling code (0178706392 in Malaysia -> +60178706392).
function publicPhone_(value,country) {
  let phone = String(value ?? "").replace(/[\s().-]/g,"").replace(/^00(?=[1-9])/,"+");
  const code = CALLING_CODES[country];
  if (/^\d+$/.test(phone) && code) {
    phone = !phone.startsWith("0") && phone.startsWith(code) && phone.length > 10 ? "+"+phone : "+"+code+phone.replace(/^0+/,"");
  }
  return /^\+[1-9]\d{6,14}$/.test(phone) ? phone : "";
}
function socialProfile_(platform,value) {
  const {domains,prefix,handle:validHandle} = SOCIAL_PROFILES[platform];
  const address = value.replace(/^https?:\/\//i,"");
  const host = /^([a-z\d.-]+)(?=[/?#]|$)/i.exec(address)?.[1]?.toLowerCase();
  if (host && domains.some(domain => host === domain || host.endsWith("."+domain))) {
    return publicationLink_("https://"+address);
  }
  if (platform === "whatsapp") {
    const phone = publicPhone_(value);
    return phone ? "https://wa.me/"+phone.slice(1) : "";
  }
  const handle = value.replace(/^@/,"");
  if (!validHandle.test(handle)) return "";
  if (platform === "facebook" && /^\d+$/.test(handle)) return "https://www.facebook.com/profile.php?id="+handle;
  return prefix+encodeURIComponent(handle);
}
function driveFiles_(value) {
  const ids = value.split(/[\s,]+/).map(url =>
    /^https:\/\/drive\.google\.com\/(?:file\/d\/([\w-]{10,})(?:[/?#]|$)|open\?id=([\w-]{10,})(?:[&#]|$))/i.exec(url))
    .filter(Boolean).map(match => match[1] || match[2]);
  return [...new Set(ids)].slice(0,5);
}
function adventureFolder_(value) {
  const match = ADVENTURE_FOLDER_PATTERN.exec(value);
  if (!match) return null;
  return {id:match[1],resourceKey:/[?&]resourcekey=([\w-]+)(?:[&#]|$)/i.exec(value)?.[1]};
}
function adventureFolderFiles_({id,resourceKey}) {
  try {
    const folder = resourceKey ? DriveApp.getFolderByIdAndResourceKey(id,resourceKey) : DriveApp.getFolderById(id);
    if (folder.isTrashed()) return [];
    const files = folder.getFiles();
    const photos = [];
    while (files.hasNext()) {
      const file = files.next();
      if (!file.isTrashed() && PHOTO_MIME_TYPES.includes(file.getMimeType())) {
        photos.push(file.getId());
      }
    }
    return photos.sort();
  } catch { return []; }
}
function savedAdventurePhotos_(value) {
  try {
    const photos = JSON.parse(value);
    return Array.isArray(photos) ? photos.filter(id => typeof id === "string" && /^[\w-]{10,}$/.test(id)) : [];
  } catch { return []; }
}
function normalizeFormRow_(row) {
  const answer = answerLookup_(row);
  const email = emailInput_(row.email);
  const notes = [];
  const kind = row.kind;
  let data, files = [], placementIdentity, folder;
  if (kind === "yearbook") {
    const firstName = answer("First Name","Given name").slice(0,60);
    const lastName = answer("Last Name","Surname","Family name").slice(0,60);
    const fullName = [firstName,lastName].filter(Boolean).join(" ") ||
      answer("Full name","Name","Intern name","Name as shown in the yearbook");
    const suppliedTitle = /^(mr|ms|mrs|miss|dr)\.?\s+(?=\S)/i.exec(fullName)?.[0] || "";
    const title = fieldKey_(answer("Prefix","Title for your yearbook card","Honorific","Title") || suppliedTitle);
    const honorific = {mr:"Mr.",ms:"Ms.",mrs:"Mrs.",miss:"Miss",dr:"Dr."}[title] || "";
    const name = fullName.slice(suppliedTitle.length);
    const countryAnswer = fieldKey_(answer("Country or region","Country","Nationality","Country of origin"));
    const aliases = {vietnam:"VN",vietname:"VN",thailand:"TH",southkorea:"KR",republicofkorea:"KR",korea:"KR",laos:"LA",laopdr:"LA",
      taiwan:"TW",unitedstatesofamerica:"US",usa:"US",uk:"GB",kyrgyzrepublic:"KG",kyrgyz:"KG",turkey:"TR",czechrepublic:"CZ",myanmar:"MM",
      burma:"MM",easttimor:"TL",hongkong:"HK",macau:"MO",russianfederation:"RU",ivorycoast:"CI",bruneidarussalam:"BN",uae:"AE",
      palestine:"PS",swaziland:"SZ",holland:"NL"};
    const country = COUNTRY_NAMES.find(([code,en,ja]) => [code,en,ja].some(item => fieldKey_(item) === countryAnswer))?.[0] || aliases[countryAnswer] || "";
    const quote = answer("Personal quote","Quote","Message");
    const publicationChoices = answer("Website yearbook publication consent","Yearbook publication consent").split(/[,\n]/).map(fieldKey_);
    const shareSubmittedContact = publicationChoices.includes(fieldKey_(YEARBOOK_CONTACT_PUBLICATION));
    const submittedPhone = shareSubmittedContact ? publicPhone_(answer(...YEARBOOK_PHONE_TITLES)) : "";
    const publicPhone = submittedPhone || publicPhone_(answer("Public business-card phone"),country);
    const socials = Object.fromEntries(Object.entries(SOCIAL_PROFILES).map(([platform,definition]) =>
      [platform,socialProfile_(platform,answer(...definition.titles))]));
    if (!socials.whatsapp && publicPhone && publicPhone === publicPhone_(answer("WhatsApp Number"),country)) {
      socials.whatsapp = "https://wa.me/"+publicPhone.slice(1);
    }
    files = driveFiles_(answer("White-background portrait link","Passport photo","Profile photo","Portrait","Photo","Portrait upload"));
    if (!email) notes.push("Use the same email address as the internship placement form.");
    if (!name || !country) notes.push("Enter a name and a recognized country or region.");
    if (Array.from(quote).length > 100) notes.push("Keep the optional personal quote to 100 characters or fewer.");
    if (!files.length) notes.push("A Drive portrait link or native portrait upload is required.");
    if (!publicationChoices.some(consentGranted_)) notes.push("Website yearbook publication consent is required.");
    data = {
      name:name.slice(0,90),firstName:firstName || name.slice(0,60),lastName,honorific,country,quote,japaneseName:answer("Name in Japanese (kana)","Japanese name","Name in Japanese","Katakana","Kana").slice(0,100),
      company:"",role:"",companyLogo:"",companyWebsite:"",city:"",prefecture:"",latitude:"",longitude:"",
      publicEmail:(shareSubmittedContact ? emailInput_(answer(...YEARBOOK_EMAIL_TITLES)) || email : "") ||
        emailInput_(answer("Public business-card email")),
      publicPhone,...socials
    };
  } else if (kind === "map") {
    const company = answer("Host company name","Company name","Host company");
    const role = answer("Internship position or department","Internship position","Position","Internship role");
    const prefectureCode = MAP_PREFECTURES.findIndex(prefecture => fieldKey_(prefecture) === fieldKey_(answer("Host prefecture","Prefecture"))) + 1;
    const city = answer("Host city or ward","City or ward","City");
    const latitude = answer("Public office latitude","Latitude");
    const longitude = answer("Public office longitude","Longitude");
    const coordinatePattern = /^\d{2,3}(?:\.\d+)?$/;
    const validCoords = coordinatePattern.test(latitude) && coordinatePattern.test(longitude) &&
      Number(latitude) >= 24 && Number(latitude) <= 46 && Number(longitude) >= 122 && Number(longitude) <= 146;
    if (!email || !company || !role || !prefectureCode || !city) notes.push("Email, company, position, prefecture and city are required.");
    if (!consentGranted_(answer("Internship Map publication consent","Map publication consent"))) notes.push("Map publication consent is required.");
    placementIdentity = {name:answer("Full name","Name","Intern name").slice(0,90),
      japaneseName:answer("Name in Japanese (kana)","Japanese name").slice(0,100)};
    files = driveFiles_(answer("Public placement portrait link"));
    data = {
      company:company.slice(0,120),role:role.slice(0,100),prefecture:String(prefectureCode).padStart(2,"0"),city:city.slice(0,90),
      companyLogo:publicationLink_(answer("Company logo image URL","Company logo URL")),
      companyWebsite:publicationLink_(answer("Official company website","Company website")),
      latitude:validCoords ? latitude : "",longitude:validCoords ? longitude : ""
    };
  } else if (kind === "adventures") {
    const title = answer("Adventure title","Title");
    const city = answer("City or town","City");
    const topic = answer("Category","Topic");
    const caption = answer("Photo caption","Caption","Description");
    const prefecture = MAP_PREFECTURES.find(name => fieldKey_(name) === fieldKey_(answer("Prefecture"))) || "";
    const date = answer("Date of visit","Visit date");
    const folderLink = answer(ADVENTURE_FOLDER_TITLE);
    const organizerByline = email === "mnitin59@gmail.com" &&
      (PropertiesService.getScriptProperties().getProperty("METI_ADVENTURE_ORGANIZER_BYLINE") || "").split(",").includes(row.id);
    const byline = answer(ADVENTURE_BYLINE_TITLE) || (organizerByline ? answer("Full name") : "");
    folder = adventureFolder_(folderLink);
    files = folder ? savedAdventurePhotos_(row.adventurePhotos) :
      driveFiles_(answer("Photos","Adventure photos","Photo upload")+"\n"+answer(ADVENTURE_LEGACY_PHOTO_TITLE,"Photo links","Drive link"));
    if (!title || !city || !topic || !caption) notes.push("Title, city, category and caption are required.");
    if (!folder && !files.length) notes.push("Enter a Google Drive folder link.");
    if (!consentGranted_(answer("Adventure publication consent"))) notes.push("Adventure publication consent is required.");
    data = {title:title.slice(0,80),city:city.slice(0,70),topic:topic.slice(0,60),caption:caption.slice(0,500),byline:byline.slice(0,90),prefecture,
      visitDate:/^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
      credit:answer("Photo credit","Photographer").slice(0,90),location:answer("Public location or landmark","Location").slice(0,120)};
  } else {
    notes.push("Unknown form type.");
  }
  return {id:row.id,kind,email,data,files,notes,placementIdentity,folder};
}
function publishedFormContent_(db) {
  const items = read_(db,"Form_Intake")
    .filter(row => row.status === "approved" && /^[a-f\d]{64}$/.test(row.id))
    .sort((left,right) => String(left.submittedAt).localeCompare(String(right.submittedAt)))
    .map(normalizeFormRow_).filter(item => !item.notes.length);
  const mapEntries = new Map(items.filter(item => item.kind === "map").map(item => [item.email,item]));
  const yearbooks = new Map(items.filter(item => item.kind === "yearbook").map(item => [item.email,item]));
  const files = new Map();
  const profiles = [...yearbooks.values()].map(item => {
    files.set(item.id,item.files.slice(0,1));
    return {id:item.id,...item.data,...mapEntries.get(item.email)?.data,hasPhoto:true,photoVersion:digest_(item.files[0])};
  });
  const placements = [...mapEntries.values()].flatMap(item => {
    const member = yearbooks.get(item.email);
    const name = item.placementIdentity.name || member?.data.name;
    if (!name) return [];
    const photo = item.files[0] || member?.files[0];
    if (photo) files.set(item.id,[photo]);
    return [{id:item.id,...item.data,name,japaneseName:item.placementIdentity.japaneseName || member?.data.japaneseName || "",
      hasPhoto:Boolean(photo),photoVersion:photo ? digest_(photo) : ""}];
  });
  const adventures = items.filter(item => item.kind === "adventures" && item.files.length).map(item => {
    files.set(item.id,item.files);
    return {id:item.id,...item.data,hasPhoto:true,photoCount:item.files.length,updatedAt:digest_(item.files.join(","))};
  }).reverse();
  return {profiles,placements,adventures,files};
}
function publishedFormPhoto_(content,request) {
  const index = request.index ?? 0;
  const id = Number.isInteger(index) && index >= 0 ? content.files.get(request.id)?.[index] : "";
  if (!id) fail_("Photo unavailable.");
  try {
    const file = DriveApp.getFileById(id);
    const fileType = file.getMimeType();
    if (file.isTrashed() || !PHOTO_MIME_TYPES.includes(fileType)) fail_("Photo unavailable.");
    try {
      const thumbnail = file.getThumbnail();
      if (thumbnail && PHOTO_MIME_TYPES.includes(thumbnail.getContentType())) {
        const bytes = thumbnail.getBytes();
        if (bytes.length && bytes.length <= 524288) {
          return "data:"+thumbnail.getContentType()+";base64,"+Utilities.base64Encode(bytes);
        }
      }
    } catch { /* Fall back to the original if Drive cannot provide a thumbnail. */ }
    const isAdventure = content.adventures.some(story => story.id === request.id);
    const limit = (isAdventure ? 5 : 3) * 1024 * 1024;
    if (file.getSize() <= limit) {
      const bytes = file.getBlob().getBytes();
      if (bytes.length && bytes.length <= limit) return "data:"+fileType+";base64,"+Utilities.base64Encode(bytes);
    }
    fail_("Photo unavailable.");
  } catch { fail_("Photo unavailable."); }
}

// Run from the Apps Script editor: lists every approved row and why it is (or is not) on the website.
function checkMETIApprovals() {
  const owner = emailInput_(Session.getEffectiveUser().getEmail());
  if (!owner || emailInput_(Session.getActiveUser().getEmail()) !== owner) fail_("Run diagnostics from the script owner account.");
  const db = tabs_();
  const rows = read_(db,"Form_Intake").filter(row => row.status === "approved");
  const {profiles,placements,adventures} = publishedFormContent_(db);
  const published = new Set([...profiles,...placements,...adventures].map(item => item.id));
  for (const row of rows) {
    const item = normalizeFormRow_(row);
    const who = item.kind+" | intake row "+(row.sheetRow+1);
    const state = item.notes.length ? "HIDDEN: "+item.notes.join(" ") :
      published.has(row.id) ? "ON WEBSITE" : "not selected by the public feed";
    console.log(who+" -> "+state);
  }
}
