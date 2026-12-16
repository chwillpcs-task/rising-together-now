'use strict';
/* An in-story, read-only view; never accesses a user’s LINE inbox. */
(() => {
 const $=id=>document.getElementById(id), dialog=$('story-chat'), trigger=$('message-alert');
 const words={
  en:{name:'Haruki',day:'Dec 24',lines:['Still saving your seat, Uncle.','Door’s unlocked.'],back:'Back',return:'Back to the scene',open:'Open Haruki’s message',seen:'View Haruki’s message',sticker:'A steaming cup beside an empty chair.'},
  ja:{name:'春樹',day:'12月24日',lines:['叔父さんの席、まだ空けてあるよ。','鍵は開けておくね。'],back:'戻る',return:'場面に戻る',open:'春樹のメッセージを開く',seen:'春樹のメッセージを見る',sticker:'空いた椅子のそばに、湯気の立つカップ。'}
 };
 let current=false, wasCurrent=false, hasOpened=false, lang='en', timer, popupTimer, phoneOn=false, ownsHistorySlot=false;
 const sentText=m=>m.lines.join(lang==='ja'?'':' ');
 function labels(){
  const m=words[lang];
  $('alert-sender').textContent=m.name;$('alert-preview').textContent=sentText(m);
  trigger.setAttribute('aria-label',hasOpened?m.seen:m.open);
  $('chat-title').textContent=m.name;$('chat-date').textContent=m.day;$('chat-message').textContent=sentText(m);
  $('chat-back-text').textContent=m.back;$('chat-back').setAttribute('aria-label',m.return);
  dialog.querySelector('.chat-sticker').alt=m.sticker;
 }
 function open(push=true){
  if(!current||dialog.open)return;
  hasOpened=true;labels();dialog.showModal();$('chat-back').focus({preventScroll:true});
  if(push&&history.state?.kuromasuPhone!=='haruki'){
   try{history.pushState({...history.state,kuromasuPhone:'haruki'},'',location.href);ownsHistorySlot=true}catch{}
  }
 }
 function close(){
  if(dialog.open)dialog.close();
  if(current&&!trigger.hidden)trigger.focus({preventScroll:true});
  if(ownsHistorySlot&&history.state?.kuromasuPhone==='haruki'){
   ownsHistorySlot=false;history.back();
  }
 }
 trigger.addEventListener('click',()=>open());
 $('chat-back').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 window.addEventListener('popstate',e=>{
  if(e.state?.kuromasuPhone==='haruki'&&current){ownsHistorySlot=true;open(false)}
  else if(dialog.open){ownsHistorySlot=false;close()}
 });
 window.StoryChat={
  screen(){
   const m=words[lang];
   return {active:current&&phoneOn,name:m.name,lines:m.lines,lang};
  },
  sync(nextLang,active,reset){
   lang=nextLang;current=active;
   if(reset)hasOpened=false;
   labels();
   if(current&&!wasCurrent){
    trigger.hidden=true;phoneOn=false;
    timer=setTimeout(()=>{
     if(!current)return;
     phoneOn=true;window.StoryCinema?.refresh();
     popupTimer=setTimeout(()=>{if(current)trigger.hidden=false},220);
    },650);
   }
   if(!current){
    clearTimeout(timer);clearTimeout(popupTimer);trigger.hidden=true;phoneOn=false;
    if(dialog.open)close();
   }else if(wasCurrent){window.StoryCinema?.refresh();}
   wasCurrent=current;
  }
 };
})();
