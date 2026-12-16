'use strict';
(() => {
 const audio=document.getElementById('narration');
 let started=false;
 const prepare=lang=>{
  const src='prologue/'+(lang==='ja'?'ja':'en')+'.mp3';
  if(audio.getAttribute('src')!==src){audio.setAttribute('src',src);audio.load();}
 };
 const stop=()=>{
  if(!started)return;
  audio.pause();
  try{audio.currentTime=0}catch{}
  started=false;
 };
 const play=lang=>{
  stop();prepare(lang);
  try{audio.currentTime=0}catch{}
  started=true;
  try{audio.play()?.catch(()=>{started=false})}catch{started=false}
 };
 audio.addEventListener('ended',()=>{started=false});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 window.sceneNarration={prepare,play,stop};
})();
