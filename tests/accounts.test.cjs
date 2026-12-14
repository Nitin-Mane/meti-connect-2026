const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {test} = require("node:test");
const vm = require("node:vm");

function service() {
  const tables = {};
  const ids = {};
  const drive = new Map();
  const digest = input => crypto.createHash("sha256").update(input).digest("hex");
  const properties = new Map(Object.entries({SHEET_ID:"sheet",INVITE_HASH:digest("cohort-invite"),FOLDER_ID:"drive"}));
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
      getFolderById:()=>({createFile:bytes=>{
        const id = crypto.randomUUID();
        drive.set(id,bytes);
        return {getId:()=>id};
      }}),
      getFileById:id=>({getBlob:()=>({getBytes:()=>drive.get(id)}),setTrashed:()=>drive.delete(id)})
    },
    SpreadsheetApp:{openById:()=>({getSheetByName:name=>({
      getDataRange:()=>({getValues:()=>tables[name]}),getSheetId:()=>ids[name]
    })})},
    Sheets:{Spreadsheets:{batchUpdate:({requests})=>{
      for (const request of requests) {
        const operation = request.appendCells || request.updateCells;
        const name = Object.keys(ids).find(key=>ids[key] === (operation.sheetId ?? operation.start.sheetId));
        const values = operation.rows[0].values.map(({userEnteredValue:value})=>value.stringValue ?? value.boolValue);
        if (request.appendCells) tables[name].push(values);
        else tables[name][operation.start.rowIndex] = values;
      }
    }}}
  });
  for (const file of ["Code.gs","FormIntake.gs"]) {
    vm.runInContext(fs.readFileSync(path.resolve(__dirname,"../backend",file),"utf8"),context);
  }
  Object.entries(vm.runInContext("HEADERS",context)).forEach(([name,header],index)=>{
    tables[name] = [header]; ids[name] = index;
  });
  tables.Admins.push([digest("admin-secret"),"Test administrator",true,"admin@example.com"]);
  tables.Settings.push(["acceptingRegistrations","yes"]);
  return {call:(action,request)=>context.rpc(action,request),tables,drive,digest,context,properties};
}
const portrait = "data:image/jpeg;base64,"+Buffer.from([255,216,255,217]).toString("base64");
const admin = {key:"admin-secret"};
function user(label) {
  const id = crypto.randomUUID();
  const password = crypto.randomUUID().replaceAll("-","");
  return {id,label,email:label.toLowerCase()+"@example.com",password,key:id+"."+password};
}
const profile = {name:"Test Intern",japaneseName:"Test Kana",role:"Design",company:"Host Co",country:"IN",prefecture:"13",
  city:"Tokyo",quote:"Example",publish:true,photo:portrait,invite:"cohort-invite"};
function expect(result) {
  assert.equal(result.ok,true,result.error);
  return result.value;
}
function provision(call,person) {
  expect(call("adminCreate",{...admin,id:person.id,label:person.label,email:person.email,accessKey:person.key}));
}

test("email and password sign in to the correct role and stay out of the public directory",()=>{
  const {call} = service();
  const participant = user("Part");
  provision(call,participant);
  expect(call("adminSignIn",{...admin,email:"ADMIN@example.com"}));
  assert.equal(call("adminSignIn",{...admin,email:participant.email}).ok,false);
  assert.equal(call("userSignIn",{email:participant.email,key:"wrong"}).ok,false);
  assert.equal(expect(call("userSignIn",{email:participant.email,key:participant.password})).id,participant.id);
  const duplicate = user("Other");
  assert.equal(call("adminCreate",{...admin,id:duplicate.id,label:duplicate.label,email:participant.email,accessKey:duplicate.key}).ok,false);
  expect(call("adminEmail",{...admin,id:participant.id,email:"changed@example.com"}));
  assert.equal(call("userSignIn",{email:participant.email,key:participant.password}).ok,false);
  expect(call("register",{...participant,data:profile}));
  expect(call("adminApprove",{...admin,id:participant.id}));
  assert.equal(expect(call("directory")).profiles[0].email,undefined);
  const {key} = expect(call("adminRotate",{...admin,id:participant.id}));
  assert.equal(call("userSignIn",{email:"changed@example.com",key:participant.password}).ok,false);
  expect(call("userSignIn",{email:"changed@example.com",key:key.split(".")[1]}));
});

