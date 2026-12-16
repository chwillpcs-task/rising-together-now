'use strict';
/* Camera, independent plate groups, and procedural light/atmosphere for the 22-beat cut. */
(() => {
  const ns='http://www.w3.org/2000/svg', canvas=document.getElementById('atmosphere');
  const root=document.getElementById('stage'), art=document.getElementById('art');
  const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=941,H=1672, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const rand=(n)=>{const f=Math.sin(n*12.9898+5.78)*43758.5453;return f-Math.floor(f)};
  /* [art, effect, end zoom, move x, move y, target x, target y] */
  const cues=[
    ['facade','vertical',.065,0,-14,480,760],
    ['office','ember',.052,-10,-6,610,870],
    ['application','ember',.063,-8,-12,520,820],
    ['office','phone',.07,6,3,445,1060],
    ['konbini','steam',.045,0,-9,461,846],
    ['marley','alley',.059,-7,-7,540,740],
    ['dial','dial',.045,9,-9,510,910],
    ['platform','platform',.028,-4,5,475,665],
    ['platform','pour',.022,0,-4,478,803],
    ['platform','platform',.022,0,-5,480,480],
    ['supper','candle',.043,6,-3,449,680],
    ['supper','steam',.063,-5,-8,510,910],
    ['home','home',.046,-7,0,510,770],
    ['home','home',.057,9,-6,457,755],
    ['route','drift',.078,-4,-10,471,680],
    ['yokota','drift',.049,5,7,487,800],
    ['harbor','harbor',.080,-12,-22,499,890],
    ['gate','frost',.041,0,-10,475,790],
    ['gate','frost',.071,8,-12,474,1080],
    ['sign','morning',.048,-6,-6,480,820],
    ['door','candle',.048,3,-8,490,735],
    ['finale','candle',.036,0,4,476,835],
  ];
  const particles=Array.from({length:68},(_,i)=>({
    x:rand(i+7)*W,y:rand(i+77)*H,s:.45+rand(i+400)*1.65,
    speed:rand(i+188)*34+13,a:rand(i+116)*.27+.045
  }));
  const S=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);return e};
  const imagePath=key=>'cinema/'+key+'.png'+(key==='route'?'?v=25':key==='harbor'?'?v=26':'');
  const held=new Map();
  let current=null, raf=0,start=0,elapsed=0,renderVersion=0;
  function load(path){
    if(held.has(path))return held.get(path);
    const im=new Image();im.decoding='async';im.src=path;
    const work=im.decode().catch(()=>null).then(x=>x===null?null:im);
    held.set(path,work);
    if(held.size>5)held.delete(held.keys().next().value);
    return work;
  }
  function get(n,bridge=false){
    if(n===0)return{key:'opening',type:'facade',fx:'cover',z:.018,dx:0,dy:-3,cx:W/2,cy:620};
    const [type,fx,z,dx,dy,cx,cy]=cues[n-1];
    return{key:(bridge?'bridge-':'')+n,type,fx:bridge?'bridge':fx,z:bridge?.013:z,dx,dy,cx,cy,emptyPlatform:bridge&&n===8,glance:n===10&&!bridge};
  }
  function files(e){
    if(e.emptyPlatform)return ['cinema/platform-empty.png'];
    if(e.glance)return ['cinema/platform-glance.png'];
    if(e.type==='platform')return ['cinema/platform-empty.png','cinema/platform-memory.png'];
    /* Optional generated empty plate and hand-traced masks. */
    const depth=window.FEATURE_DEPTH?.[e.type];
    return depth?[imagePath(depth.plate),imagePath(e.type)]:[imagePath(e.type)];
  }
  function prefetch(n,bridge=false){if(n<1||n>22)return;for(const path of files(get(n,bridge)))load(path)}
  function image(path){return S('image',{href:path,width:W,height:H,preserveAspectRatio:'xMidYMid slice'})}
  const masksGlobal='<filter id="r2-edge" x="-40" y="-40" width="1021" height="1752" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="1.8"/></filter><filter id="r2-feather" x="-40" y="-40" width="1021" height="1752" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="3.2"/></filter>';
  /* Match the perspective of the phone photographed on the office desk. */
  function deskScreen(){
    const g=S('g',{class:'desk-screen',transform:'matrix(.935 .235 -.75 .21 457 1285)','aria-hidden':'true',opacity:0});
    const back=S('rect',{x:0,y:0,width:200,height:100,rx:8,fill:'#253942'});
    const sheen=S('path',{d:'M3 2H197V24L42 100H3Z',fill:'#7398a4',opacity:.2});
    const card=S('rect',{x:8,y:17,width:184,height:68,rx:8,fill:'#edf5f5',opacity:.95});
    const dot=S('rect',{x:14,y:23,width:15,height:15,rx:4,fill:'#0bac62'});
    const bubble=S('path',{d:'M21.5 26.5c-2.7 0-4.6 1.4-4.6 3.3 0 1.6 1.4 2.8 3.4 3.1l-.2 1.4 2.7-1.5c2-.5 3.3-1.6 3.3-3 0-1.9-1.9-3.3-4.6-3.3Z',fill:'#fff'});
    const txt=(s,attrs)=>{const n=S('text',attrs);n.textContent=s;return n};
    const head=txt('LINE',{x:34,y:33,fill:'#283735','font-size':10,'font-weight':750});
    const time=txt('23:40',{x:159,y:33,fill:'#435352','font-size':9.2});
    const sender=txt('',{x:17,y:47,fill:'#152826','font-size':11.5,'font-weight':750});
    const a=txt('',{x:17,y:62,fill:'#162929','font-size':9.8});
    const b=txt('',{x:17,y:75,fill:'#162929','font-size':9.8});
    g.append(back,sheen,card,dot,bubble,head,time,sender,a,b);
    return {g,sender,a,b,key:''};
  }
  function refreshDesk(d){
    if(!d?.phone)return;
    const p=d.phone,state=window.StoryChat?.screen();
    if(!state?.active){p.g.setAttribute('opacity','0');p.g.dataset.lit='false';return}
    if(p.key!==state.lang){
      p.key=state.lang;p.sender.textContent=state.name;p.a.textContent=state.lines[0];p.b.textContent=state.lines[1];
    }
    p.g.setAttribute('opacity','1');p.g.dataset.lit='true';
  }
  /* Hand-lettered ink sits on the flat part below the photographed curl. */
  function paperLettering(){
    const ink=S('g',{class:'paper-lettering',transform:'matrix(1 -.205 .015 1 785 564)',fill:'#251b14',opacity:.87,'aria-hidden':'true','font-family':'Arial, sans-serif','font-weight':900});
    for(const [word,y,size,length] of [['NO',36,51,66],['FOREIGNERS',80,39,125]]){
      const line=S('text',{x:68,y,'text-anchor':'middle','font-size':size,textLength:length,lengthAdjust:'spacingAndGlyphs'});
      line.textContent=word;ink.append(line);
    }
    return ink;
  }
  function create(e){
    const node=document.createElement('div');node.className='cinema-take';
    const svg=S('svg',{viewBox:'0 0 941 1672',preserveAspectRatio:e.type==='sign'?'xMaxYMid slice':'xMidYMid slice','aria-hidden':'true'});
    const defs=S('defs'), lens=S('g'), groups=[];
    const d=window.FEATURE_DEPTH?.[e.type];
    let plate=image(files(e)[0]);
    if(e.type==='platform'&&!e.emptyPlatform&&!e.glance){
      defs.innerHTML=masksGlobal+window.PLATFORM_MASKS;
      lens.append(plate);
      for(const name of ['memory','eiji','spirit']){
        const item=image('cinema/platform-memory.png');item.setAttribute('mask','url(#r2-'+name+'-mask)');lens.append(item);groups.push(item);
      }
    }else if(d){
      const cut=S('mask',{id:'r2-custom-'+e.type,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H});
      const surround=S('mask',{id:'r2-surround-'+e.type,maskUnits:'userSpaceOnUse',x:0,y:0,width:W,height:H});
      defs.innerHTML=masksGlobal;
      cut.append(S('path',{d:d.path,fill:'white',filter:'url(#r2-feather)'}));
      surround.append(S('rect',{x:0,y:0,width:W,height:H,fill:'white'}), S('path',{d:d.path,fill:'black',stroke:'black','stroke-width':10,filter:'url(#r2-feather)'}));
      defs.append(cut,surround);lens.append(plate);
      const back=image(imagePath(e.type));back.setAttribute('mask','url(#r2-surround-'+e.type+')');lens.append(back);
      const close=image(imagePath(e.type));close.setAttribute('mask','url(#r2-custom-'+e.type+')');lens.append(close);groups.push(close);
    }else lens.append(plate);
    const phone=e.fx==='phone'?deskScreen():null;
    if(phone)lens.append(phone.g);
    if(e.type==='sign')lens.append(paperLettering());
    svg.append(defs,lens);node.append(svg);
    return {node,lens,plate,groups,phone};
  }
  const snowFX=new Set(['vertical','alley','dial','platform','pour','drift','harbor','frost','cover']);
  function scaleCanvas(){
    const b=canvas.getBoundingClientRect(),p=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.max(1,Math.floor(b.width*p));canvas.height=Math.max(1,Math.floor(b.height*p));
    if(current)draw(elapsed);
  }
  function clear(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)}
  function glow(x,y,r,opacity,rgb='243,147,68'){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+opacity+')');g.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function steam(mark,t,a=.04){
    if(!mark)return;
    for(let i=0;i<14;i++){
      const f=(t*.33+rand(i+58))%1;
      glow(mark[0]+Math.sin(f*5+rand(i+43)*5)*14+12*f,mark[1]-f*82,9+f*20,a*Math.sin(Math.PI*f),'253,223,177');
    }
  }
  function draw(ms){
    elapsed=ms;clear();
    if(!current)return;
    const d=current, t=ms/1000, quiet=reduced.matches, cut=d.fx==='vertical';
    refreshDesk(d);
    const ahead=quiet?1:1-Math.pow(1-clamp(ms/(cut?9000:8500)),2.2);
    let k=1+d.z*ahead, x=d.cx*(1-k)+d.dx*ahead, y=d.cy*(1-k)+d.dy*ahead;
    if(cut){
      /* Overscan the tall building: upper apartments first, the warm office last. */
      k=quiet?1.23:1.29;x=W*.49*(1-k);y=-H*(k-1)*(d.finishedCut?1:clamp(ahead*.99));
    }
    if(d.fx==='cover'){k=1.15;x=W*.48*(1-k);y=0}
    // On wider windows use part of the existing vertical crop to keep the actual phone above the controls.
    if(d.fx==='phone'){
      const scale=Math.max(canvas.width/W,canvas.height/H);
      const overflow=Math.max(0,H-canvas.height/scale);
      y-=Math.min(148,overflow*.42)*(.75+.25*ahead);
    }
    d.lens.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+k.toFixed(4)+')');
    if(d.groups.length===3){
      d.groups[0].setAttribute('transform','translate(0 '+(quiet?0:Math.sin(t*1.9)*.85).toFixed(2)+')');
      d.groups[1].setAttribute('transform','translate('+(-ahead*2.5).toFixed(2)+' '+(quiet?0:Math.sin(t*1.85)).toFixed(2)+')');
      d.groups[2].setAttribute('transform','translate('+(ahead*4).toFixed(2)+' '+(quiet?0:-Math.sin(t*.95)*2.45).toFixed(2)+')');
      d.groups[2].style.opacity=(.95+(quiet?0:.022*Math.sin(t*1.5))).toFixed(3);
    }else if(d.groups.length===1&&!quiet){
      d.groups[0].setAttribute('transform','translate('+(-ahead*3.5).toFixed(2)+' '+(Math.sin(t*1.34)*1.1).toFixed(2)+')');
    }
    if(quiet)return;
    const cw=canvas.width,ch=canvas.height,sc=Math.max(cw/W,ch/H);
    ctx.setTransform(sc*k,0,0,sc*k,(cw-W*sc)/2+x*sc,(ch-H*sc)/2+y*sc);
    if(snowFX.has(d.fx)){
      const past=d.type==='platform';
      ctx.save();
      if(past){ctx.beginPath();ctx.moveTo(352,471);ctx.lineTo(786,350);ctx.lineTo(855,718);ctx.lineTo(701,716);ctx.lineTo(585,601);ctx.lineTo(442,661);ctx.lineTo(360,638);ctx.closePath();ctx.clip()}
      else if(d.type==='marley'){ctx.beginPath();ctx.rect(195,90,573,1140);ctx.clip()}
      const wind=d.type==='harbor'?-1.2:-.43;
      for(const p of particles){
        const px=p.x+t*p.speed*wind+Math.sin(t*.9+p.x)*8;
        const py=(p.y+t*p.speed)%(H+50)-22;
        ctx.fillStyle='rgba(203,218,229,'+p.a+')';ctx.beginPath();ctx.ellipse((px+W)%W,py,p.s*.71,p.s*1.35,.23,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    if(d.type==='platform'&&!d.emptyPlatform&&!d.glance){
      if(d.fx==='pour'){
        const v=clamp(Math.min((t-.18)*2.7,(5.4-t)*2.5));
        if(v>0){ctx.beginPath();ctx.moveTo(480,780);ctx.bezierCurveTo(484+Math.sin(t*10)*2,791,468+Math.sin(t*8)*2.3,793,466,810);
          ctx.lineWidth=2.45;ctx.strokeStyle='rgba(233,153,68,'+(.73*v)+')';ctx.stroke();
          ctx.beginPath();ctx.moveTo(479,780);ctx.quadraticCurveTo(479+Math.sin(t*11)*1.8,792,467,810);ctx.lineWidth=.85;ctx.strokeStyle='rgba(255,228,182,'+(.78*v)+')';ctx.stroke()}
      }
      for(let i=0;i<18;i++){const f=(t*.41+rand(i+58))%1;glow(465+Math.sin(f*5.2+rand(i+43)*6)*11+17*f,810-f*89,7+f*20,.055*Math.sin(Math.PI*f)*(1-f*.4),'254,222,174')}
    }else if(d.fx==='ember'){
      const lab=window.FEATURE_FX?.[d.type]?.ember;
      if(lab)glow(...lab,.08+.036*Math.sin(t*3.1)+.015*Math.sin(t*8.6));
    }else if(d.fx==='phone'){
      const lab=window.FEATURE_FX?.office?.phone??[448,1110,125];
      if(window.StoryChat?.screen()?.active)glow(...lab,.095+.012*Math.sin(t*2),'134,207,232');
    }else if(d.fx==='dial'){
      const lab=window.FEATURE_FX?.[d.type]?.dial??[620,1000,125];
      glow(...lab,.07+.026*Math.sin(t*2.7),'227,175,102');
    }else if(d.fx==='steam'){
      steam(window.FEATURE_FX?.[d.type]?.steam,t,.038);
    }else if(d.fx==='harbor'){
      /* Short wind ripples, not a ship's wake. Keep them in the foreground water. */
      ctx.save();
      ctx.beginPath();ctx.rect(117,1160,700,510);ctx.clip();
      for(let i=0;i<41;i++){
        const xx=124+((rand(i+445)*695-14*t+695)%695);
        const yy=1190+rand(i+913)*473;
        const life=.5+.5*Math.sin(t*.88+rand(i+708)*8);
        const len=(9+rand(i+118)*28)*(.8+(yy-1190)/800);
        const grad=ctx.createLinearGradient(xx-len,yy,xx+len,yy);
        grad.addColorStop(0,'rgba(170,203,219,0)');
        grad.addColorStop(.46,'rgba(170,203,219,'+(.085*life)+')');
        grad.addColorStop(1,'rgba(170,203,219,0)');
        ctx.strokeStyle=grad;ctx.lineWidth=1.25;
        ctx.beginPath();ctx.moveTo(xx-len,yy+1);ctx.quadraticCurveTo(xx,yy-2,xx+len,yy);ctx.stroke();
      }
      ctx.restore();
    }else if(d.fx==='home'){
      for(let i=0;i<11;i++){const f=(t*.032+rand(i+76))%1;glow(305+rand(i+1)*610,780+rand(i+56)*490+f*80,58+rand(i+21)*138,.022*Math.sin(Math.PI*f),'169,198,208')}
    }else if(d.fx==='morning'||d.fx==='candle'){
      const mark=window.FEATURE_FX?.[d.type]?.warm;
      if(mark)glow(...mark,.028+.012*Math.sin(t*.9),'251,197,130');
      steam(window.FEATURE_FX?.[d.type]?.steam,t,.039);
    }
  }
  function tick(now){
    if(!current||document.hidden)return;
    const t=Math.min(now-start,13500);
    draw(t);
    if(t<13500&&!reduced.matches)raf=requestAnimationFrame(tick);else raf=0;
  }
  function show(n,bridge=false){
    const e=get(n,bridge);
    if(current?.key===e.key)return;
    const token=++renderVersion;
    const content=create(e);
    current={...e,...content,finishedCut:false};
    elapsed=0;
    root.dataset.shot=e.type;root.dataset.take=e.key;root.dataset.fx=e.fx;
    const target=current;
    Promise.all(files(e).map(load)).then(imgs=>{
      if(token!==renderVersion)return;
      if(imgs.some(x=>!x)){root.dataset.artError=e.type;return;}
      delete root.dataset.artError;
      art.replaceChildren(content.node);root.dataset.readyTake=e.key;
      cancelAnimationFrame(raf);start=performance.now();elapsed=0;draw(0);
      if(!reduced.matches&&!document.hidden)raf=requestAnimationFrame(tick);
    });
  }
  function dialPosition(){
    if(current?.fx!=='dial'||root.dataset.readyTake!==current.key)return null;
    const m=current.lens.getScreenCTM();
    if(!m)return null;
    const point=new DOMPoint(577,963).matrixTransform(m);
    const glass=new DOMPoint(759,549).matrixTransform(m);
    const bounds=root.getBoundingClientRect();
    return {x:point.x-bounds.left,y:point.y-bounds.top,gx:glass.x-bounds.left,gy:glass.y-bounds.top,r:80*Math.hypot(m.a,m.b)};
  }
  function skipOpening(){
    if(current?.fx!=='vertical'||reduced.matches||elapsed>=9000||current.finishedCut)return false;
    current.finishedCut=true;draw(9000);return true;
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0;}
    else if(current){start=performance.now()-elapsed;raf=requestAnimationFrame(tick)}
  });
  new ResizeObserver(scaleCanvas).observe(root);
  reduced.addEventListener('change',()=>{cancelAnimationFrame(raf);if(reduced.matches)draw(elapsed);else{start=performance.now()-elapsed;raf=requestAnimationFrame(tick)}});
  window.StoryCinema={show,prefetch,skipOpening,dialPosition,cues,refresh:()=>draw(elapsed)};
})();
