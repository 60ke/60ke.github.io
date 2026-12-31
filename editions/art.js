// 60ke cover art: a transparent, pointer-aware canvas over each static illustration.
// Place every layer in the original 1586 × 992 coordinate system. CSS handles cropping.
(() => {
'use strict';
const W=1586,H=992, ink="#241c18",red="#bc2115",leaf="#255225", cream="#faefdf",TAU=Math.PI*2;
const serif='"Songti SC","STSong","Noto Serif CJK SC","Noto Serif CJK JP","SimSun",serif',sans='Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans CJK JP",sans-serif', mono='"SFMono-Regular","Liberation Mono","Courier New",monospace',roman='"Baskerville","Times New Roman","Liberation Serif",serif';
const sat=x=>Math.max(0,Math.min(1,x)),lerp=(a,b,k)=>a+(b-a)*k,smooth=t=>sat(t)**2*(3-2*sat(t)),ramp=(x,a,b)=>smooth((x-a)/(b-a)),pulse=(t,a,b,len=.3)=>ramp(t,a,a+len)*ramp(t,b,b-len),osc=(s,f=1)=>Math.sin(TAU*s*f);
function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()}
function shape(c,pts,fill,l=0){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(l){c.lineWidth=l;c.strokeStyle=fill;c.stroke()}else{c.closePath();c.fillStyle=fill;c.fill()}}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function stroke(c,x,y,X,Y,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function type(c,str,x,y,size,color=ink,weight=400,face=serif,align='left',max=1520){c.fillStyle=color;c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(str,x,y,max)}
function frame(c,x,y,w,h,r=0){c.beginPath();if(r && c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function ring(c,x,y,r,col,w=2,from=0,to=TAU){c.beginPath();c.arc(x,y,r,from,to);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function puff(c,x,y,r,col,a=0){c.save();c.translate(x,y);c.rotate(a);for(let i=0;i<4;i++){c.rotate(Math.PI/4);rect(c,-r*.12,-r,r*.24,r*2,col)}c.restore()}
function heart(c,x,y,r,col){
 c.save();c.translate(x,y);c.scale(r/16,r/16);c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(-14,-23,-29,-6,0,15);c.bezierCurveTo(29,-6,14,-23,0,-7);c.fillStyle=col;c.fill();c.restore()
}
function grad(c,x1,y1,x2,y2,arr){let g=c.createLinearGradient(x1,y1,x2,y2);arr.forEach(([p,col])=>g.addColorStop(p,col));return g}

function makeLayer(width,height) {
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  return canvas;
}

function drawDisk(ctx,img,sec,px,py,insert,mode) {
  // The cover is painted in the original illustrator's coordinate system.
  const c=ctx, time=sec, s= Math.sin, co=Math.cos;
  const unit=x=>Math.max(0,Math.min(1,x)), ease=x=>unit(x)**2*(3-2*unit(x));
  const cubic=(a,b,d,e,t)=>a*(1-t)**3+3*b*(1-t)**2*t+3*d*(1-t)*t*t+e*t**3;
  let atlas=drawDisk._atlas;
  if (!atlas||atlas.img!==img) {
    // Keep the original halftone ink and tooth of the paper even in tiny moving parts.
    const board=makeLayer(122,121), bg=board.getContext('2d');
    bg.translate(-727,-81);
    bg.drawImage(img,727,81,122,121,727,81,122,121);
    bg.save();
    bg.beginPath();bg.moveTo(768,86);bg.lineTo(825,109);bg.lineTo(845,119);
    bg.lineTo(845,132);bg.lineTo(810,199);bg.lineTo(796,199);bg.lineTo(739,173);
    bg.lineTo(732,166);bg.lineTo(731,158);bg.closePath();bg.clip();
    bg.drawImage(img,5,539,115,65,726,81,124,62);
    bg.drawImage(img,5,539,115,65,726,143,124,62);
    bg.restore();bg.save();bg.beginPath();bg.moveTo(729,139.8);bg.quadraticCurveTo(748.2,164,759.4,191);bg.lineTo(729,191);bg.closePath();
    bg.clip();bg.drawImage(img,447,193,35,60,725,133,35,60);bg.restore();
    const disk=makeLayer(112,112), d=disk.getContext('2d');
    d.translate(-732,-87);d.beginPath();
    d.moveTo(769.8,93.3);d.quadraticCurveTo(771,90.8,774.1,91.6);
    d.lineTo(838.2,119.4);d.lineTo(841.2,126.1);d.lineTo(808.1,192.7);
    d.quadraticCurveTo(806.1,196.4,802.8,194.8);d.lineTo(738.3,165.1);
    d.quadraticCurveTo(734.4,163.1,736.4,159.6);d.closePath();d.clip();
    d.drawImage(img,732,87,112,112,732,87,112,112);
    const display=makeLayer(130,110), screen=display.getContext('2d');
    screen.drawImage(img,668,264,130,110,0,0,130,110);
    try {
      let v=screen.getImageData(0,0,130,110), a=v.data, aa=a.slice();
      for(let y=0;y<110;y++) for(let x=0;x<130;x++) {
        const i=(x+y*130)*4;
        if(aa[i]-aa[i+1]<14)continue;
        let b=0,n=0;
        for(let rad=2;rad<18 && n<4;rad+=2) {
          for(let k=0;k<8;k++) {
            const u=x+Math.round(rad*co(k*tau/8)),w=y+Math.round(rad*s(k*tau/8));
            if(u>=0&&u<130&&w>=0&&w<110) {
              const j=(u+w*130)*4;
              if(aa[j]-aa[j+1]<13){b+=aa[j+1];n++}
            }
          }
        }
        b=b/(n||1)+s(x*27.37+y*53.8)*6;
        a[i]=b+2;a[i+1]=b;a[i+2]=b-3;
      }
      screen.putImageData(v,0,0);
    }catch(e){screen.fillStyle='#181614';screen.fillRect(0,0,130,110)}
    atlas=drawDisk._atlas={img,board,disk,display};
  }
  c.save();
  c.drawImage(atlas.board,727,81);
  c.drawImage(atlas.display,668,264);
  // Bend the pixel display into the perspective of the glass.
  c.save();c.translate(732.5,312.2);c.transform(1,.19,-.273,.96,0,0);
  c.beginPath();c.moveTo(-80,-57);c.quadraticCurveTo(-60,-69,72,-65);
  c.quadraticCurveTo(87,-64,85,-45);c.lineTo(83,54);c.quadraticCurveTo(83,70,68,69);
  c.lineTo(-69,68);c.quadraticCurveTo(-86,68,-84,43);c.lineTo(-82,-54);c.closePath();c.clip();
  let x=px>=0?px-733:0,y=py>=0?py-312:0;
  const u=(x*.98+y*.19),v=(y*.98-x*.19),dm=Math.hypot(u,v),on=dm<110;
  const eyeX=7.5*u/Math.max(dm,170),eyeY=5*v/Math.max(dm,150);
  const phase=(time+1.2)%4.2,blink=(1-ease(Math.abs(phase-1.8)/.125))*.93;
  const color='#fe4534';
  c.fillStyle=color;c.shadowColor='rgba(250,61,35,.3)';c.shadowBlur=5;
  function drawPixels(rows,sz,x=0,y=0) {
    for(let r=0;r<rows.length;r++)for(let k=0;k<rows[r].length;k++)if(rows[r][k]==='1')
      c.fillRect(x+(k-rows[r].length/2)*sz,y+(r-rows.length/2)*sz,sz+.15,sz+.15);
  }
  const wave=(xp,y0,wt,sz)=>{
    for(let k=-8;k<=8;k++){
      let h=2+Math.round(wt*(.5+.5*s(k*1.91+time*11))*(1-.6*Math.abs(k/8)))*2;
      c.fillRect(xp+k*sz-sz*.35,y0-h/2,sz*.7,h);
    }
  };
  if (insert>.72) {
    const p=unit((insert-.72)/.28);
    if(p<.88){
      const w=unit(p/.88);
      c.strokeStyle=color;c.lineWidth=2;c.strokeRect(-48,14,96,12);
      c.fillRect(-45,17,Math.round(15*w)*6,6);
      drawPixels(['11111110','10111011','10111011','11111111','10000001','10111101','10111101','11111111'],4,0,-16);
    }else{
      // A mini pixel cat jumps out of the boot disk.
      const cat=['100000001','110000011','111111111','111111111','110111011','111101111','101111101','010000010'];
      const a=on?Math.cos(10*time):0;
      c.save();c.translate(0,-5+Math.min(0,s(time*4))*4);c.rotate(a*.06);drawPixels(cat,7);c.restore();
      const l=(time*1.1)%1;c.globalAlpha=.75*(1-l);c.fillRect(46,-24-l*12,4,16);c.fillRect(40,-18-l*12,16,4);c.globalAlpha=1;
      wave(0,40,7,6);
    }
  }else if(mode==='heart'){
    c.save();const pulse=1+.075*Math.pow(Math.max(0,s(7*time)),3);
    c.scale(pulse,pulse);
    drawPixels(['01100110','11111111','11111111','11111111','01111110','00111100','00011000'],11);
    c.fillStyle='#ffcaba';c.fillRect(-28,-22,7,7);c.restore();
  }else if(mode==='wave'){
    wave(0,1,48,8);
  }else{
    const worried=ease(insert/.35);
    const k=(1-blink)*(on?1.17:1);
    for(let j of [-1,1]) c.fillRect(j*22-5.5+eyeX,-18+eyeY-10*k,11,3+22*k);
    if(worried>.56) drawPixels(['0110','1001','1001','0110'],7,0,25);
    else{
      c.save();c.translate(eyeX*.35,eyeY*.35);
      c.fillRect(-27,32,54,11);
      for(let i of [-1,1]){
        c.fillRect(i*32.5-5.5,21,11,11);c.fillRect(i*43.5-5.5,10,11,11);
      }c.restore();
    }
  }
  c.shadowBlur=0;c.fillStyle='rgba(24,12,10,.14)';
  for(let j=-61;j<64;j+=3)c.fillRect(-81,j,162,1);
  const reflection=c.createLinearGradient(-55,-62,-34,-16);
  reflection.addColorStop(0,'rgba(255,232,214,.073)'); reflection.addColorStop(1,'rgba(255,232,214,0)');
  c.fillStyle=reflection;c.fillRect(-82,-63,164,62);
  c.restore();
  // The spindle follows an arc around the screen, then enters behind the bezel.
  const approach=ease(insert/.45),engage=ease((insert-.45)/.27);
  const hubX=745.2,hubY=427.1, pitch=.209,roll=.426;
  const b=20.7-engage*43.5;
  const hover=unit((116-Math.hypot(px-788,py-143))/75);
  const scope=approach*(1-approach)*4;
  let dx=cubic(788.4+1.7*s(1.91*time),1033,999,hubX-b*s(pitch),approach);
  let dy=cubic(143.1+3.1*s(time*2.2)-5*hover,109,489,hubY+b*co(pitch),approach);
  const theta=lerp(roll+.028*s(time*1.8)-.053*hover,pitch,approach)+scope*.6;
  if (insert<.72) {
    c.save();
    if(insert>.45){
      c.translate(hubX,hubY);c.rotate(pitch);c.beginPath();c.rect(-63,0,126,87);c.clip();
      c.rotate(-pitch);c.translate(-hubX,-hubY);
    }
    c.translate(dx,dy);c.rotate(theta);
    c.scale(1+scope*.21+(1-approach)*.05*hover,1+scope*.05-approach*.54+(1-approach)*.05*hover);
    c.rotate(-roll);
    if(insert>.01 || hover>0) {
      c.shadowColor='rgba(53,23,12,'+(.27*scope+.16*hover*(1-approach))+')';
      c.shadowBlur=6+scope*12;c.shadowOffsetY=4+scope*8;
    }
    c.drawImage(atlas.disk,-56.35,-56.05);c.restore();
  }
  if(insert>.31){
    c.save();c.translate(606,390);c.rotate(.21);c.fillStyle='#ff6e32';
    c.globalAlpha=.46+.4*s(30*time);c.shadowBlur=8;c.shadowColor='#ff2e0d';c.fillRect(-4,-2,8,4);c.restore();
  }
  c.restore();
}

/* A small dusk theatre for the original 60ke illustration. Design space 1586 × 992. */
function drawWindow(ctx, img, sec, dusk, journey) {
  const clamp=n=>n>1?1:n<0?0:n, smooth=n=>(n=clamp(n),n*n*(3-2*n));
  const skyPath=c=>{
    c.beginPath();
    c.moveTo(1030,105);c.lineTo(1327,83);c.lineTo(1464,87);c.lineTo(1468,546);c.lineTo(1027,521);c.closePath();
  };
  let store=drawWindow._d;
  if (!store || store.img!==img) {
    const day=makeLayer(W,H), d=day.getContext('2d',{willReadFrequently:true});
    d.drawImage(img,0,0,1586,992);
    // Continue the original treeline into the narrow strip behind the carriages.
    d.save();
    d.beginPath();
    d.moveTo(1256,389);d.lineTo(1259,375);d.lineTo(1266,365);d.lineTo(1276,363);
    d.lineTo(1468,357);d.lineTo(1468,380);d.closePath();d.clip();
    d.transform(1,-.062,0,-1,0,806);d.drawImage(img,0,0,1586,992);
    d.restore();
    d.save();
    for (const [x,y,col,width] of [[1227,386,'#f5ebda',5],[1228,382,'#d5cfc2',2],[1228,388,'#846759',1],[1228,385,'#6c6761',2]]){
      d.beginPath();d.moveTo(x,y);d.lineTo(1468,y-9);d.strokeStyle=col;d.lineWidth=width;d.stroke();
    }
    for(let x=1232;x<1467;x+=11){d.fillStyle='#dfdbd0';d.fillRect(x,381-(x-1228)*.037,1.75,4)}
    d.restore();
    store=drawWindow._d={img,day};
  }
  if (dusk>0 && !store.evening) {
    const d=store.day.getContext('2d');
    // A transparent moonlight mask using the density of the printed ink at the paper edges.
    const x0=391, width=1586-x0, height=992;
    const evening=makeLayer(width,height), e=evening.getContext('2d');
    let p;
    try {
      p=d.getImageData(x0,0,width,height)
    } catch {
      // A local-file preview can deny pixel reads. Paint the window only.
      p=e.createImageData(width,height);
      p.data.fill(255);
      for(let y=90;y<530;y++)
        for(let x=1035-x0;x<1468-x0;x++)
          p.data.set([64,100,165,255],4*(x+y*width));
    }
    const pix=p.data;
    for(let y=0;y<height;y++){
      for(let x=x0,i=4*y*width;x<1586;x++,i+=4){
        const r=pix[i],g=pix[i+1],b=pix[i+2],dark=Math.min(r,g,b), l=(.25*r+.55*g+.2*b)/255;
        const edge= x<555 && y>101&&y<245 || x<432&&y>91||x<593&&y>404&&y<594||x<661&&y>546&&y<700||x>1100&&y<60||x<546&&y>554||x<371&&y<99;
        if(edge){pix[i+3]=0;continue}
        let ink=smooth((231-dark)/36);
        let paper=smooth((x-680)/29)*smooth((y-97)/20)*smooth((951-y)/114)*smooth((1584-x)/38);
        if(y<110 && x>1045){paper*=smooth((y-85)/11);ink*=smooth((y-62)/9)}
        if(x<700 && y<720){
           if(y<96)ink*=.38+.62*smooth((x-475)/217);
           else if(y<239)ink*=smooth((x-560)/79);
           else if(y<=404)ink*=smooth((x-345)/347);
           else if(y<545)ink*=smooth((x-599)/74);
           else ink*=smooth((x-663)/18);
        }
        if(y>711 && x<640)ink*=smooth((x-555)/25);
        const mask=Math.max(ink,paper);
        if(!mask) {pix[i+3]=0;continue}
        const bluish=smooth((b-r+22)/42)*smooth((b-g+23)/21);
        const clearSky=smooth((y-72)/26)*smooth((339-y)/50)*smooth((x-1025)/6)*smooth((1473-x)/7);
        const sky=clearSky*bluish;
        const dist=Math.exp(-((x-1372)**2/90600+(y-736)**2/24800));
        const warm=dist*.85 + .65*Math.exp(-((x-1035)**2/58000+(y-696)**2/18500));
        const reading=.93*Math.exp(-((x-785)**2/35200+(y-819)**2/20900));
        const tungsten=clamp(warm+reading);
        const duskRed=smooth((y-104)/225);
        const lum=(l-.62)*1.7;
        let rr=r*(.18+.79*tungsten)+6*l+3;
        let gg=g*(.265+.47*tungsten)+4*l+6;
        let bb=b*(.43+.07*tungsten)+15*l+22;
        const skyR=13+48*lum+duskRed*(55+66*lum);
        const skyG=24+63*lum+duskRed*(36+64*lum);
        const skyB=63+118*lum+duskRed*(29+10*lum);
        rr+=sky*(skyR-rr);gg+=sky*(skyG-gg);bb+=sky*(skyB-bb);
        if(x>914&&x<1170&&y>499&&y<679) {
          // Faint light from the notebook. The screen itself remains readable.
          const lamp=smooth((x-914)/25)*smooth((1168-x)/17)*smooth((y-498)/16)*smooth((677-y)/18);
          rr+=lamp*r*.48;gg+=lamp*g*.53;bb+=lamp*b*.74;
        }
        pix[i]=rr;pix[i+1]=gg;pix[i+2]=bb;pix[i+3]=255*mask;
      }
    }
    e.putImageData(p,0,0);
    let seed=1701;
    const random=()=> ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const stars=Array.from({length:118},()=>[1048+random()*407,92+random()*203,random(),random()*6.28]).filter(([x,y])=>x>1240||y>195);
    const windows=[];
    for(const [x,y,columns,rows,dx,dy] of [[1087,310,8,5,5,5],[1110,308,2,5,5,5],[1175,320,3,4,4,4],[1203,328,4,4,4,4],[1299,317,4,4,5,4],[1332,301,3,8,3.5,4],[1356,285,2,11,4,4],[1388,328,3,3,4,4],[1421,315,5,4,4,4],[1143,355,8,2,7,11],[1065,466,6,2,14,23],[1380,481,3,2,14,16],[1421,480,1,2,8,20]]) {
      for(let j=0;j<rows;j++)for(let k=0;k<columns;k++){
        if(random()>.52)continue;
        windows.push([x+dx*k,y+dy*j,dx>=7?4:1.7,random()*6.28]);
      }
    }
    Object.assign(store,{evening,stars,windows,x0});
  }
  const glow=(x,y,r,alpha,color='255,213,128')=>{
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba('+color+','+alpha+')');grad.addColorStop(.36,'rgba('+color+','+alpha*.31+')');grad.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
  };
  ctx.save();
  // Make the viaduct visible exactly where the train has previously stood.
  ctx.drawImage(store.day,1228,356,241,35,1228,356,241,35);
  if(dusk>0.001){
    ctx.save();ctx.globalAlpha=dusk;
    ctx.drawImage(store.evening,store.x0,0);
    ctx.restore();
    ctx.save();
    skyPath(ctx);ctx.clip();
    const twilight=4*dusk*(1-dusk);
    glow(1320,344,298,.64*twilight,'255,154,80');
    ctx.globalAlpha=dusk*dusk;
    // The moon lifts behind the skyline as one drags from afternoon to evening.
    const moonX=1342-19*dusk, moonY=259-107*dusk;
    glow(moonX,moonY,73,.61,'253,231,173');
    ctx.beginPath();ctx.arc(moonX,moonY,16.4,0,Math.PI*2);ctx.fillStyle='#fff4ca';ctx.fill();
    for(const [x,y,k,t] of store.stars){
      const a=.45+.31*Math.sin(sec*(.77+.2*k)+t)+.2*k;
      ctx.globalAlpha=a*dusk*dusk;
      ctx.fillStyle=k>.5?'#fff6d1':'#dcefff';
      if(k>.89){
        const len=k*3.4;
        ctx.beginPath();ctx.moveTo(x,y-len*1.3);ctx.lineTo(x+.6,y-.65);ctx.lineTo(x+len,y);
        ctx.lineTo(x+.6,y+.7);ctx.lineTo(x,y+len*1.3);ctx.lineTo(x-.6,y+.7);ctx.lineTo(x-len,y);
        ctx.lineTo(x-.6,y-.65);ctx.closePath();ctx.fill();
      }else ctx.fillRect(x,y,.72+k,.72+k);
    }
    for(const [x,y,w,t] of store.windows){
      ctx.globalAlpha=(.76+.19*Math.sin(.84*sec+t))*dusk;
      ctx.fillStyle=t<2?'#ffc165':'#ffe7a3';ctx.fillRect(x,y,w,w*1.4);
      if(w>2)glow(x+w*.5,y+1,10,.6);
    }
    ctx.globalAlpha=dusk;
    ctx.fillStyle='#ffe9b9';
    ctx.beginPath();ctx.arc(1274,295,3.25,0,Math.PI*2);ctx.fill();glow(1274,295,17,.59);
    ctx.restore();
    ctx.save();ctx.globalAlpha=dusk;
    glow(1408,667,154,.2);glow(1046,607,195,.23,'111,187,252');
    for(let i=0;i<6;i++)glow(1190+i*17.2,666+i*.89,13,.38,'255,159,57');
    ctx.restore();
  }
  // Train movement is rigid, on the viaduct's slope. The silhouettes occlude it at both ends.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1135,352);ctx.lineTo(1467.8,348);ctx.lineTo(1468.5,399);
  ctx.lineTo(1228,396);ctx.lineTo(1221,382);ctx.lineTo(1214,379);ctx.lineTo(1207,374);
  ctx.lineTo(1203,379);ctx.lineTo(1195,377);ctx.lineTo(1187,370);ctx.lineTo(1179,380);
  ctx.lineTo(1171,390);ctx.lineTo(1163,387);ctx.lineTo(1153,391);ctx.lineTo(1148,381);
  ctx.lineTo(1137,380);ctx.lineTo(1135,370);ctx.lineTo(1130,370);ctx.lineTo(1130,365);ctx.lineTo(1121,355);ctx.closePath();ctx.clip();
  const dx=-669*journey;
  for(const offs of [dx,dx+669]){
    if(offs>214||offs< -450)continue;
    ctx.save();ctx.translate(offs,-.035*offs);
    const wagon=(xflip,tx,ty,front)=>{
      ctx.save();
      if(xflip)ctx.transform(-1,.07,0,1,tx,ty-.07*1257);
      else ctx.translate(tx,ty);
      ctx.beginPath();
      if(front) {
        ctx.moveTo(1258,387.8);ctx.quadraticCurveTo(1261,367,1270,366.4);ctx.lineTo(1386,362.4);
        ctx.lineTo(1389,383);ctx.closePath();
      }else{
        ctx.moveTo(1387,362);ctx.lineTo(1450,360);ctx.lineTo(1450,380.8);ctx.lineTo(1387,383);ctx.closePath();
      }
      ctx.clip();
      if(front)ctx.drawImage(img,1257,361,132,28,1257,361,132,28);
      else ctx.drawImage(img,1386,358,65,26,1386,358,65,26);
      if(dusk>0.002) {
        ctx.fillStyle='rgba(15,39,79,'+.48*dusk+')';ctx.fillRect(1254,353,199,42);
        const list=front?[[1274,6],[1282,4],[1288,4],[1296,18],[1317,5],[1326,5],[1335,4],[1342,13],[1359,11],[1374,8]]:[[1394,4],[1400,4],[1407,11],[1420,10],[1433,8],[1443,4]];
        ctx.fillStyle='rgba(255,220,134,'+dusk*.94+')';
        for(const [x,w] of list)ctx.fillRect(x,374-(x-1274)*.037,w,4);
      }
      ctx.restore();
    };
    wagon(false,0,0,true);wagon(false,0,0,false);wagon(false,62,-2.15,false);
    wagon(true,2898,-13.3,true);
    if(dusk>0.01){
      ctx.globalAlpha=dusk;
      glow(1261,384,14,.93);ctx.fillStyle='#fff9de';ctx.fillRect(1260,382,3,2);
    }
    ctx.restore();
  }
  ctx.restore();ctx.restore();
}

function coverA(c,img,v){
 let t=v.time;

 drawDisk(c,img,t,v.x,v.y,v.insert,v.love>.02?'heart':v.hoverId==='mouse'?'wave':'smile');
 if(v.loupe>.001){
  const {x,y}=v,rr=v.loupe*116;c.save();c.translate(x,y);c.shadowBlur=20;c.shadowOffsetY=10;c.shadowColor='#4a22085c';disk(c,0,0,rr+5,'#221d19');c.shadowBlur=0;c.shadowOffsetY=0;
  c.beginPath();c.arc(0,0,rr,0,TAU);c.clip();rect(c,-120,-120,240,240,cream);c.drawImage(img,0,65,W,650,-x*2.4,(65-y)*2.4,W*2.4,650*2.4);
  c.globalAlpha=.15;for(let i=-120;i<=120;i+=5){stroke(c,i,-120,i,120,ink,.65);stroke(c,-120,i,120,i,ink,.65)}c.globalAlpha=1;
  ring(c,0,0,rr-2,'#fff2d5',2.6);for(let j=0;j<72;j++){stroke(c,0,rr-5,0,rr-(j%9===0?21:9),'#fff2d5',j%9===0?2.4:1);c.rotate(Math.PI/36)}
  rect(c,-45,56,90,26,ink);type(c,'× 2.4',0,76,19,cream,700,mono,'center');c.restore()
 }
 if(v.star>.001){
  c.save();const impact=1-ramp(v.stampTime,.01,.26),q=1+.75*impact-.06*Math.sin(Math.PI*ramp(v.stampTime,.26,.48));
  c.translate(642,611);c.rotate(-.29+.25*impact);c.scale(q,q);c.globalAlpha=v.star*.97;
  disk(c,0,0,78,'#faeddf');ring(c,0,0,74,red,4);ring(c,0,0,67,red,1.3);puff(c,0,-38,15,red,t*.75);
  type(c,'已收藏',0,11,30,red,700,serif,'center');stroke(c,-40,23,40,23,red,1.6);type(c,'60ke  /  01',0,42,14,red,700,mono,'center');c.restore();
  const a=sat((v.stampTime-.12)/.6);
  if(a>0&&a<1){c.save();c.globalAlpha=1-a;for(let i=0;i<14;i++){let ang=i*2.4,r=75+a*(45+i*3);puff(c,642+Math.cos(ang)*r,611+Math.sin(ang)*r,4+(i%4),red,.6*i)}c.restore()}
 }else if(v.hoverId==='stamp'){
  c.save();c.translate(646,644);disk(c,0,0,32,cream);puff(c,0,0,26+4*osc(t,1),red,t*.92);c.restore()
 }
}

function catEyes(c,v){
 let k=v.awake,t=v.time;
 if(k>.001){
  c.save();c.lineCap='round';c.lineJoin='round';
  const open=(1-.92*Math.pow(Math.max(0,Math.cos(t*4.1)),48))*k;
  for(let [x,y,a] of [[1137.5,814.1,.33],[1174.4,809.2,-.5]]){
   c.save();c.translate(x,y);c.rotate(a);c.scale(.97,Math.max(.06,open));c.beginPath();c.moveTo(-10.2,.5);c.bezierCurveTo(-5,-7,4,-6,10,-.8);c.bezierCurveTo(6,6,-3,7,-10.2,.5);c.fillStyle='#acc379';c.fill();c.strokeStyle='#482713';c.lineWidth=1.7;c.stroke();c.clip();
   let shift=Math.min(2.3,Math.max(-2.3,(v.x-1150)*.016));disk(c,shift,0,4.9,'#342b1f');disk(c,shift-2,-2.1,1.55,'#fff8e4');c.restore()
  }
  c.globalAlpha=k;
  for(let j=0;j<4;j++){let s=(Math.max(0,v.pet)*.53+j*.25)%1,x=1175+Math.cos(j*3.7+s)*34-11*s,y=758-94*s; c.globalAlpha=k*Math.sin(Math.PI*s);heart(c,x,y,7+4*s,'#bb3821')}
  c.restore();
 }else{
  for(let i=0;i<2;i++){let a=(t*.36+i*.5)%1;c.save();c.globalAlpha=.86*Math.sin(a*Math.PI);c.translate(1108-40*a,793-48*a);c.rotate(.1-.35*a);type(c,'z',0,0,16+15*a,ink,700,roman);c.restore()}
 }
}
function steam(c,v){
 const t=v.time;c.save();c.lineCap='round';
 for(let j=0;j<3;j++){
  const a=(t*.36+j/3)%1;c.globalAlpha=(.68+.25*v.steam)*Math.sin(Math.PI*a);c.beginPath();
  for(let i=0;i<23;i++){
   let y=(i*1.9+62*a)*(1+.66*v.steam),x=1407+(j-1)*10+Math.sin(y*.1+1.6*t+j)*7+9*Math.sin(t+j*.5);
   c.lineTo(x,651-y)
  }
  c.strokeStyle='#fffeef';c.lineWidth=2.5+v.steam*2;c.stroke()
 }
 if(v.steam>.001){c.globalAlpha=v.steam*.95;heart(c,1406+4*osc(t,.7),550-16*v.steam,13,'#fff6db')}
 c.restore()
}
function drawCut(c,v){
 const q=v.cut,tm=Math.max(0,v.cutTime),s=ramp(tm,1.25,1.86),p=ramp(tm,.32,1.16);
 if(q<.001)return;
 c.save();c.globalAlpha=q;c.translate(1196,580);c.scale(.87+q*.13,.87+q*.13);c.translate(-1196,-580+22*(1-q));
 c.shadowColor='#2f1d0f57';c.shadowOffsetY=10;c.shadowBlur=21;
 c.fillStyle='#fffaf0';frame(c,895,312,546,251,7);c.fill();c.shadowColor='transparent';shape(c,[[1195,560],[1219,584],[1238,560]],'#fffaf0');
 type(c,'对话剪辑',926,368,31,'#163922',700);type(c,s>.7?'已剪去停顿':'识别停顿',1409,367,21,leaf,500,sans,'right');
 stroke(c,926,384,1410,384,'#c9c6b3',1);
 const before=211,space=92*(1-s),origin=926,mid=origin+before,tail=mid+space;
 if(space>2){rect(c,mid,402,space,76,'#f6dfc5');for(let i=2;i<space;i+=6)stroke(c,mid+i,437,mid+i,441,'#b68456',2)}
 for(let j=0;j<2;j++){
  let x=j?tail:origin,w=j?177:before;
  for(let i=0;i<w;i+=4){
   const a=i/w,h=(4+23*Math.abs(Math.cos(a*6+j))*(.55+.5*Math.sin(2.3*i)) +9*Math.abs(Math.sin(a*19)))*Math.pow(Math.sin(Math.PI*a),.48);
   stroke(c,x+i,440-h,x+i,440+h,j?'#679866':'#315d4a',2.9)
  }
 }
 if(p>0&&s<.95){
  for(let x of [mid,tail])stroke(c,x,403,x,403+73*p,'#c45927',2.2);
  type(c,'✂',mid+space/2,437+18*p,25,'#a6461b',600,sans,'center')
 }
 let play=tm<1.5?p*211:211+Math.min(1,(tm-1.5)*.79)*177;stroke(c,926+play,394,926+play,486,'#dc572c',2.3);
 disk(c,926+play,396,4,'#dc572c');
 type(c,'先录一段',927,527,22,ink,500);
 type(c,'再剪一下。',tail,527,22,ink,500);
 if(s>.9)type(c,'− 0.8 s',1408,527,20,leaf,700,mono,'right');
 c.restore()
}
function coverD(c,img,v){
 const t=v.time;drawWindow(c,img,t,v.dusk,v.journey);
 if(v.dusk>.65){
  let p=(t*.54+.115)%1,xx=1434-244*p,yy=118+106*p;c.save();c.globalAlpha=(v.dusk-.65)*2.8*Math.sin(p*Math.PI);
  stroke(c,xx,yy,xx+64,yy-28,grad(c,xx,yy,xx+64,yy-28,[[0,'#fff9d2'],[1,'#fdfffc00']]),1.65);disk(c,xx,yy,2.1,'#fffbd7');c.restore()
 }
 if(v.dusk>0&&v.dusk<1){
  c.save();c.globalAlpha=.93*pulse(v.dusk,0,1,.16);let y=469;rect(c,1129,y-31,270,48,'#132436bf');
  disk(c,1154,y-7,7,'#ffedae');for(let k=0;k<8;k++){let x=Math.sin(k*.785),w=Math.cos(k*.785);stroke(c,1154+x*10,y-7+w*10,1154+x*15,y-7+w*15,'#ffedae',2)} c.beginPath();c.arc(1371,y-7,11,-.8,4.65);c.quadraticCurveTo(1358,y+2,1379,y-15);c.fillStyle='#fdfaff';c.fill();stroke(c,1185,y-7,1341,y-7,'#fff5c4',1.4);disk(c,1185+156*v.dusk,y-7,6,'#fffcca');c.restore()
 }
 catEyes(c,v);steam(c,v);
 for(let i=0;i<4;i++){c.save();c.globalAlpha=(.36+.37*osc(t*2.6+i*.21))*(.55+v.cut*.45);c.shadowColor='#ff7b11';c.shadowBlur=9;rect(c,1185+23*i,662+1.65*i,16,9,'#ffce57');c.restore()}
 for(let i=0;i<3;i++){
  let [x,y,active]=[[1222,607,v.cut],[1486,722,v.steam],[1400,879,v.awake]][i];let k=(t*.68+.33*i)%1;
  c.save();c.globalAlpha=.56*(1-k);ring(c,x,y,16+13*k,'#fff8e4',2.4);
  if(active>.001){c.globalAlpha=active;disk(c,x,y,14,'#2e5929');type(c,'✓',x,y+6,17,'white',700,sans,'center')}c.restore()
 }
 drawCut(c,v)
}

// Limit idle rendering to an on-screen edition, and freeze ambient animations
// under reduced motion. Explicit clicks continue to get a static response.
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');

function bindScene(root) {
  const image=root.querySelector('img');
  const canvas=root.querySelector('canvas');
  const ctx=canvas?.getContext('2d');
  if(!ctx||!image) return;
  canvas.width=W;
  canvas.height=H;
  const edition=root.dataset.art;
  const isPrint=edition==='A';
  const controls=new Map(Array.from(root.querySelectorAll('[data-hit]'),el=>[el.dataset.hit,el]));
  const stampURL=controls.get('stamp')?.dataset.href;
  const storageKey=stampURL ? '60ke:saved:'+stampURL : null;
  const state={
    x:-1, y:-1, time:.16, hoverId:'', insert:0, star:0, stampTime:1,
    loupe:0, love:0, steam:0, cut:0, cutTime:0, awake:0, pet:0, dusk:0, journey:0
  };
  const goals={insert:0, star:0, dusk:0, loupe:0};
  const endTimes={love:0,steam:0,cut:0,awake:0};
  let source=null, visible=!('IntersectionObserver' in window), handle=0, prev=0;
  let grip=null, justDragged=false, colorProbe=null, trip=0;

  function pressed(name,value) {
    const btn=controls.get(name);
    if(btn&&btn.getAttribute('aria-pressed')!==String(value))btn.setAttribute('aria-pressed',String(value));
  }
  function loadStamp() {
    if(!storageKey)return;
    try{state.star=goals.star=Number(localStorage.getItem(storageKey)==='1')}catch{}
    state.stampTime=1;
    pressed('stamp',!!goals.star);
    wake();
  }
  function saveStamp() {
    goals.star=1-goals.star;
    state.stampTime=goals.star&&!reduced.matches ? 0 : 1;
    pressed('stamp',!!goals.star);
    if(storageKey)try{
      if(goals.star)localStorage.setItem(storageKey,'1');
      else localStorage.removeItem(storageKey);
    }catch{} // Private tabs can still use the stamp for this visit.
  }
  function loadImage(){
    if(!image.naturalWidth)return;
    source=image;
    if(image.naturalWidth!==W || image.naturalHeight!==H){
      source=makeLayer(W,H);
      source.getContext('2d').drawImage(image,0,0,W,H);
    }
    // A 1/4 scale ink map lets the loupe ignore the hands, paper and screen.
    if(isPrint){
      const map=makeLayer(Math.ceil(W/4),Math.ceil(H/4));
      const probe=map.getContext('2d');
      probe.drawImage(source,0,0,W/4,H/4);
      try {colorProbe=probe.getImageData(0,0,map.width,map.height)}catch{colorProbe=null}
    }
    wake();
  }
  function redInk(x,y){
    if(!colorProbe||y<75||y>506||x<0||x>=W)return false;
    const i=4*(Math.floor(y/4)*colorProbe.width+Math.floor(x/4));
    return colorProbe.data[i]-colorProbe.data[i+1]>78;
  }
  function active(){
    return source&&visible&&!document.hidden&&(document.documentElement.dataset.edition||'A')===edition;
  }
  function wake(){
    if(!active()){
      if(handle)cancelAnimationFrame(handle);
      handle=prev=0;
      return;
    }
    if(!handle)handle=requestAnimationFrame(render);
  }
  function render(now) {
    handle=0;
    if(!active()){prev=0;return}
    const freeze=reduced.matches;
    const interval=grip||goals.loupe!==state.loupe||state.insert!==goals.insert?14:32;
    if(!freeze&&prev&&now-prev<interval){wake();return}
    const dt=prev?Math.min(.1,(now-prev)/1000):0;
    prev=now;
    if(!freeze)state.time+=dt;
    const converge=(key,goal,seconds)=>{
      const gap=goal-state[key];
      state[key]=freeze?goal:state[key]+Math.sign(gap)*Math.min(Math.abs(gap),dt/seconds);
    };
    converge('star',goals.star,.25);
    converge('insert',goals.insert,1.7);
    converge('loupe',goals.loupe,.16);
    converge('dusk',goals.dusk,1.55);
    for(const key of Object.keys(endTimes))converge(key,Number(endTimes[key]>now),key==='cut'?.35:.18);
    state.stampTime+=dt;
    state.cutTime+=dt;
    state.pet+=dt;
    if(!freeze){
      trip=(trip+dt)%11;
      state.journey=Math.min(1,trip/5.75);
    }
    ctx.clearRect(0,0,W,H);
    ctx.save();
    if(isPrint)coverA(ctx,source,state);
    else coverD(ctx,source,state);
    ctx.restore();
    if(!freeze)wake();
  }
  function oneShot(key,ms){
    endTimes[key]=performance.now()+ms;
    // A still image is drawn only on demand when reduced motion is active.
    if(reduced.matches)setTimeout(wake,ms+32);
  }
  function activate(key){
    switch(key){
      case 'stamp':saveStamp();break;
      case 'face':
        if(!goals.insert){oneShot('love',1950);break}
        // A click on the loaded computer also ejects the disk.
      case 'disk':case 'mouse':
        goals.insert=goals.insert>.5?0:1;
        endTimes.love=0;
        pressed('disk',!!goals.insert);
        break;
      case 'cat':
        state.pet=0;oneShot('awake',3000);break;
      case 'coffee':oneShot('steam',3100);break;
      case 'cut':
        state.cutTime=reduced.matches?2.4:0;
        oneShot('cut',4100);break;
      case 'sky':
        goals.dusk=goals.dusk<.5?1:0;
        pressed('sky',!!goals.dusk);
        break;
      case 'train':
        trip=0;
        if(reduced.matches)state.journey=state.journey>.1?0:.11;
        break;
    }
    wake();
  }
  function localPoint(e){
    const box=canvas.getBoundingClientRect();
    return [(e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height];
  }
  for(const [name,button] of controls){
    button.addEventListener('click',e=>{
      if(justDragged&&e.detail){justDragged=false;return}
      activate(name);
    });
    button.addEventListener('focus',()=>{state.hoverId=name;wake()});
    button.addEventListener('blur',()=>{state.hoverId='';wake()});
    if(name!=='sky'&&name!=='disk')continue;
    const sky=name==='sky';
    button.style.touchAction=sky?'pan-y':'none';
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||grip||!e.isPrimary)return;
      const [x,y]=localPoint(e);
      grip={id:e.pointerId,x,y,sky,button,depth:sky?state.dusk:state.insert};
      button.setPointerCapture(e.pointerId);
      goals.loupe=0;
      wake();
    });
    button.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      goals[sky?'dusk':'insert']=Number(e.key==='ArrowRight'||e.key==='ArrowDown');
      pressed(name,!!goals[sky?'dusk':'insert']);
      wake();
    });
    const release=e=>{
      if(!grip||grip.id!==e.pointerId)return;
      if(justDragged){
        if(sky){
          goals.dusk=+(state.dusk>=.5);
          pressed('sky',!!goals.dusk);
        }else{
          goals.insert=+(state.insert>.3);
          pressed('disk',!!goals.insert);
        }
      }
      grip=null;
      wake();
    };
    button.addEventListener('pointerup',release);
    button.addEventListener('pointercancel',release);
    button.addEventListener('lostpointercapture',release);
  }
  root.addEventListener('pointerdown',()=>{justDragged=false},true);
  root.addEventListener('pointermove',e=>{
    if(!active()||!e.isPrimary)return;
    const [x,y]=localPoint(e);
    state.x=x;
    state.y=y;
    state.hoverId=e.target.closest('[data-hit]')?.dataset.hit||'';
    if(grip&&e.pointerId===grip.id){
      const off=grip.sky?x-grip.x:y-grip.y;
      if(Math.abs(off)>10)justDragged=true;
      if(justDragged){
        const key=grip.sky?'dusk':'insert';
        goals[key]=state[key]=sat(grip.depth+off/(grip.sky?320:364));
      }
    }else if(isPrint){
      const overInk=!state.hoverId&&redInk(x,y);
      goals.loupe=Number(overInk);
    }
    wake();
  });
  function leave(){
    state.hoverId='';
    state.x=state.y=-1;
    goals.loupe=0;
    wake();
  }
  root.addEventListener('pointerleave',leave);
  root.addEventListener('pointercancel',leave);
  if(storageKey){
    loadStamp();
    window.addEventListener('storage',e=>{if(!e.key||e.key===storageKey)loadStamp()});
    window.addEventListener('pageshow',loadStamp);
  }
  pressed('disk',false);
  pressed('sky',false);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;wake()});
    observer.observe(root);
  }
  document.addEventListener('editionchange',leave);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener?.('change',wake);
  image.addEventListener('load',loadImage);
  if(image.complete)loadImage();
}
document.querySelectorAll('[data-art]').forEach(bindScene);
})();
