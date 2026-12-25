'use strict';

function inlineMedia(s){
 if(s.still){
  return '<img class="still" src="media/'+s.still+'.png" alt="내 버림패의 9삭과 대기패 3삭, 6삭, 9삭 위에 표시된 후리텐">';
 }
 const example=s.calledIndex===undefined?tiles(s.example):meld(s.example.split(' '),s.calledIndex);
 return '<div class="demonstration">'+
  '<button class="recording" data-playback aria-label="'+s.title+' 영상 재생 또는 일시정지">'+
  '<video autoplay loop muted playsinline src="media/'+s.clip+'.mp4"></video></button>'+
  '<aside><strong>'+s.caption+'</strong>'+example+'<p>'+s.hint+'</p></aside></div>';
}

function roomGuide(s){
 const mode=s.room==='east'?'동풍전':'단판전';
 return '<div class="room"><img src="media/'+s.room+'.png" alt="작혼 '+mode+' 방 생성 설정">'+
  '<ol>'+s.items.map(line=>'<li>'+line+'</li>').join('')+'</ol></div>';
}
