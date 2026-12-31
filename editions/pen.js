(() => {
'use strict';
// Local 600 × 480 drawing. The orbit follows the nib, the opposite end holds the clicker.
function drawPen(ctx, sec, turn = 0) {
  const c=ctx, tau=Math.PI*2, ink='#211b18', red='#bd2016';
  const t=sec*tau/3.5, turnAngle=t-.46+.115*Math.sin(2*t)+turn, theta=turnAngle+Math.PI;
  const draw=(stroke,w=1,fill)=>{if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
  function poly(pts,stroke,w,fill) {
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(fill)c.closePath();
    draw(stroke,w,fill);
  }
  function arc(r,a,b,w,col) { c.beginPath();c.arc(0,0,r,a,b);draw(col,w) }
  function dot(x,y,r,col) { c.beginPath();c.arc(x,y,r,0,tau);draw(null,0,col) }
  function bar(x,l,h,fill,stroke=ink,w=.8) {
    c.beginPath();c.rect(x,-h/2,l,h);draw(stroke,w,fill);
  }
  function chrome(r,colors) {
    const g=c.createLinearGradient(0,-r,0,r);
    for(const [at,col] of colors)g.addColorStop(at,col);
    return g;
  }
  c.save();
  c.translate(300,240);
  const base=c.globalAlpha;
  c.lineJoin='round';c.lineCap='round';
  // Etched degree wheel and registration marks
  c.setLineDash([2,5]);arc(196,0,tau,1.05,'rgba(33,27,24,.34)');
  c.setLineDash([1,7]);arc(116,0,tau,.8,'rgba(33,27,24,.22)');
  c.setLineDash([10,4,2,4]);
  poly([-233,0,233,0],'rgba(33,27,24,.24)',.7);
  poly([0,-216,0,216],'rgba(33,27,24,.24)',.7);
  c.setLineDash([]);
  for(let i=0;i<120;i++){
    c.save();c.rotate(i*tau/120);
    const big=i%10===0,med=i%5===0;
    poly([210,0,big?222:med?217:213.6,0],big?ink:med?'#786c60':'#a79b8e',big?1.45:.8);
    c.restore()
  }
  c.font='12px "Liberation Mono", monospace'; c.textBaseline='middle';c.textAlign='center';
  c.fillStyle=ink;
  c.fillText('180°',-253,1);c.fillText('0°',248,1);
  c.fillText('270°',1,-231);c.fillText('90°',1,232);
  // Nib trace fades through progressively older samples.
  const a=theta-1.93;
  for(let i=0;i<36;i++){
    c.globalAlpha=base*(.04+.95*i/35);
    arc(204,a+i*1.93/36,a+(i+1.02)*1.93/36,1.9,red);
  }
  c.globalAlpha=base;
  c.save();c.rotate(theta);
  dot(204,0,3.6,red);
  poly([212,0,223,-4,223,4],null,0,red);
  c.restore();
  // Silk-screened overlapping exposure studies
  const outline=[-201,0,-172,-9,-151,-9,-149,-11,-67,-11,-64,-13,159,-13,174,-11,174,-8,188,-8,189,-5,200,-5,200,5,189,5,188,8,174,8,174,11,159,13,-64,13,-67,11,-149,11,-151,9,-172,9];
  for(let k=4;k>=1;k--){
    c.save();
    const u=t-k*.325;
    c.rotate(u-.46+.115*Math.sin(2*u)+turn);
    c.globalAlpha=base*[0,.48,.34,.22,.14][k];
    c.beginPath();c.moveTo(outline[0],0);
    for(let i=2;i<outline.length;i+=2)c.lineTo(outline[i],outline[i+1]);
    c.closePath();draw(red,1.15,'rgba(189,32,22,.12)');
    for(let x=-157;x<164;x+=4.2)poly([x,-9,x+8,9],red,.5);
    for(const x of [-147,-65,-59,127,161,172])poly([x,-11,x,11],red,1.1);
    poly([53,-14,59,-18,143,-18,146,-13],red,1.1);
    c.restore();
  }
  c.rotate(turnAngle);
  const steel=chrome(12,[[0,'#4c433e'],[.08,'#aea39a'],[.19,'#fff9ec'],[.35,'#d3c7b8'],[.58,'#a4978d'],[.7,'#4a403c'],[.76,'#201b18'],[.92,'#8e8279'],[1,ink]]);
  const lacquer=chrome(13,[[0,'#5c130d'],[.08,'#b32317'],[.18,'#e13920'],[.22,'#ff7851'],[.29,'#d52e17'],[.58,red],[.88,'#851811'],[1,'#4b100c']]);
  const rubber=chrome(11,[[0,'#110d0c'],[.21,'#5a514b'],[.32,'#3b322d'],[.66,ink],[1,'#0e0b0a']]);
  // Nib and ferrule, including the ball-bearing tip
  const nib=chrome(9,[[0,'#837a71'],[.4,'#fff8e9'],[.49,'#cfc3b5'],[.57,'#4f453f'],[1,ink]]);
  poly([-202,0,-192,-2,-191,2],ink,.65,nib);
  poly([-193,-2,-172,-9,-157,-9,-157,9,-172,9,-193,2],ink,1,nib);
  dot(-201,0,1.4,ink);
  bar(-173,2,18,rubber);bar(-159,11,19,steel);bar(-152,2.5,19,ink);
  bar(-148,83,22,rubber);
  for(let x=-144;x<-69;x+=4.2){
    poly([x,-10,x,10],'#0e0b08',1.3);
    poly([x+1,-8,x+1,-1],'#928477',.85)
  }
  bar(-69,12,23.5,steel);bar(-66,1,23,ink);bar(-60,2,24,rubber);
  bar(-56,213,26, lacquer);
  // Dot-screen shading on the enamel.
  c.globalAlpha=base*.45;
  for(let i=0;i<5;i++)for(let j=0;j<83;j++)dot(-54+j*2.52+(i%2)*1.2,2+i*2.1,.35+.09*i,ink);
  c.globalAlpha=base;
  poly([-52,-9,131,-9],'#ffb090',.65);
  poly([-52,11,154,11],'#450f0b',.65);
  // Small paper-white print on the barrel.
  c.save();c.translate(7,-.2);
  c.fillStyle='#fff4d9';c.font='bold 11px "Liberation Mono", monospace';c.fillText('60ke  /  365',0,0);
  c.restore();
  bar(152,5,26,steel);bar(157,13,25,rubber);bar(170,5,23,steel);bar(175,11,17,steel);bar(186,3,15,rubber);
  const cap=chrome(7,[[0,ink],[.22,'#fffaf1'],[.4,'#e5d9c7'],[.85,'#49413c'],[1,ink]]);
  bar(189,11,12,cap);bar(198,2,11,red);
  // Bent sprung clip
  c.beginPath();c.moveTo(60,-12);c.quadraticCurveTo(57,-13,58,-16);c.lineTo(143,-20);
  c.quadraticCurveTo(150,-20,150,-13);c.lineTo(141,-13);c.lineTo(139,-16);c.lineTo(68,-13);c.lineTo(66,-11);c.closePath();
  draw(ink,1,'#aea297');
  poly([60,-15,142,-19,146,-18],'#fffae8',1);
  c.restore();
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
function bindPen(canvas) {
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  let visible=!('IntersectionObserver' in window);
  let paused=false, anim=0, last=0, elapsed=0, offset=0, grip=null;
  canvas.style.touchAction='none';
  function paint(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.scale(canvas.width/600,canvas.height/480);
    drawPen(ctx,elapsed,offset);
    ctx.restore();
  }
  function tick(now){
    anim=0;
    if(!last||now-last>=30){
      elapsed+=last?Math.min(.1,(now-last)/1000):0;
      last=now;
      paint();
    }
    sync();
  }
  function sync(){
    if(visible&&!document.hidden&&!paused&&!grip&&!reduced.matches){
      if(!anim)anim=requestAnimationFrame(tick);
    }else{
      if(anim)cancelAnimationFrame(anim);
      anim=last=0;
    }
    canvas.style.cursor=grip?'grabbing':'grab';
  }
  function angle(e){
    const r=canvas.getBoundingClientRect();
    return Math.atan2((e.clientY-r.top-r.height/2)*480/r.height,(e.clientX-r.left-r.width/2)*600/r.width);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    grip={id:e.pointerId,radians:angle(e),x:e.clientX,y:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
    sync();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>3)grip.moved=true;
    const next=angle(e);
    offset+=next-grip.radians;
    grip.radians=next;
    paint();
  });
  function release(e){
    if(!grip||grip.id!==e.pointerId)return;
    if(!grip.moved&&e.type==='pointerup'){
      if(reduced.matches)offset+=Math.PI/4;
      else paused=!paused;
    }
    grip=null;
    paint();sync();
  }
  ['pointercancel','pointerup','lostpointercapture'].forEach(name=>canvas.addEventListener(name,release));
  canvas.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowLeft':case 'ArrowUp':offset-=Math.PI/12;paused=true;break;
      case 'ArrowRight':case 'ArrowDown':offset+=Math.PI/12;paused=true;break;
      case 'Enter':case ' ':if(reduced.matches)offset+=Math.PI/4;else paused=!paused;break;
      case 'Home':elapsed=offset=0;paused=true;break;
      default:return;
    }
    e.preventDefault();paint();sync();
  });
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync()});
    observer.observe(canvas);
  }
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',sync);
  paint();sync();
}
document.querySelectorAll('canvas[data-pen]').forEach(bindPen);
})();