test("account creation retains the invitation and isolates admin and participant duties",()=>{
  const {call,tables,digest} = service();
  const first = user("First");
  assert.equal(call("register",{...first,data:profile}).ok,false);
  provision(call,first);
  assert.equal(tables.Accounts[1][2],digest(first.key));
  assert.equal(expect(call("userHome",first)).profile,null);
  assert.equal(call("register",{...first,data:{...profile,invite:"wrong"}}).ok,false);
  assert.equal(call("adminDashboard",first).ok,false);
  assert.equal(call("adminFilmSave",{...first,data:{published:false}}).ok,false);
  expect(call("register",{...first,data:profile}));
  assert.equal(expect(call("directory")).profiles.length,0);
  expect(call("adminApprove",{...admin,id:first.id}));
  const publicProfile = expect(call("directory")).profiles[0];
  assert.equal(publicProfile.keyHash,undefined);
  assert.equal(publicProfile.prefecture,"13");
  const other = user("Other");
  provision(call,other);
  assert.equal(call("userPlacement",{id:first.id,key:other.key,data:{prefecture:"26",city:"Kyoto"}}).ok,false);
  expect(call("userPlacement",{...first,data:{prefecture:"26",city:"Kyoto"}}));
  assert.equal(expect(call("userHome",first)).profile.prefecture,"26");
  assert.equal(expect(call("directory")).profiles.length,0);
});

test("adventures are moderated and account suspension and deletion revoke access",()=>{
  const {call,drive} = service();
  const first = user("First");
  const other = user("Other");
  provision(call,first);
  provision(call,other);
  expect(call("register",{...first,data:profile}));
  expect(call("adminApprove",{...admin,id:first.id}));
  const storyId = crypto.randomUUID();
  const data = {city:"Kyoto",title:"Winter temples",topic:"Culture",caption:"Weekend visit",photo:portrait,consent:true};
  expect(call("userAdventureSave",{...first,storyId,data}));
  assert.equal(call("userAdventurePhoto",{...other,storyId}).ok,false);
  assert.equal(call("adventurePhoto",{storyId}).ok,false);
  assert.equal(call("adminAdventureReview",{...first,storyId,status:"approved"}).ok,false);
  expect(call("adminAdventureReview",{...admin,id:first.id,storyId,status:"approved"}));
  assert.equal(expect(call("adventurePhoto",{storyId})),portrait);
  expect(call("adminAccess",{...admin,id:first.id,enabled:false}));
  assert.equal(call("userHome",first).ok,false);
  assert.equal(call("photo",{id:first.id}).ok,false);
  assert.equal(call("adventurePhoto",{storyId}).ok,false);
  expect(call("adminAccess",{...admin,id:first.id,enabled:true}));
  const {key} = expect(call("adminRotate",{...admin,id:first.id}));
  assert.equal(call("userHome",first).ok,false);
  assert.equal(expect(call("userHome",{...first,key})).adventures.length,1);
  expect(call("adminRemove",{...admin,id:first.id}));
  assert.equal(call("userHome",{...first,key}).ok,false);
  assert.equal(expect(call("directory")).adventures.length,0);
  assert.equal(drive.size,0);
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
    const items = [];
    const form = {
      ...builder(["setDescription","setConfirmationMessage"]),getId:()=>id,getItems:()=>items,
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
  const validation = () => builder(["requireTextIsEmail","requireTextIsUrl","requireNumberBetween","requireTextLengthLessThanOrEqualTo","build"]);
  context.FormApp = {create:()=>buildForm(crypto.randomUUID()),openById:id=>forms.get(id),createTextValidation:validation,
    createParagraphTextValidation:validation,ItemType:{FILE_UPLOAD:"file"}};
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
  const row = expect(call("adminFormIntake",admin))[0];
  assert.equal(row.email,"participant@example.com");
  assert.equal(row.answers[0].value,"=company");
  expect(call("adminFormReview",{...admin,intakeId:row.id,reviewed:true}));
  assert.equal(expect(call("adminFormIntake",admin))[0].status,"reviewed");
  assert.equal(expect(call("directory")).intake,undefined);
});
