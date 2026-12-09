const fs=require("fs");
let c=fs.readFileSync("cases.js","utf8").replace(/if \(typeof module[^\n]*\n/,"");
const HAND=fs.readFileSync("hand.webp").toString("base64");
fs.writeFileSync("index.html",fs.readFileSync("shell.html","utf8").replace("/*DICE*/",()=>fs.readFileSync("dice.bundle.js","utf8")).replace("/*CASES*/",()=>c).replace("/*APP*/",()=>fs.readFileSync("fx.js","utf8").replace("__HAND__",HAND)+"\n"+fs.readFileSync("net.js","utf8")+"\n"+fs.readFileSync("app.js","utf8")));
