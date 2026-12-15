const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");

function service() {
  const tables = {};
  const drive = new Map();
  const digest = input => crypto.createHash("sha256").update(input).digest("hex");
  const properties = new Map(Object.entries({SHEET_ID:"sheet"}));
  const context = vm.createContext({
    console,
    PropertiesService:{getScriptProperties:()=>({
      getProperty:key=>properties.get(key) || null,setProperty:(key,value)=>properties.set(key,value),
      deleteProperty:key=>properties.delete(key)
    })},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    Utilities:{
      DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},computeDigest:(_,value)=>Array.from(crypto.createHash("sha256").update(value).digest()),
      base64Decode:value=>Buffer.from(value,"base64"),base64Encode:bytes=>Buffer.from(bytes).toString("base64"),
      newBlob:bytes=>bytes,getUuid:crypto.randomUUID
    },
    DriveApp:{
      getFileById:id=>{
        if (!drive.has(id)) throw Error("Unknown file");
        return {getId:()=>id,isTrashed:()=>false,getMimeType:()=>"image/jpeg",getThumbnail:()=>null,getSize:()=>drive.get(id).length,
          getBlob:()=>({getContentType:()=>"image/jpeg",getBytes:()=>drive.get(id)})};
      }
    },
    SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:name=>({
      getDataRange:()=>({getValues:()=>tables[name]}),getSheetId:()=>1,
      appendRow:values=>tables[name].push(values),
      getRange:row=>({setValues:([values])=>{tables[name][row-1]=values;}})
    })})}
  });
  for (const file of ["Code.gs","FormIntake.gs"]) {
    vm.runInContext(fs.readFileSync(path.resolve(__dirname,"../backend",file),"utf8"),context);
  }
  Object.entries(vm.runInContext("HEADERS",context)).forEach(([name,header])=>{
    tables[name] = [header];
  });
  tables.Admins.push([digest("admin-secret"),"Test administrator",true,"admin@example.com"]);
  tables.Settings.push(["acceptingRegistrations","yes"]);
  return {call:(action,request)=>context.rpc(action,request),tables,drive,digest,context,properties};
}
const admin = {key:"admin-secret"};
function expect(result) {
  assert.equal(result.ok,true,result.error);
  return result.value;
}

test("the native response sheet imports split names and keeps unconsented portraits private",()=>{
  const {call,context,properties,tables} = service();
  const nativeHeaders = ["Timestamp","Email","First Name","Last Name","Country","Passport Photo","Personal Quote ","Comment for the developer"];
  const timestamp = vm.runInContext('new Date("2026-12-14T10:00:00Z")',context);
  const nativeValues = [timestamp,"intern@example.com","Hana","Ito","Japan","portrait.jpg","One journey","Private note"];
  const tab = {
    getSheetId:()=>42,getLastColumn:()=>nativeHeaders.length,getLastRow:()=>2,
    getRange:()=>({getDisplayValues:()=>[nativeHeaders],getValues:()=>[nativeValues],
      getRichTextValues:()=>[[{getRuns:()=>[{getLinkUrl:()=>"https://drive.google.com/open?id=portraitFileId_123"}]}]]})
  };
  const originalOpen = context.SpreadsheetApp.openById;
  context.SpreadsheetApp.openById = ()=>({...originalOpen(),getSheets:()=>[tab]});
  properties.set("METI_YEARBOOK_RESPONSE_TAB","42");
  context.syncMETIYearbookSheet_();
  context.syncMETIYearbookSheet_();
  assert.equal(tables.Form_Intake.length,2);
  const row = expect(call("adminFormIntake",admin)).rows[0];
  assert.equal(row.status,"pending");
  assert.ok(row.notes.some(note=>note.includes("publication consent")));
  assert.ok(!row.notes.some(note=>note.includes("name") || note.includes("portrait")));
  assert.ok(!JSON.stringify(row.answers).includes("Private note"));
  assert.equal(expect(call("directory")).profiles.length,0);
});
test("administrator sign-in works and participant routes are disabled",()=>{
  const {call} = service();
  expect(call("adminSignIn",{...admin,email:"ADMIN@example.com"}));
  assert.equal(call("adminSignIn",{...admin,email:"participant@example.com"}).ok,false);
  for (const action of ["userSignIn","register","update","userAdventureSave","adminCreate"]) {
    assert.equal(call(action,admin).ok,false);
  }
  assert.equal(call("adminFormIntake",{}).ok,false);
});

