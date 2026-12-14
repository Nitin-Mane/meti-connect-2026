const METI_YEARBOOK_FORM_ID = "1iMoAGXoR1bfGeoaDqk_8Wol0zLEx6XmsDcLvxHFKhY8";
const METI_FORM_LINKS = {
  map:"METI_MAP_FORM_URL", yearbook:"METI_YEARBOOK_FORM_URL", adventures:"METI_ADVENTURES_FORM_URL"
};
const MAP_PREFECTURES = ("Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa").split(" ");
const MAP_FORM_FIELDS = [
  {title:"Full name",required:true}, {title:"Email address",type:"email",required:true,help:"Use the same address as on your METI yearbook submission. Organizers use it privately to match records."},
  {title:"Name in Japanese (kana)"}, {title:"Country or region",required:true},
  {title:"Host company name",required:true}, {title:"Internship position or department",required:true},
  {title:"Official company website",type:"url",required:true}, {title:"Company logo image URL",type:"url",help:"Optional. Use a URL the company has authorized for public use."},
  {title:"Host prefecture",type:"choice",choices:MAP_PREFECTURES,required:true}, {title:"Host city or ward",required:true},
  {title:"Public office address",help:"Use the company office address."},
  {title:"Public Google Maps pin",type:"url",help:"Link to the host office location."},
  {title:"Public office latitude",type:"number",min:24,max:46}, {title:"Public office longitude",type:"number",min:122,max:146},
  {title:"Internship description",type:"paragraph",limit:300,help:"Describe your work in one or two lines. Omit confidential details."},
  {title:"Internship Map publication consent",type:"consent",required:true,help:"I agree to publication of my name, host company, position and public office location after organizer review."}
];
const ADVENTURE_FORM_FIELDS = [
  {title:"Full name",required:true}, {title:"Email address",type:"email",required:true,help:"Use the same address as on your METI yearbook submission. Organizers use it privately to match records."},
  {title:"Adventure title",required:true,limit:80}, {title:"City or town",required:true},
  {title:"Prefecture",type:"choice",choices:MAP_PREFECTURES}, {title:"Public location or landmark"},
  {title:"Date of visit",type:"date"}, {title:"Category",type:"choice",required:true,
    choices:["Group outing","Solo visit","Snow or nature","Dance or party","Festival","Temple or cultural site","Restaurant or colleagues","Other"]},
  {title:"Photo caption",type:"paragraph",required:true,limit:500,help:"Say what happened and who can be credited. Only identify other people with their permission."},
  {title:"Photo credit",help:"Enter the name of the photographer or credit line."},
  {title:"Google Drive photo links",type:"paragraph",required:true,help:"Enter one link per line, up to five photos. Share access with the yearbook organizer in Drive. Keep personal or sensitive images out of the submission."},
  {title:"Adventure publication consent",type:"consent",required:true,help:"I have permission to share these photos and captions for possible publication after organizer review."}
];
const YEARBOOK_FORM_FIELDS = [
  {title:"Full name",aliases:["name","full name","intern name"],required:true},
  {title:"Email address",aliases:["email","email address","e-mail"],type:"email",required:true,help:"Used privately to match your three submissions."},
  {title:"Name in Japanese (kana)",aliases:["name in japanese","japanese name","katakana","kana"],required:true},
  {title:"Country or region",aliases:["country","nationality","country of origin"],required:true},
  {title:"White-background portrait link",aliases:["portrait","photo","passport photo","profile photo"],type:"url",required:true,help:"Use a Drive link for a white-background headshot and share it with the organizer. Upload a portrait only."},
  {title:"Personal quote",aliases:["quote","personal quote","message"],required:true,limit:100},
  {title:"LinkedIn URL",aliases:["linkedin","linkedin url"],type:"url"},
  {title:"Instagram URL",aliases:["instagram","instagram url"],type:"url"},
  {title:"Facebook URL",aliases:["facebook","facebook url"],type:"url"},
  {title:"WhatsApp URL",aliases:["whatsapp","whatsapp url"],type:"url"},
  {title:"LINE URL",aliases:["line","line url","line id"],type:"url"},
  {title:"Website yearbook publication consent",type:"consent",required:true,help:"I agree to publication of the portrait, quote, and social links I supplied after organizer review."},
  {title:"PDF yearbook publication consent",type:"consent",help:"I agree to inclusion of my portrait and quote in the organizer's PDF yearbook."}
];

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
      if (!triggers.some(trigger => trigger.getTriggerSourceId() === form.getId())) {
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

function captureMETIFormSubmission_(event) {
  if (!event?.source || !event.response) return;
  const db = tabs_();
  const id = event.source.getId();
  const kind = id === METI_YEARBOOK_FORM_ID ? "yearbook" : id === db.props.getProperty("METI_MAP_FORM_ID") ? "map" :
    id === db.props.getProperty("METI_ADVENTURES_FORM_ID") ? "adventures" : "";
  if (!kind) return;
  const responseId = event.response.getId();
  if (!responseId) return;
  const rowId = digest_(id+":"+responseId);
  const fields = event.response.getItemResponses().map(response => {
    const item = response.getItem();
    const answer = response.getResponse();
    if (item.getType() === FormApp.ItemType.FILE_UPLOAD) {
      return {title:item.getTitle(),value:(Array.isArray(answer) ? answer : [answer]).filter(value => /^[\w-]+$/.test(value))
        .map(value => "https://drive.google.com/open?id="+value).join("\n")};
    }
    return {title:item.getTitle(),value:(Array.isArray(answer) ? answer.join("\n") : String(answer ?? "")).slice(0,2000)};
  });
  const email = event.response.getRespondentEmail() || fields.find(field => /^e[ -]?mail(?: address)?$/i.test(field.title))?.value || "";
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (read_(db,"Form_Intake").some(row => row.id === rowId)) return;
    const requests = [];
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
    write_(db,requests,"Form_Intake",{id:rowId,kind,submittedAt:event.response.getTimestamp().toISOString(),
      email,answers:"["+encoded.join(",")+"]",status:"pending"});
    Sheets.Spreadsheets.batchUpdate({requests},db.id);
  } finally {
    lock.releaseLock();
  }
}

function intakeFormLinks_(props) {
  return Object.fromEntries(Object.entries(METI_FORM_LINKS).map(([key,property]) => [key,props.getProperty(property) || ""]));
}

function reviewIntake_(db,action,request) {
  const rows = read_(db,"Form_Intake");
  if (action === "adminFormIntake") return rows.slice(-100).reverse().map(({id,kind,submittedAt,email,answers,status}) =>
    ({id,kind,submittedAt,email,answers:JSON.parse(answers),status}));
  const row = rows.find(item => item.id === request.intakeId);
  if (!row) fail_("Form response unavailable.");
  const status = request.reviewed === true ? "reviewed" : "pending";
  commit_(db,action,row.id,new Date().toISOString(),[["Form_Intake",{...row,status},row.sheetRow]]);
  return {};
}
