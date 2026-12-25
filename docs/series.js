// Paths are relative to this file. Register only published episodes.
const episodes = [
 {title:'1편 · 처음 만나는 리치마작', path:'index.html'},
];

function episodeLinks(current, lastPage=false){
 if(episodes.length<2)return '';
 const links=lastPage?episodes.slice(current+1,current+2):episodes;
 return links.map(episode=>{
  if(episode===episodes[current])return '<strong aria-current="page">'+episode.title+'</strong>';
  const url=new URL(episode.path,document.getElementById('seriesScript').src);
  return '<a href="'+url.href+'">'+episode.title+(lastPage?' 보기 →':'')+'</a>';
 }).join('');
}