test("the spreadsheet controls public profiles, pins, stories and photos",()=>{
  const {call,tables,drive} = service();
  const email = "participant@example.com";
  const portrait = "portraitFileId_123";
  const adventurePhoto = "adventureFileId_123";
  const bytes = Buffer.from([255,216,255,217]);
  drive.set(portrait,Buffer.alloc(1970712));
  drive.set(adventurePhoto,bytes);
  function add(kind,values,status) {
    const id = crypto.createHash("sha256").update(kind).digest("hex");
    const pair = ([title,value]) => ({title,value});
    tables.Form_Intake.push([id,kind,"2026-12-14T00:00:00Z",email,JSON.stringify(Object.entries(values).map(pair)),status]);
    return id;
  }
  const yearbook = add("yearbook",{
    "Full name":"Mr. Test Intern","Title for your yearbook card":"Mr.","Name in Japanese (kana)":"テスト インターン",
    "Country or region":"India","Personal quote":"",
    "White-background portrait link":"https://drive.google.com/file/d/"+portrait+"/view",
    "Website yearbook publication consent":"I agree","Public business-card email":"public@example.com",
    "Public business-card phone":"+81 (90) 1234-5678","WhatsApp Number":"+14155552671",
    "Instagram ID":"@test.intern","Tik Tok link":"www.tiktok.com/@testintern","LINE ID":"test-intern",
    "LinkedIn link":"@test-intern","Facebook link":"12345678"
  },"pending");
  const map = add("map",{
    "Full name":"Map Intern","Host company name":"Test Company","Internship position or department":"Design","Host prefecture":"Tokyo",
    "Host city or ward":"Chiyoda","Official company website":"https://example.com","Internship Map publication consent":"I agree"
  },"approved");
  const adventure = add("adventures",{
    "Adventure title":"A visit","City or town":"Kyoto","Category":"Culture","Photo caption":"Winter weekend",
    "Full name":"Private Test Name","Name to show on your story":"A. Contributor",
    "Google Drive photo links":"https://drive.google.com/open?id="+adventurePhoto
  },"pending");
  assert.equal(expect(call("directory")).profiles.length,0);
  const placement = expect(call("directory")).placements[0];
  assert.equal(placement.name,"Map Intern");
  assert.equal(placement.hasPhoto,false);
  assert.equal(placement.email,undefined);
  assert.equal(call("formPhoto",{id:yearbook}).ok,false);
  assert.equal(call("adminFormReview",{...admin,intakeId:adventure,status:"approved"}).ok,false);
  expect(call("adminFormReview",{...admin,intakeId:yearbook,status:"approved"}));
  const profile = expect(call("directory")).profiles[0];
  assert.equal(profile.name,"Test Intern");
  assert.equal(profile.honorific,"Mr.");
  assert.equal(profile.japaneseName,"テスト インターン");
  assert.equal(profile.prefecture,"13");
  assert.equal(profile.country,"IN");
  assert.equal(profile.quote,"");
  assert.equal(profile.email,undefined);
  assert.equal(profile.fileId,undefined);
  assert.equal(profile.publicEmail,"public@example.com");
  assert.equal(profile.publicPhone,"+819012345678");
  assert.equal(profile.whatsapp,"");
  assert.equal(profile.instagram,"https://www.instagram.com/test.intern");
  assert.equal(profile.tiktok,"https://www.tiktok.com/@testintern");
  assert.equal(profile.line,"https://line.me/R/ti/p/~test-intern");
  assert.equal(profile.linkedin,"https://www.linkedin.com/in/test-intern");
  assert.equal(profile.facebook,"https://www.facebook.com/profile.php?id=12345678");
  assert.equal(expect(call("formPhoto",{id:yearbook})).startsWith("data:image/jpeg;base64,"),true);
  assert.equal(expect(call("directory")).placements[0].hasPhoto,true);
  assert.equal(expect(call("formPhoto",{id:map})).startsWith("data:image/jpeg;base64,"),true);
  const yearbookRow = tables.Form_Intake.find(row => row[0] === yearbook);
  const primaryContactAnswers = JSON.parse(yearbookRow[4]).filter(answer => !answer.title.startsWith("Public business-card"));
  yearbookRow[4] = JSON.stringify(primaryContactAnswers);
  const fallbackCard = expect(call("directory")).profiles[0];
  assert.equal(fallbackCard.publicEmail,"");
  assert.equal(fallbackCard.publicPhone,"");
  const sheetAnswers = primaryContactAnswers.filter(answer => !["Full name","Title for your yearbook card"].includes(answer.title));
  sheetAnswers.find(answer => answer.title === "Website yearbook publication consent").value =
    "I agree, Publish my submitted email and WhatsApp number too";
  sheetAnswers.push({title:"Prefix",value:"Ms."},{title:"First Name",value:"Ada"},{title:"Last Name",value:"Lovelace"},
    {title:"Email ID",value:"Ada@Example.com"},{title:"Phone number",value:"+91 73959 97034"});
  yearbookRow[4] = JSON.stringify(sheetAnswers);
  const card = expect(call("directory")).profiles[0];
  assert.equal(card.honorific,"Ms.");
  assert.equal(card.firstName,"Ada");
  assert.equal(card.lastName,"Lovelace");
  assert.equal(card.name,"Ada Lovelace");
  assert.equal(card.publicEmail,"ada@example.com");
  assert.equal(card.publicPhone,"+917395997034");
  const mapRow = tables.Form_Intake.find(row => row[0] === map);
  mapRow[5] = "reviewed";
  assert.equal(expect(call("directory")).profiles[0].prefecture,"");
  const adventureRow = tables.Form_Intake.find(row => row[0] === adventure);
  const answers = JSON.parse(adventureRow[4]);
  answers.push({title:"Adventure publication consent",value:"I agree"},
    {title:"Date of visit",value:"2026-12-12"},{title:"Prefecture",value:"Kyoto"});
  adventureRow[4] = JSON.stringify(answers);
  adventureRow[5] = "approved";
  const story = expect(call("directory")).adventures[0];
  assert.equal(story.title,"A visit");
  assert.equal(story.byline,"A. Contributor");
  assert.ok(!JSON.stringify(story).includes("Private Test Name"));
  assert.equal(story.visitDate,"2026-12-12");
  assert.equal(story.prefecture,"Kyoto");
  assert.equal(story.email,undefined);
  assert.equal(call("formPhoto",{id:adventure,index:1}).ok,false);
  assert.equal(expect(call("formPhoto",{id:adventure,index:0})).startsWith("data:image/jpeg;base64,"),true);
  adventureRow[5] = "pending";
  assert.equal(call("formPhoto",{id:adventure,index:0}).ok,false);
});

