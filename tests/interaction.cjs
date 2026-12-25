const {parseHTML}=require('linkedom'), assert=require('node:assert/strict'), fs=require('fs');
const {document,window}=parseHTML(fs.readFileSync('docs/index.html','utf8'));
const location={hash:''}, history={replaceState(a,b,c){location.hash=c}};
for(const d of document.querySelectorAll('dialog')){
 d.showModal=()=>{d.open=true};d.close=()=>{d.open=false}
}
const setTimeout=fn=>fn();
document.querySelector('#numbers').checked=true;
eval(['series','lesson','figures','media','app'].map(s=>fs.readFileSync('docs/'+s+'.js','utf8')).join('\n')+`
for(const s of [...lesson,...guides]){
 location.hash='#'+s.id;loadAddress();assert.equal(slide,s);
 assert.equal(location.hash,'#'+String([...lesson,...guides].indexOf(s)+1).padStart(3,'0'));
 loadAddress();assert.equal(slide,s);
 assert.equal(page.querySelector('h2')?.textContent||s.title,s.title);
 assert.equal(page.querySelectorAll('h2 mark').length,s.marks?.length||0);
 const quiz=Boolean(s.sol||s.answer!==undefined);
 assert.equal(page.classList.contains('quizSlide'),quiz);
 if(quiz||s.clip==='tsumo'||s.clip==='ron')assert.equal(page.querySelector('.tag').textContent,quiz?'퀴즈':s.clip==='tsumo'?'쯔모':'론');
 if(s.sol){for(const code of s.sol)page.querySelector('[data-tile="'+code+'"]').click();assert(done)}
 if(s.answer!==undefined){page.querySelector('[data-choice="'+s.answer+'"]').click();assert(done)}
 if(s.discard){next();assert(done);assert.equal(page.querySelectorAll('.hand img').length,13)}
 if(s.figure)assert(page.querySelector('svg[role="img"]'));
 if(s.calledIndex!==undefined){
   const shown=page.querySelector('.meld');
   assert.equal(shown.children[s.calledIndex].className,'sideways');
   assert.equal(shown.querySelectorAll('img').length,s.id==='38'?4:3);
   assert.equal(shown.querySelector('.sideways img').alt,({'36':'8만','37':'중','38':'남'})[s.id]);
 }
 if(s.clip)assert.equal(page.querySelector('video').getAttribute('src'),'media/'+s.clip+'.mp4');
 if(s.still)assert(!page.querySelector('video')&&page.querySelector('.still'));
 if(s.waits)assert.deepEqual(Array.from(page.querySelectorAll('.waits img'),el=>el.alt),['3통','6통']);
}
closeGuide();
for(const [id,end] of [['26','35'],['52','56']]){
 go(id);
 for(const path of slide.branch){
   main.querySelector('[data-go="'+path[0]+'"]').click();assert(modal.open);
   for(const entry of path){assert.equal(slide.id,entry);next()}
   assert(!modal.open);assert.equal(slide.id,id);
   main.querySelector('[data-go="'+path[0]+'"]').click();$('guideClose').click();assert(!modal.open);
 }
 next();assert.equal(slide.id,end);back();assert.equal(slide.id,id)
}
for(const old of ['50','51']){location.hash='#'+old;loadAddress();assert.equal(slide.id,'47')}
location.hash='#draw';loadAddress();assert.equal(slide.id,'22');
location.hash='#turn';loadAddress();assert.equal(slide.id,'15');next();assert.equal(slide.id,'16');
const press=(code,key)=>document.onkeydown({code,key,preventDefault(){}});
press('KeyM','ㅡ');assert(drawer.open);press('KeyM','Process');assert(!drawer.open);
let toggles=0;
$('numbers').onclick=()=>toggles++;
press('KeyN','ㅜ');press('KeyN','Process');assert.equal(toggles,2);
console.log('OK',lesson.length+guides.length,'screens, quizzes, hash, melds, guides, Korean shortcuts')
`)
