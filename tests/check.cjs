const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../docs');
const {lesson,guides}=vm.runInNewContext(fs.readFileSync(path.join(root,'lesson.js'),'utf8')+';({lesson,guides})');
const ids=lesson.map(s=>s.id);
const all=[...lesson,...guides];
assert.equal(new Set(all.map(s=>s.id)).size,all.length);
for(const s of all){
 for(const word of s.marks||[])assert(s.title.includes(word),s.id+' '+word);
 const codes=JSON.stringify(s).match(/[1-9][mpsz]/g)||[];
 for(const code of codes)for(const dir of ['num','plain'])assert(fs.existsSync(path.join(root,dir,code+'.png')),code);
}
assert.equal(ids[ids.indexOf('4')+1],'7');
assert.equal(ids.slice(ids.indexOf('16'),ids.indexOf('23')+1).join(','),'16,20,21,17,18,22,23');
assert.equal(ids[ids.indexOf('26')+1],'35');
assert.equal(ids[ids.indexOf('52')+1],'56');
assert(!ids.includes('50')&&!ids.includes('51'));
assert.equal(lesson.flatMap(s=>s.branch||[]).flat().sort().join(),guides.map(s=>s.id).sort().join());
const at=id=>lesson.find(s=>s.id===id);
const hand=id=>at(id).items.flatMap(group=>group.split('=')[1].split(' '));
const sorted=a=>a.slice().sort().join();
for(const [from,to] of [['20','21'],['21','17']]){
 const before=hand(from);before.splice(before.indexOf(at(from).discard),1);
 assert.equal(sorted(before),sorted(hand(to).slice(0,13)));
}
assert.equal(at('17').waits.join(),'3p,6p');
assert.equal(lesson.filter(s=>s.clip).length,6);
assert.equal(at('47').still,'furiten');
for(const s of all){
 if(s.clip)assert(fs.existsSync(path.join(root,'media',s.clip+'.mp4')));
 if(s.still||s.room)assert(fs.existsSync(path.join(root,'media',(s.still||s.room)+'.png')));
}
assert(!['39','45','46'].some(id=>ids.includes(id)));
function meld(a){
 a.sort((x,y)=>x-y);
 return a[0]===a[2]||(a[0]+1===a[1]&&a[1]+1===a[2]);
}
for(const s of lesson.filter(s=>s.sol)){
 const valid=[];
 for(let n=1;n<=9;n++){
  const a=s.hand.split(' ').map(q=>Number(q[0])).concat(n);
  let ok=false;
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)for(let k=j+1;k<a.length;k++){
   if(!meld([a[i],a[j],a[k]]))continue;
   const rest=a.filter((_,p)=>![i,j,k].includes(p));
   if(rest.length<=1||meld(rest))ok=true;
  }
  if(ok)valid.push(n+s.hand[1]);
 }
 assert.equal(valid.join(),s.sol.join(),s.id);
}
console.log('OK',lesson.length,'slides,',guides.length,'guide pages');
