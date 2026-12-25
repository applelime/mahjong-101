// The dealer sits at the bottom. Play goes right from the dealer.
function seatChart(){
 const positions=[[155,192,'동 · 친'],[263,111,'남'],[155,30,'서'],[47,111,'북']];
 return svg('310 222','동에서 오른쪽의 남, 위쪽의 서, 왼쪽의 북 순으로 진행해요.',
  '<rect x="56" y="29" width="198" height="164" rx="38" fill="#e5f3e7"/>'+
  '<text x="155" y="118" font-size="20">반시계 방향</text>'+
  ['M199 186 Q255 183 261 142','M261 81 Q254 35 201 34','M109 34 Q54 36 49 81','M49 141 Q53 184 109 186'].map(path=>
  '<path d="'+path+'" marker-end="url(#tip)" stroke="#52886a" stroke-width="3" fill="none"/>').join('')+
  positions.map(([x,y,label],i)=>box(x-40,y-23,80,46,i===0?'#ffe4a2':'#c4e6cd',12)+textAt(x,y+7,label,21)).join(''));
}
function svg(size,alt,inner){
 return '<svg viewBox="0 0 '+size+'" role="img" aria-label="'+alt+'">'+
 '<defs><marker id="tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path fill="#52886a" d="M0 0L6 3L0 6Z"/></marker></defs>'+inner+'</svg>';
}
function box(x,y,w,h,fill,r=4){
 return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
}
function textAt(x,y,label,size=18){
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+label+'</text>';
}
function tableChart(){
 // East faces north on the screen, so West's right is the viewer's left.
 const seats=[[180,219,'동  5·9'],[315,121,'남','2·6·10'],[180,21,'서  3·7·11'],[45,121,'북','4·8·12']];
 const walls=Array.from({length:17},(_,i)=>{
  const pos=95+i*10;
  return box(pos+(i<7?-7:7),48,9,15,i<7?'#ffd47a':'#b7dfbf',2)+
   box(pos,175,9,15,'#b7dfbf',2)+[75,269].map(x=>box(x,69+i*6,15,5,'#b7dfbf',1)).join('');
 }).join('');
 return svg('360 240','친인 동에서 반시계로 일곱 번째는 서예요. 서의 오른쪽 일곱 줄을 노란색으로 표시했어요.',
  box(65,39,230,160,'#e4f2e8',20)+walls+
  seats.map(([x,y,label,sums],i)=>box(x-(sums?39:60),y-(sums?29:17),sums?78:120,sums?58:34,i===2?'#ffd47a':'#c4e6cd',10)+
    textAt(x,y+(sums?-3:6),label,18)+(sums?textAt(x,y+19,sums,16):'')).join('')+
  '<path d="M165 90V66" stroke="#52886a" stroke-width="3" marker-end="url(#tip)"/>'+
  textAt(180,119,'3 + 4 = 7',24)+textAt(180,149,'서의 패산',18));
}
const seatColors={동:'#a9d9fa',남:'#ffbf91',서:'#ffe282',북:'#e0b7ed'};
const dealOrder=Object.keys(seatColors);
function wallChart(){
 // From West's seat the live wall starts immediately left of the break.
 let stacks='';
 for(let i=0;i<17;i++){
  const dead=i>=10;
  const x=12+i*41+(dead?24:0);
  const turn=Math.floor((9-i)/2);
  const seat=dealOrder[turn];
  const fill=dead?'#c6ded1':seatColors[seat]||'#e6ebe6';
  stacks+=box(x,46,37,34,dead&&i===12?'#24664d':fill)+box(x,83,37,34,fill);
  if(i===12)stacks+='<text x="'+(x+18)+'" y="71" fill="white" font-size="22">↻</text>';
  if(seat&&i%2===0)stacks+=textAt(x+39,32,(turn+1)+' '+seat,21)+textAt(x+39,142,'4장',17);
 }
 return svg('740 154','서 자리에서 본 첫 배패. 틈 왼쪽에서 동, 남, 서, 북이 차례로 두 줄씩 가져가요. 오른쪽 일곱 줄은 왕패예요.',
  stacks+textAt(586,32,'왕패 14장',20)+textAt(546,142,'세 번째 윗패를 뒤집어요',17)+
  '<path d="M432 40V122" stroke="#52886a" stroke-width="2" stroke-dasharray="4 4"/>');
}
function dealChart(){
 const rows=[['동','서','동'],['남','북','']];
 const shapes=rows.map((row,r)=>row.map((seat,c)=>{
  const x=201-c*71,y=56+r*60;
  return box(x,y,64,54,seatColors[seat]||'#edf0e9',8)+textAt(x+32,y+35,seat||'–',24);
 }).join('')).join('');
 const turns=dealOrder.map((seat,i)=>box(222-i*69,4,62,32,seatColors[seat],5)+textAt(253-i*69,26,seat+' 4장',16)).join('');
 return svg('288 256','오른쪽 첫째 줄은 동과 남, 둘째 줄은 서와 북, 셋째 줄 위는 동이 가져가요.',
 turns+'<g transform="translate(0 46)">'+shapes+textAt(28,90,'위')+textAt(28,150,'아래')+textAt(162,30,'마지막 다섯 장',21)+
 [1,2,3].map(i=>textAt(304-i*71,198,i+'열')).join('')+'</g>');
}
function illustration(s){
 const wide=s.figure==='wall';
 const figure=s.figure==='table'?tableChart():wide?wallChart():s.figure==='deal'?dealChart():seatChart();
 return '<div class="figure'+(wide?' wide':'')+'"><div class="lines">'+s.items.map(v=>'<div class="line">'+v+'</div>').join('')+'</div>'+figure+'</div>';
}
