'use strict';
const data=window.KUROMASU, direction=window.SCENE_DIRECTION, $=id=>document.getElementById(id);
const tr={
 en:{begin:'Enter the story',eyebrow:'A CHRISTMAS STORY',previous:'Back',next:'Continue',replay:'Replay story',close:'Close',dismiss:'Dismiss notification',read:'Read scene',prologue:'Opening prologue',stave:'Stave',staves:['Scrooge & Marley','Christmas Past','Christmas Present','Christmas Yet to Come','Christmas Morning'],info:'About this preview',about:'The opening has a short prologue in the selected language. After that, the artwork leads; Read scene opens the full original text without moving you forward.',note:'This is not the live LINE episode. Swipe or use Back and Continue. On a keyboard, use the left and right arrow keys.'},
 ja:{begin:'物語をはじめる',eyebrow:'クリスマスの物語',previous:'戻る',next:'次へ',replay:'もう一度読む',close:'閉じる',dismiss:'通知を閉じる',read:'本文を読む',prologue:'序章のナレーション',stave:'第',staves:['スクルージとマーレイ','過去のクリスマス','現在のクリスマス','未来のクリスマス','クリスマスの朝'],info:'プレビューについて',about:'物語の冒頭には、選択した言語の短いナレーションが流れます。その後はイラストが物語を語ります。「本文を読む」で、その場面の全文を表示できます。',note:'LINEで公開中のエピソードとは別のプレビューです。スワイプ、ボタン、キーボードの左右キーで進めます。'}
};
const steps=[];let marker='';
for(const beat of data.beats){
 if(beat.stamp)marker=beat.stamp;
 const transition=data.interstitials.find(x=>x[0]===beat.stave);
 if(transition&&steps.at(-1)?.beat?.stave!==beat.stave)steps.push({transition,beat});
 steps.push({beat,marker});
}
const names={Haruki:'春樹',Eiji:'栄治'};
let lang='en', index=-1, start=null;
try{if(localStorage.kuromasuLanguage==='ja')lang='ja'}catch{}
function select(i,focus=false){
 if(i>=steps.length||window.StoryDial.busy())return;
 const p=index;index=Math.max(-1,i);
 if(p!==index&&p===0)window.sceneNarration.stop();
 render(p!==index);
 if(focus){const b=index<0?$('begin'):$('next');b.focus({preventScroll:true})}
}
function render(changed=false){
 const m=tr[lang], loc=lang==='ja'?1:0, step=steps[index], beat=step?.beat, bridge=step?.transition;
 const n=beat?Number(beat.id.slice(-2)):0, detail=direction.tableaux[beat?.id]??{}, closing=n===22&&!bridge;
 const caption=closing?'':(direction.captions[n-1]?.[loc]??'');
 const silent=!!beat&&!bridge&&!caption&&(!beat.drawer||closing);
 $('closing-sticker').hidden=!closing;
 $('closing-sticker').querySelector('img').alt=loc?'手が湯気の立つカップに伸びる。':'A hand reaches for the steaming cup.';
 window.StoryChat.sync(lang,n===4&&!bridge,!step);
 window.StoryDial.sync(n===7&&!bridge,lang);
 if(n===6&&!bridge)window.StoryDial.prepare();
 $('stage').dataset.silent=String(silent);
 $('scene-description').textContent=bridge?'':detail.description?.[loc]??'';
 $('stage').setAttribute('aria-describedby',detail.description&&!bridge?'scene-description':'');
 document.documentElement.lang=lang;
 $('lang').textContent=loc?'English':'日本語';$('lang').setAttribute('aria-label',loc?'Switch to English':'日本語に切り替える');
 $('info').setAttribute('aria-label',m.info);
 $('eyebrow').textContent=m.eyebrow;$('title').textContent=loc?'新宿のクリスマス・キャロル':'A Christmas Carol in Shinjuku';
 $('subtitle').textContent=data.subtitle[lang];$('begin').textContent=m.begin;
 $('opening').hidden=!!step;$('story').hidden=!step||!!bridge||silent;$('bridge').hidden=!bridge;
 $('hud').hidden=true;$('controls').hidden=!step;
 $('stage').dataset.view=!step?'opening':bridge?'bridge':'story';$('stage').dataset.tone=bridge?.[1]??'cold';
 $('panelClose').textContent=m.close;
 if(!step){window.StoryCinema.show(0);window.StoryCinema.prefetch(1);window.sceneNarration.prepare(lang);return}
 window.StoryCinema.show(n,!!bridge);
 $('stamp').textContent=bridge?'':n===4?(loc?'12/24 · 23:40 · 新宿':'12/24 · 23:40 · SHINJUKU'):(step.marker?.[lang]??'');
 $('hud').hidden=!$('stamp').textContent;
 $('prev').textContent=m.previous;$('read').textContent=m.read;$('next').textContent=n===22&&!bridge?m.replay:m.next;
 $('progress').replaceChildren(...Array.from({length:22},(_,i)=>{const e=document.createElement('span');e.className=i<(bridge?n-1:n)?'done':'';return e}));
 const staveName=loc?'第'+beat.stave+'節 · '+m.staves[beat.stave-1]:m.stave+' '+['I','II','III','IV','V'][beat.stave-1]+' · '+m.staves[beat.stave-1];
 if(bridge){
  $('bridgeStave').textContent=staveName;$('bridgeTitle').textContent=direction.bridge[beat.stave-2][loc];
  $('bridgeNotes').replaceChildren();
 }else{
  $('stave').textContent=staveName;$('speaker').textContent=detail.captionSpeaker?.[loc]??beat.speaker[lang];
  $('speaker').hidden=!caption;$('dialogue').textContent=caption;$('dialogue').hidden=!caption;
  $('drawer').hidden=!beat.drawer||closing;
  if(beat.drawer)$('drawer').textContent=beat.drawer.title[lang]+'\n'+beat.drawer.action[lang];
 }
 for(const next of steps.slice(index+1,index+3))window.StoryCinema.prefetch(Number(next.beat.id.slice(-2)),!!next.transition);

}
function advance(focus=false){
 if(index<0){window.sceneNarration.play(lang);select(0,focus);return}
 if(index===0&&window.StoryCinema.skipOpening()){window.sceneNarration.stop();return}
 select(index===steps.length-1?-1:index+1,focus);
}
function openPanel(kind){
 if(window.StoryDial.busy())return;
 const m=tr[lang], finale=kind==='final', step=steps[index], loc=lang==='ja'?1:0;
 if(kind==='read'&&step){
  const {beat,transition}=step;
  $('panelTitle').textContent=transition?transition[2][loc]:m.read;
  $('panelText').textContent=transition?transition[3].map(n=>n[loc]).join('\n\n'):beat.dialogue[lang];
  const extra=[];
  if(beat.id==='beat-01')extra.push(m.prologue+': '+direction.prologue[lang]);
  if(!transition&&beat.linePopup){const p=beat.linePopup;extra.push((loc?names[p.sender]??p.sender:p.sender)+': '+p[lang])}
  $('panelNote').textContent=extra.join('\n\n');
 }else{
  $('panelTitle').textContent=finale?data.beats.at(-1).drawer.action[lang]:m.info;
  $('panelText').textContent=finale?'':m.about;$('panelNote').textContent=finale?'':m.note;
 }
 $('panelText').hidden=!$('panelText').textContent;
 $('panelNote').hidden=!$('panelNote').textContent;
 $('panel').showModal();
}
$('begin').addEventListener('click',()=>advance(false));$('next').addEventListener('click',()=>advance(false));$('prev').addEventListener('click',()=>select(index-1,false));
$('lang').addEventListener('click',()=>{window.sceneNarration.stop();lang=lang==='en'?'ja':'en';try{localStorage.kuromasuLanguage=lang}catch{}render()});
$('info').addEventListener('click',()=>openPanel('info'));$('read').addEventListener('click',()=>openPanel('read'));$('panelClose').addEventListener('click',()=>$('panel').close());
function turnDial(){
 if(steps[index]?.beat.id!=='beat-07'||steps[index]?.transition)return;
 const past=steps.findIndex(s=>s.beat.id==='beat-08'&&!s.transition);
 if(past>=0)window.StoryDial.turn(()=>select(past,true),lang);
}
$('dial-target').addEventListener('click',turnDial);
$('drawer').addEventListener('click',()=>{if(steps[index]?.beat.id==='beat-07')turnDial();else if(steps[index]?.beat.stave===1)select(index+1);else openPanel('final')});
document.addEventListener('keydown',e=>{if($('panel').open||$('story-chat').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight'){e.preventDefault();advance()}if(e.key==='ArrowLeft'&&index>=0){e.preventDefault();select(index-1)}});
$('stage').addEventListener('touchstart',e=>{if(e.target.closest('button,dialog'))return;const p=e.changedTouches[0];start={x:p.clientX,y:p.clientY}},{passive:true});
$('stage').addEventListener('touchend',e=>{if(!start)return;const p=e.changedTouches[0],dx=p.clientX-start.x,dy=p.clientY-start.y;start=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3&&!$('panel').open&&!$('story-chat').open){if(dx<0)advance();else if(index>=0)select(index-1)}},{passive:true});
$('stage').addEventListener('touchcancel',()=>{start=null},{passive:true});
render();
