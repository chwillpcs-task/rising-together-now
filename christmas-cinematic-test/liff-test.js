'use strict';
(function () {
  const knownProductionOrSharedIds=new Set(['2012800911-7BPP3dHp','2013071924-KZTXndl9']);
  function makeBridge(sdk, id) {
    let ready=false;
    return {
      async init(){
        if(typeof id!=='string'||!/^\d{8,}-[A-Za-z0-9]+$/.test(id)||knownProductionOrSharedIds.has(id)||!sdk)
          return 'unconfigured';
        try {
          await sdk.init({liffId:id,withLoginOnExternalBrowser:false});
          ready=sdk.isInClient()===true;
          return ready?'in-liff':'browser';
        }catch{return 'failed'}
      },
      close(){
        if(!ready)return false;
        try{sdk.closeWindow();return true}catch{return false}
      }
    };
  }
  if(typeof module==='object'&&module.exports){module.exports=makeBridge;return}
  const stage=document.getElementById('stage'), btn=document.getElementById('return-to-line');
  const status=document.getElementById('line-close-status');
  const tr=()=>document.documentElement.lang==='ja';
  function localize(){btn.textContent=tr()?'LINEに戻る':'Return to LINE'}
  const bridge=makeBridge(window.liff,window.CHRISTMAS_TEST_LIFF_ID);
  document.getElementById('lang').addEventListener('click',()=>queueMicrotask(localize));
  btn.addEventListener('click',()=>{
    if(!bridge.close())status.textContent=tr()?'LINEに戻れませんでした。':'Could not return to LINE.';
  });
  bridge.init().then(state=>{
    stage.dataset.lineMode=state;
    if(state==='in-liff'){localize();btn.hidden=false}
  });
})();