test("a private adventure folder publishes only the submitted photo selection",()=>{
  const {call,context,drive,tables} = service();
  const folderId = "privateFolder_123";
  const first = "adventurePhoto_001";
  const second = "adventurePhoto_002";
  const shares = [];
  let accessible = false;
  context.DriveApp.getFolderByIdAndResourceKey = (id,key) => {
    assert.equal(id,folderId);
    assert.equal(key,"sample-key");
    if (!accessible) throw Error("Access denied");
    const files = shares.map(context.DriveApp.getFileById);
    return {isTrashed:()=>false,getFiles:()=>({hasNext:()=>files.length > 0,next:()=>files.shift()})};
  };
  drive.set(first,Buffer.from([1]));
  drive.set(second,Buffer.from([2]));
  shares.push(first);
  const folderLink = "https://drive.google.com/drive/folders/"+folderId+"?resourcekey=sample-key";
  const id = "a".repeat(64);
  const answers = Object.entries({
    "Adventure title":"A visit","City or town":"Kyoto","Category":"Culture","Photo caption":"Winter weekend",
    "Google Drive folder link":folderLink,"Adventure publication consent":"I agree"
  }).map(([title,value])=>({title,value}));
  const submission = {id,kind:"adventures",submittedAt:"2026-12-14T00:00:00Z",email:"intern@example.com",
    answers:JSON.stringify(answers),status:"pending"};
  context.upsertMETIIntake_({sheet:context.SpreadsheetApp.openById()},[submission]);
  assert.equal(expect(call("adminFormIntake",admin)).rows[0].answers.find(answer => answer.title.includes("folder")).value,folderLink);
  assert.equal(call("formPhoto",{id}).ok,false);
  assert.equal(call("adminFormReview",{...admin,intakeId:id,status:"approved"}).ok,false);
  accessible = true;
  expect(call("adminFormReview",{...admin,intakeId:id,status:"approved"}));
  shares.push(second);
  const story = expect(call("directory")).adventures[0];
  assert.equal(story.photoCount,1);
  assert.ok(!JSON.stringify(story).includes(folderId));
  assert.equal(expect(call("formPhoto",{id})),"data:image/jpeg;base64,AQ==");
  assert.equal(call("formPhoto",{id,index:1}).ok,false);

  const secondId = "b".repeat(64);
  const additionalPhotos = ["adventurePhoto_003","adventurePhoto_004","adventurePhoto_005","adventurePhoto_006"];
  for (const photo of additionalPhotos) {
    drive.set(photo,Buffer.alloc(4 * 1024 * 1024,6));
    shares.push(photo);
  }
  context.upsertMETIIntake_({sheet:context.SpreadsheetApp.openById()},[{...submission,id:secondId}]);
  tables.Form_Intake.find(row => row[0] === secondId)[5] = "approved";
  assert.equal(expect(call("directory")).adventures.find(item => item.id === secondId).photoCount,6);
  const encoded = expect(call("formPhoto",{id:secondId,index:5})).split(",")[1];
  assert.equal(Buffer.from(encoded,"base64").length,4 * 1024 * 1024);
});

