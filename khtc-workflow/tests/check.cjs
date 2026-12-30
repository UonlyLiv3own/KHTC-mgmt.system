// Run with Node 20+; browser stores, DOM and dialogs are isolated doubles.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname+'/../public')
const html=fs.readFileSync('index.html','utf8')
const dom={addEventListener(){},classList:{remove(){}},querySelectorAll(){return[]},querySelector(){return dom},scrollTo(){}}
const ctx=vm.createContext({document:dom,window:dom,console,localStorage:{getItem(){},setItem(){}},location:{hash:''},setInterval(){},Blob,TextEncoder,URLSearchParams,assert,structuredClone})
for(const [,path] of html.matchAll(/<script src="([^"]+)"/g)){
 const source=fs.readFileSync(path,'utf8'); new vm.Script(source,{filename:path})
 vm.runInContext(source.split('(async function boot')[0],ctx,{filename:path})
}
vm.runInContext(fs.readFileSync(process.argv.includes('--post')?'../tests/post.js':process.argv.includes('--v9')?'../tests/v9.js':process.argv.includes('--ui')?'../tests/ui.js':process.argv.includes('--session')?'../tests/session.js':'../tests/flows.js','utf8'),ctx).catch(err=>{console.error(err);process.exitCode=1})
