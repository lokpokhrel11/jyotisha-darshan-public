// SPDX-License-Identifier: AGPL-3.0-or-later
// The public calculator and offline bundle must not distribute the consultation engine.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../../../../kundali')
for(const name of ['faladesh-view.js','faladesh.mjs'])
 assert(!fs.existsSync(path.join(root,'assets/v2',name)))
for(const name of ['index.html','sw.js','assets/v2/app.js','assets/v2/chart-inspector.js','Jyotisha-Private.html']){
 const file=fs.readFileSync(path.join(root,name),'utf8')
 assert.doesNotMatch(file,/faladesh-view\.js|faladesh\.mjs|setupReading|fp-picker|मेरो फलादेश|fp-timing|fp-period/,name)
}
const zip=require('node:child_process').execFileSync('unzip',['-p',path.join(root,'Jyotisha-Kundali-Maker.zip'),'Jyotisha-Private.html'],{maxBuffer:60*1024*1024})
assert(zip.equals(fs.readFileSync(path.join(root,'Jyotisha-Private.html'))))
console.log('Public app, service worker and downloadable calculator exclude private readings')
