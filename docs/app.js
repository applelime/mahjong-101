'use strict';
const $=id=>document.getElementById(id);
const main=$('page'), drawer=$('drawer'), modal=$('guide'), guidePage=$('guidePage');
const episodeIndex=0;
const byId=new Map([...lesson,...guides].map(s=>[s.id,s]));
// Three digits distinguish sequential addresses from legacy manuscript IDs.
const numbers=new Map([...byId.keys()].map((id,i)=>[id,String(i+1).padStart(3,'0')]));
const addressIds=new Map([...numbers].map(([id,n])=>[n,id]));
const chapters={'1':'표지','3':'패 읽기','7':'머리와 몸통','10':'퀴즈','12':'조패 효율','15':'게임 진행','20':'뽑기와 버리기','17':'텐파이와 리치','22':'쯔모와 론','26':'첫 실습','35':'치 · 퐁 · 깡','yaku':'역과 리치','47':'후리텐','52':'두 번째 실습','56':'마무리'};
const order=lesson.map(s=>s.id).filter(id=>chapters[id]);
let page=main,slide=lesson[0],picked=new Set(),done=false,busy=false;
let guide=null;
const historyIds=[];
const message=()=>page.querySelector('.message');
const pose=i=>'<div aria-hidden="true" class="dragon d'+i+'"></div>';
function tile(q,cls=''){
 const code=q.replace('!',''), [n,s]=code;
 const name=s==='z'?' 동남서북백발중'[n]:n+({m:'만',s:'삭',p:'통'})[s];
 const folder=$('numbers').checked&&!q.startsWith('!')?'num':'plain';
 return '<img draggable="false" class="tile '+cls+'" alt="'+name+'" src="'+folder+'/'+code+'.png">';
}
function tiles(str){return '<div class="tiles">'+str.split(' ').map(q=>tile(q,q===slide.win?'win':'')).join('')+'</div>'}
function choices(list,branch=false){
 return '<div class="choices">'+list.map((txt,i)=>{
 const [name,detail]=txt.split('   ·   ');
 return '<button class="pick" data-'+(branch?'go':'choice')+'="'+(branch?slide.branch[i][0]:i)+'">'+name+(detail?'<small>'+detail+'</small>':'')+'</button>';
 }).join('')+'</div>';
}
function waitQuiz(s){
 const suit=s.hand[1];
 const options=Array.from({length:9},(_,i)=>String(i+1)+suit).map(q=>'<button data-tile="'+q+'">'+tile(q)+'</button>').join('');
 return '<div class="wait"><div class="question">'+tiles(s.hand)+'</div><div class="options">'+options+'</div></div>';
}
function meld(codes,calledIndex){
 const faces=codes.map((code,i)=>i===calledIndex
   ?'<span class="sideways">'+tile(code)+'</span>':tile(code));
 return '<div class="tiles meld">'+faces.join('')+'</div>';
}
function hand(s,str,label){
 const codes=str.split(' ');
 if(done&&s.discard){
  codes.splice(codes.lastIndexOf(s.discard),1);
  codes.sort((a,b)=>'mpsz'.indexOf(a[1])-'mpsz'.indexOf(b[1])||a.localeCompare(b));
  label='남은 손패 13장';
 }
 const html=codes.map((q,i)=>{
  const img=tile(q,codes.length===14&&i===13?'drawn':'');
  return !done&&s.discard===q?'<button class="target" data-discard>'+img+'</button>':img;
 });
 const closed='<div class="group hand"><div class="tiles">'+html.join('')+'</div><div>'+label+'</div></div>';
 return closed;
}
function showCombination(q){
 const combos={
  wait0:{'2s':'2s 3s 4s','5s':'3s 4s 5s'},
  wait1:{'4m':'3m 4m 5m'},
  wait2:{'7p':'7p 8p 9p','8p':'8p 8p 8p'},
  wait3:{'2s':'2s 3s 4s|5s 6s 7s','5s':'3s 4s 5s|5s 6s 7s','8s':'3s 4s 5s|6s 7s 8s'}
 };
 const parts=combos[slide.id][q].split('|');
 page.querySelector('.question').innerHTML=parts.map(tiles).join('<span>+</span>');
 const imgs=[...page.querySelectorAll('.question img')];
 imgs.find(img=>img.src.endsWith('/'+q+'.png')).classList.add('win');
}
function body(s){
 if(s.room)return roomGuide(s);
 if(s.clip||s.still)return inlineMedia(s);
 if(s.figure)return illustration(s);

 if(s.compare)return '<div class="compare">'+s.compare.map(row=>
  '<div><strong>'+row.label+'</strong>'+row.groups.map(tiles).join('')+'</div>').join('')+'</div>';
 if(s.sol)return waitQuiz(s);
 if(s.branch)return '<div class="content">'+choices(s.items,true)+'</div>';
 const words=!s.items[0].includes('=');
 if(words&&s.answer!==undefined)return '<div class="content">'+choices(s.items)+'</div>';
 if(words)return '<div class="content"><div class="lines">'+s.items.map(v=>'<div class="line">'+v+'</div>').join('')+'</div>'+pose(3)+'</div>';
 const quiz=s.answer!==undefined&&!s.choices,tag=quiz?'button':'div';
 let groups=s.items.map((item,i)=>{
 const [label,str]=item.split('=');
 if(s.discard||str.split(' ').length>=13)return hand(s,str,label);
 return '<'+tag+' class="group" '+(quiz?'data-choice="'+i+'"':'')+'>'+tiles(str)+'<div class="label">'+label+'</div></'+tag+'>';
 }).join('');
 if(s.waits)return '<div class="content packed ready">'+groups+'</div><div class="waits">대기패 '+tile(s.waits[0])+' 또는 '+tile(s.waits[1])+'</div>';
 if(s.id==='3')return '<div class="chart">'+groups+'</div>';
 const dragon=s.items.length<4&&s.items.every(i=>i.split(' ').length<8)&&!s.choices;
 return '<div class="content '+(s.items.length===5?'packed':'')+(s.choices?' compact':'')+'">'+groups+(dragon?pose(quiz?1:3):'')+'</div>'+(s.choices?choices(s.choices):'');
}
function render(){
 const s=slide;
 page.classList.toggle('quizSlide',s.cat==='퀴즈');
 page.classList.toggle('mediaSlide',Boolean(s.clip||s.still));
 page.classList.toggle("fixedNumbers" ,s.id==="27");
 if(s.id==='1'){
 page.innerHTML='<div class="cover"><div class="tag">제1편</div><h1>루미큐브 좀 한다고<br>생각했는데 마작에서는<br><mark>뉴비인 건에 대하여</mark></h1><p>'+s.desc+'</p>'+pose(0)+'</div>';return;
 }
 const title=(s.marks||[]).reduce((text,word)=>text.replace(word,'<mark>'+word+'</mark>'),s.title);
 page.innerHTML='<div class="tag">'+s.cat+'</div><h2>'+title+'</h2><p>'+s.desc+'</p>'+body(s)+'<div class="message" ></div>';
 message().textContent=done&&s.discard?s.after:s.note||(s.discard?'주황색으로 표시된 패를 눌러 버려 보세요.':'');
 if(s===lesson[lesson.length-1])message().innerHTML=episodeLinks(episodeIndex,true);
}
function show(s){
 slide=s;
 picked.clear();
 done=false;
 render();
}
function setHash(id){
 history.replaceState(null,'','#'+numbers.get(id));
}
function go(id,save=true){
 if(!byId.has(id)||busy)return;
 if(save)historyIds.push(slide.id);
 show(byId.get(id));
 setHash(id);
}
function guideStep(index){
 guide.index=index;
 show(byId.get(guide.ids[index]));
 $('guideBack').disabled=index===0;
 $('guideNext').textContent=index===guide.ids.length-1?'안내 닫기':'다음 안내 →';
 setHash(slide.id);
}
function openGuide(ids,index=0){
 guide={parent:slide,ids,index};
 modal.showModal();
 page=guidePage;
 guideStep(index);
}
function closeGuide(){
 if(!guide)return;
 slide=guide.parent;
 guide=null;
 page=main;
 guidePage.replaceChildren();
 modal.close();
 setHash(slide.id);
}
function next(){
 if(guide){
  if(guide.index+1===guide.ids.length)closeGuide();
  else guideStep(guide.index+1);
  return;
 }
 if(slide.discard&&!done){page.querySelector('[data-discard]').click();return}
 go(lesson[lesson.indexOf(slide)+1]?.id);
}
function back(){
 if(guide){
  if(guide.index)guideStep(guide.index-1);
  else closeGuide();
  return;
 }
 go(historyIds.pop()||lesson[lesson.indexOf(slide)-1]?.id,false);
}
function loadAddress(){
 const hash=location.hash.slice(1);
 const id=addressIds.get(hash)||({draw:'22',turn:'15','39':'38','45':'37','46':'23','50':'47','51':'47'})[hash]||hash;
 if(guide)closeGuide();
 historyIds.length=0;
 for(const s of lesson){
  const ids=s.branch?.find(path=>path.includes(id));
  if(ids){show(s);openGuide(ids,ids.indexOf(id));return}
 }
 show(lesson.find(s=>s.id===id)||lesson[0]);
 if(hash!==numbers.get(slide.id))setHash(slide.id);
}
function feedback(ok){
 const face=page.querySelector('.dragon');
 if(face)face.className='dragon d'+(ok?2:0);
 message().textContent=(ok?'정답이에요!  ':'다시 살펴볼까요?  ')+slide.why;
}
main.onclick=guidePage.onclick=e=>{
 if(busy||e.target.closest('a'))return;
 const btn=e.target.closest('button');
 if(!btn){next();return}
 const d=btn.dataset;
 if('playback' in d){
  const v=btn.querySelector('video');
  if(v.paused)v.play().catch(()=>{});else v.pause();
  return;
 }
 if(d.go)return openGuide(slide.branch.find(ids=>ids[0]===d.go));
 if(done){if(d.tile&&slide.sol.includes(d.tile))showCombination(d.tile);return;}
 if(d.choice!==undefined){
 done=true;
 const ok=+d.choice===slide.answer;
 page.querySelector('[data-choice="'+slide.answer+'"]').classList.add('good');
 if(!ok)btn.classList.add('bad');
 feedback(ok);
 }else if(d.tile){
 const ok=slide.sol.includes(d.tile);
 btn.classList.add(ok?'good':'bad');
 if(ok){picked.add(d.tile);showCombination(d.tile);}
 done=picked.size===slide.sol.length;
 if(done)feedback(true);
 else message().textContent=ok?'맞아요. 가능한 패가 '+(slide.sol.length-picked.size)+'개 더 있어요.':'이 패로는 완성되지 않아요. 다른 패를 골라 보세요.';
 }else if('discard'in d){
 busy=true;btn.classList.add('leaving');
 setTimeout(()=>{busy=false;done=true;render()},290);
 }
};
function toggleMenu(){
 if(busy)return;
 if(guide)closeGuide();
 if(drawer.open){drawer.close();return}
 const current=order.filter(id=>lesson.indexOf(byId.get(id))<=lesson.indexOf(slide)).pop();
 $('episodes').innerHTML=episodeLinks(episodeIndex);
 $('chapters').innerHTML=order.map(id=>'<button class="'+(id===current?'current':'')+'" data-id="'+id+'">'+chapters[id]+'</button>').join('');
 drawer.showModal();
}
$('menu').onclick=toggleMenu;
$('closeMenu').onclick=toggleMenu;
$('chapters').onclick=e=>{if(e.target.dataset.id){drawer.close();go(e.target.dataset.id)}};
$('numbers').onchange=()=>document.querySelectorAll('.tile').forEach(img=>{
 if(!img.closest('.fixedNumbers'))img.src=img.getAttribute('src').replace(/^(num|plain)\//,$('numbers').checked?'num/':'plain/');
});
$('guideBack').onclick=back;
$('guideNext').onclick=next;
$('guideClose').onclick=closeGuide;
modal.oncancel=e=>{e.preventDefault();closeGuide()};
modal.onclick=e=>{if(e.target===modal)closeGuide()};
$('full').onclick=async()=>{drawer.close();if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
document.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||busy)return;
 const physical={KeyM:'m',KeyN:'n',KeyR:'r'}[e.code];
 const key=physical||({'ㅡ':'m','ㅜ':'n','ㄱ':'r'}[e.key]||e.key.toLowerCase());
 if(['m','n','r'].includes(key)){
  e.preventDefault();
  if(e.repeat)return;
 }
 if(key==='m')return toggleMenu();
 if(key==='n')return $('numbers').click();
 if(drawer.open)return;
 if(key==='r'){show(slide);return}
 if(key===' '&&e.target.matches('button:focus-visible'))return;
 if(key==='arrowright'||key===' '||key==='pagedown'){e.preventDefault();next()}
 if(key==='arrowleft'||key==='pageup'){e.preventDefault();back()}
 if(key==='home'){closeGuide();go('1')}
};
window.addEventListener('hashchange',loadAddress);
loadAddress();
