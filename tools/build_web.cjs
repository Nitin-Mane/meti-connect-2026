"use strict";

const {appendFileSync,cpSync,mkdirSync} = require("node:fs");
const {resolve} = require("node:path");

const root = resolve(__dirname,"..");
const destination = resolve(root,"dist");
mkdirSync(destination,{recursive:true});
for (const entry of ["index.html","style.css","app.js","accounts.js","config.js","content.js","assets"]) {
  cpSync(resolve(root,entry),resolve(destination,entry),{recursive:true});
}
const endpoint = process.env.METI_APPS_SCRIPT_URL;
if (endpoint) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
    throw Error("METI_APPS_SCRIPT_URL must be a deployed Apps Script /exec URL.");
  }
  appendFileSync(resolve(destination,"config.js"),"\nwindow.METI_CONFIG.endpoint = "+JSON.stringify(endpoint)+";\n");
}
