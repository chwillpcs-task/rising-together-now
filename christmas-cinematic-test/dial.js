'use strict';
/* The dial, unlike Continue, opens a location in the memory before the cut. */
(() => {
  const root=document.getElementById('stage'), target=document.getElementById('dial-target');
  const portal=document.getElementById('dial-portal'), status=document.getElementById('dial-status');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const plate=portal.querySelector('img');
  let armed=false,running=false,frame=0,clock=0,audio,turns=0;
  function prepare(){
    if(!plate.hasAttribute('src')){
      plate.src='cinema/platform-empty.png';
      plate.decode().catch(()=>{});
    }
  }
  function place(){
    frame=0;
    if(!armed||running)return;
    const pos=window.StoryCinema.dialPosition();
    if(pos){
      for(const [key,value] of [['x',pos.x],['y',pos.y],['gx',pos.gx],['gy',pos.gy],['r',pos.r]])root.style.setProperty('--dial-'+key,value+'px');
      target.hidden=false;
    }
    frame=requestAnimationFrame(place);
  }
  function sync(active, lang){
    armed=active;
    target.setAttribute('aria-label',lang==='ja'?'目の前のダイヤルを回す':'Turn the pictured dial');
    if(!active){cancelAnimationFrame(frame);frame=0;target.hidden=true;return}
    prepare();
    if(!frame&&!running)frame=requestAnimationFrame(place);
  }
  function clickSound(){
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      audio ||= new Audio();
      audio.resume().then(()=>{
        const t=audio.currentTime+.13,len=Math.ceil(audio.sampleRate*.095);
        const buf=audio.createBuffer(1,len,audio.sampleRate), data=buf.getChannelData(0);
        // Short, dry brass detent; no speech or reused recording.
        let seed=73;
        for(let i=0;i<len;i++){const x=i/audio.sampleRate;seed=(1664525*seed+1013904223)>>>0;
          data[i]=Math.min(1,x*1300)*Math.exp(-x*87)*(.62*(seed/2147483648-1)+.31*Math.sin(x*2*Math.PI*1370));}
        for(const [offset,vol] of [[0,.19],[.108,.32]]){
          const src=audio.createBufferSource(), gain=audio.createGain(), band=audio.createBiquadFilter();
          src.buffer=buf;band.type='bandpass';band.frequency.value=1930;band.Q.value=.65;gain.gain.value=vol;
          src.connect(band).connect(gain).connect(audio.destination);src.start(t+offset);
        }
      }).catch(()=>{});
    }catch{/* Visual sequence does not require audio support. */}
  }
  function turn(onReveal,lang){
    if(!armed||running)return;
    running=true;clearTimeout(clock);status.textContent='';
    const tilt=[-24,38,-47,17][turns++%4];
    portal.style.setProperty('--capsule-tilt',tilt+'deg');
    portal.style.setProperty('--capsule-tumble',(tilt+126)+'deg');
    root.dataset.dial='turning';portal.hidden=false;
    window.StoryCinema.prefetch(8);
    clickSound();
    status.textContent=lang==='ja'?'カプセルが開き、1985年のホームが現れる。':'The capsule opens onto a railway platform in 1985.';
    const open=()=>{
      running=false;onReveal();root.dataset.dial='revealed';
      const began=performance.now();
      const settle=()=>{
        if(root.dataset.readyTake!=='8'&&performance.now()-began<1250){requestAnimationFrame(settle);return}
        root.dataset.dial='settling';
        clock=setTimeout(()=>{portal.hidden=true;delete root.dataset.dial;},quiet.matches?50:340);
      };
      requestAnimationFrame(settle);
    };
    clock=setTimeout(open,quiet.matches?520:2250);
  }
  window.StoryDial={sync,turn,prepare,busy:()=>running};
})();