test("only administrators publish or hide the film",()=>{
  const {call} = service();
  expect(call("adminFilmSave",{...admin,data:{url:"https://example.com/film.mp4",caption:"Cohort cut",published:true}}));
  assert.equal(expect(call("directory")).film.url,"https://example.com/film.mp4");
  expect(call("adminFilmSave",{...admin,data:{url:"https://example.com/film.mp4",published:false}}));
  const publicFilm = expect(call("directory")).film;
  assert.equal(publicFilm.published,false);
  assert.equal(publicFilm.url,undefined);
});

test("Forms setup reuses the linked yearbook and deduplicates private intake",()=>{
  const {call,context,properties,tables} = service();
  const yearbookId = vm.runInContext("METI_YEARBOOK_FORM_ID",context);
  const forms = new Map();
  const triggers = [];
  const builder = methods => {
    const chain = {};
    for (const method of methods) chain[method] = () => chain;
    return chain;
  };
  function buildForm(id) {
    let published = id === yearbookId;
    let destination = id === yearbookId ? "sheet" : null;
    const items = [];
    const form = {
      ...builder(["setDescription","setConfirmationMessage"]),getId:()=>id,getItems:()=>items,getResponses:()=>[],
      getDestinationId:()=>{
        if (!destination) throw Error("The form does not have a response destination.");
        return destination;
      },setDestination:(_,sheetId)=>{destination=sheetId;},
      supportsAdvancedResponderPermissions:()=>true,isPublished:()=>published,
      setPublished:value=>{published=value;},
      getPublishedUrl:()=> "https://docs.google.com/forms/d/"+id+"/viewform",
      getEditUrl:()=> "https://docs.google.com/forms/d/"+id+"/edit"
    };
    for (const method of ["addTextItem","addParagraphTextItem","addListItem","addCheckboxItem","addDateItem"]) {
      form[method] = () => {
        let title = "";
        const item = {setTitle(value){title=value;return item;},getTitle:()=>title};
        for (const setter of ["setValidation","setRequired","setHelpText","setChoiceValues","setIncludesYear"]) {
          item[setter] = () => item;
        }
        items.push(item);
        return item;
      };
    }
    forms.set(id,form);
    return form;
  }
  const yearbook = buildForm(yearbookId);
  yearbook.addTextItem().setTitle("Full name");
  context.console = {log(){},error:console.error};
  const validation = () => builder(["requireTextIsEmail","requireTextIsUrl","requireNumberBetween","requireTextLengthLessThanOrEqualTo",
    "requireTextMatchesPattern","setHelpText","build"]);
  context.FormApp = {create:()=>buildForm(crypto.randomUUID()),openById:id=>forms.get(id),createTextValidation:validation,
    createParagraphTextValidation:validation,ItemType:{FILE_UPLOAD:"file"},DestinationType:{SPREADSHEET:"spreadsheet"}};
  context.ScriptApp = {
    getProjectTriggers:()=>triggers,
    newTrigger:handler=>({forForm:form=>({onFormSubmit:()=>({create:()=>triggers.push({
      getHandlerFunction:()=>handler,getTriggerSourceId:()=>form.getId()
    })})})})
  };
  context.setupMETIForms_();
  context.setupMETIForms_();
  assert.equal(forms.size,3);
  assert.equal(triggers.length,3);
  assert.equal(yearbook.getItems().length,1);
  const map = forms.get(properties.get("METI_MAP_FORM_ID"));
  const adventures = forms.get(properties.get("METI_ADVENTURES_FORM_ID"));
  map.setDestination("spreadsheet","existing-map-sheet");
  context.connectMETIParticipantSheets_();
  context.connectMETIParticipantSheets_();
  assert.equal(map.getDestinationId(),"existing-map-sheet");
  assert.equal(adventures.getDestinationId(),"sheet");
  assert.equal(triggers.length,3);
  assert.equal(map.getItems().filter(item=>item.getTitle()==="Host company name").length,1);
  assert.equal(expect(call("directory")).forms.yearbook,yearbook.getPublishedUrl());
  const response = {
    getId:()=> "response-1",getTimestamp:()=>new Date("2026-12-14T00:00:00Z"),
    getRespondentEmail:()=> "participant@example.com",
    getItemResponses:()=>[{getItem:()=>({getTitle:()=> "Company",getType:()=> "text"}),getResponse:()=> "=company"}]
  };
  context.captureMETIFormSubmission_({source:map,response});
  context.captureMETIFormSubmission_({source:map,response});
  assert.equal(tables.Form_Intake.length,2);
  assert.equal(call("adminFormIntake",{}).ok,false);
  const row = expect(call("adminFormIntake",admin)).rows[0];
  assert.equal(row.email,"participant@example.com");
  assert.equal(row.answers[0].value,"=company");
  expect(call("adminFormReview",{...admin,intakeId:row.id,status:"reviewed"}));
  assert.equal(expect(call("adminFormIntake",admin)).rows[0].status,"reviewed");
  assert.equal(expect(call("directory")).intake,undefined);
});
