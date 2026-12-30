(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const deck = document.querySelector(".deck");
  const fields = [...document.querySelectorAll("[data-control]")];
  const playLabel = document.querySelector('[data-action="play"]');
  const cutLabel = document.querySelector('[data-action="cut"]');
  let duration=24;
  const limits = { position: [0,24,.25], speed: [.5,1.5,.05], volume: [0,100,2], bass: [-12,12,1], treble: [-12,12,1] };
  const defaults = { position: 0, volume: 45, bass: 0, treble: 0, speed: 1 };
  const state = {...defaults};
  const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  const clock = v => "00:" + String(Math.floor(v)).padStart(2,"0");
  const display = key => {
    const value = state[key];
    if (key === "position") return clock(value);
    if (key === "speed") return value + "×";
    if (key === "volume") return value + "%";
    return (value > 0 ? "+" : "") + value + " dB";
  };
  let anchor = null, end = null, messageTimer, hover = "", loading = false;
  let ctx, buffer, voice, startedAt, from, gain, bass, treble, ticket = 0, frame;
  const selected = () => end !== null;
  const playing = () => !!voice;
  const now = () => buffer ? ctx.currentTime : performance.now()/1000;
  $("mixer").addEventListener("beforetoggle", e => { if (e.newState === "open") monitor.drawImage(screen,0,0); });
  const editor = new Image();
  editor.src = "/studio/editor.webp";
  const monitor = $("monitor").getContext("2d");
  $("loadSound").onclick=()=>{ $("mixer").showModal(); $("choose").click(); };
  const label = () => selected() ? "片段循环" : anchor !== null ? "再按剪刀标记终点" : buffer ? "调音与剪辑" : playing() ? "作品展示 · 静音" : "播放作品 · 静音";
  function hint(text = "", hold = 0) {
    clearTimeout(messageTimer);
    $("tip").textContent = text || hover || label();
    if (hold) {
      $("live").textContent = text;
      messageTimer = setTimeout(() => hint(),hold);
    }
  }
  for (const [button,dialog] of [["editor","preview"],["guide","mixer"]]) {
    const panel = $(dialog);
    $(button).onclick = () => panel.showModal();
    panel.querySelector(".dismiss").onclick = () => panel.close();
    panel.addEventListener("click", ev => {
      if (ev.target !== panel) return;
      const r=panel.getBoundingClientRect();
      if (ev.clientX<r.left || ev.clientX>r.right || ev.clientY<r.top || ev.clientY>r.bottom) panel.close();
    });
  }

  // The visual reel runs on a monotonic clock. Local audio uses the audio device clock.
  function mix() {
    if (!ctx) return;
    const at = ctx.currentTime;
    bass.gain.setTargetAtTime(state.bass,at,.02);
    treble.gain.setTargetAtTime(state.treble,at,.02);
    gain.gain.setTargetAtTime((state.volume/100)**1.4,at,.014);
  }
  function connect() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 230;
    treble = ctx.createBiquadFilter();
    treble.type = "highshelf";
    treble.frequency.value = 4200;
    gain = ctx.createGain();
    const safety = ctx.createDynamicsCompressor();
    safety.threshold.value = -7;
    safety.knee.value = 5;
    safety.ratio.value = 10;
    bass.connect(treble).connect(gain).connect(safety).connect(ctx.destination);
    mix();
  }
  function sync() {
    if (!voice) return;
    const start = selected() ? anchor : 0;
    const len = (end ?? duration)-start;
    state.position = start + (from-start+(now()-startedAt)*state.speed) % len;
  }
  function silence() {
    if (!voice) return;
    if (buffer) { voice.stop(); voice.disconnect(); }
    voice = null;
    cancelAnimationFrame(frame);
  }
  function start() {
    silence();
    const lo = selected() ? anchor : 0, hi = end ?? duration;
    if (state.position < lo || state.position >= hi) state.position = lo;
    if (!buffer) {
      from = state.position;
      startedAt = now();
      voice = true;
      frame = requestAnimationFrame(tick);
      return;
    }
    voice = ctx.createBufferSource();
    voice.buffer = buffer;
    voice.loop = true;
    voice.loopStart = lo;
    voice.loopEnd = hi;
    voice.playbackRate.value = state.speed;
    voice.connect(bass);
    from = state.position;
    startedAt = ctx.currentTime;
    voice.start(startedAt,from);
    frame = requestAnimationFrame(tick);
  }
  function pause() {
    ++ticket;
    loading = false;
    sync();
    silence();
    refresh();
  }
  async function toggle() {
    if (playing() || loading) {
      pause();
      hint("已暂停",1200);
      return;
    }
    const id = ++ticket;
    loading = true;
    refresh();
    if (buffer) hint("正在载入…");
    try {
      if (buffer) await ctx.resume();
      if (id !== ticket) return;
      loading = false;
      start();
      refresh();
      hint(buffer ? "播放中" : "作品展示 · 静音",1200);
    } catch {
      if (id !== ticket) return;
      loading = false;
      refresh();
      hint("加载失败，请重试",3500);
    }
  }
  function change(key, v) {
    const [min,max] = limits[key];
    if (key === "speed" && voice) {
      sync();
      from = state.position;
      startedAt = now();
    }
    state[key] = +clamp(v,min,max).toFixed(2);
    if (key === "position") {
      if (selected()) state.position = clamp(state.position,anchor,end-.01);
      if (voice) start();
    } else if (key === "speed") {
      if (voice && buffer) voice.playbackRate.value = state.speed;
    } else mix();
    refresh();
  }
  function mark() {
    sync();
    const pos = Math.min(duration,+state.position.toFixed(2));
    if (selected()) {
      anchor = end = null;
      hint("已取消片段循环",1600);
    } else if (anchor === null) {
      anchor = pos;
      hint("已标记，再选一点",1600);
    } else {
      if (Math.abs(pos-anchor) < .2) {
        hint("两个标记请间隔 0.2 秒",1800);
        $("cutInfo").textContent="请把播放位置移到至少 0.2 秒之外，再次点击标记终点。";
        return;
      }
      end = Math.max(pos,anchor);
      anchor = state.position = Math.min(pos,anchor);
      hint("已选中循环片段",1600);
    }
    if (voice) start();
    refresh();
  }
  function skip() {
    sync();
    const lo = selected() ? anchor : 0;
    const len = (end ?? duration) - lo;
    change("position",lo+(state.position-lo+Math.min(4,len/2))%len);
    hint("跳至 " + clock(state.position),1200);
  }
  function reset() {
    pause();
    anchor = end = null;
    Object.assign(state,defaults);
    mix();
    refresh();
    hint("已复位",1300);
  }
  // User imports are decoded locally; neither the bytes nor the filename leave this tab.
  $("choose").onclick = () => $("file").click();
  let importId=0;
  $("file").onchange = async () => {
    const file=$("file").files[0];
    if(!file) return;
    $("file").value="";
    const id=++importId;
    if(file.size>16*1024*1024){
      $("fileInfo").textContent="请选择 16 MB 以内的音频文件。";
      return;
    }
    $("fileInfo").textContent="正在读取音频…";
    try {
      connect();
      const decoded=await ctx.decodeAudioData(await file.arrayBuffer());
      if (id!==importId) return;
      const length=Math.min(decoded.length,decoded.sampleRate*24);
      if(length<decoded.sampleRate*.25) throw Error("too short");
      const track=ctx.createBuffer(Math.min(2,decoded.numberOfChannels),length,decoded.sampleRate);
      for (let i=0;i<track.numberOfChannels;i++) {
        track.copyToChannel(decoded.getChannelData(i).subarray(0,length),i);
      }
      const channel=track.getChannelData(0);
      const values=Array.from({length:400},(_,i)=>{
        let max=0;
        for(let j=Math.floor(length*i/400);j<length*(i+1)/400;j++) max=Math.max(max,Math.abs(channel[j]));
        return max;
      });
      const peak=Math.max(...values,.001);
      replaceTrack(track,values.map(x=>Math.round(100*x/peak)));
      $("fileInfo").textContent=file.name+" · "+track.duration.toFixed(1)+" 秒 · 仅本地";
      $("restore").hidden=false;
    } catch {
      if(id===importId) $("fileInfo").textContent="无法读取，请选择可播放的 MP3 或 WAV 音频。";
    }
  };
  $("restore").onclick=()=>{
    ++importId;
    replaceTrack(null,demoPeaks);
    $("fileInfo").textContent="在浏览器内试听前 24 秒，不会上传文件。";
    $("restore").hidden=true;
  };
  function replaceTrack(track,values) {
    reset();
    buffer=track;
    peaks=values;
    duration=track?.duration ?? 24;
    $("loadSound").textContent=track ? "换音频" : "导入音频";
    for (const el of fields.slice(1,4)) el.disabled=!track;
    hint(track ? "已载入音频" : "静音展示",1500);
    fields[0].max=duration;
    limits.position[1]=duration;
    for (const el of [$("wheel"),$("timeline")]) el.setAttribute("aria-valuemax",duration);
    lcdBase();
    refresh();
  }
  const actions = { play:toggle, skip, cut:mark, stop:reset };
  for (const [id,action] of Object.entries(actions)) {
    $(id).onclick = action;
    document.querySelector('[data-action="'+id+'"]').onclick = action;
  }
  $("quickPlay").onclick = toggle;
  for (const input of fields) input.oninput = () => change(input.dataset.control,+input.value);
  for (const control of deck.querySelectorAll("[data-tip]")) {
    control.onpointerenter = e => { if (e.pointerType === "mouse") { hover=!buffer && ["bass","treble","volume"].includes(control.id) ? "导入音频后调节" : control.dataset.tip; hint(); } };
    control.onpointerleave = () => { const previous=hover; hover=""; if ($("tip").textContent===previous) hint(); };
  }

  // Translate pointer coordinates back into the skewed LCD and volume track.
  function ratio(el,x,y,vertical) {
    const {a,b,c,d} = new DOMMatrix(getComputedStyle(el).transform);
    const box = el.getBoundingClientRect();
    const u = x-box.left-box.width/2, v = y-box.top-box.height/2;
    const projected = vertical ? (a*v-b*u)/el.offsetHeight : (d*u-c*v)/el.offsetWidth;
    return clamp(.5 + projected/(a*d-b*c),0,1);
  }
  function bind(id,key) {
    const el = $(id);
    const [min,,step]=limits[key];
    const set = value => {
      change(key,value);
      hint((key==="position" ? "定位" : el.getAttribute("aria-label"))+" "+display(key),1000);
    };
    el.addEventListener("pointerdown",e => {
      if (e.button!==0 || !e.isPrimary) return;
      if(!buffer && ["volume","bass","treble"].includes(key)){
        $("mixer").showModal();
        $("choose").focus();
        return;
      }
      el.setPointerCapture(e.pointerId);
      const initial=state[key], rect=el.getBoundingClientRect();
      const angle=p=>Math.atan2(p.clientY-rect.top-rect.height/2,p.clientX-rect.left-rect.width/2);
      let theta=angle(e), jog=initial;
      const move = p => {
        if (p.pointerId !== e.pointerId) return;
        if (id==="timeline") set(duration*ratio(el,p.clientX,p.clientY,false));
        else if (id==="volume") set(Math.round((1-ratio(el,p.clientX,p.clientY,true))*100));
        else if (id==="wheel") {
          const turn=angle(p)-theta;
          jog=clamp(jog+Math.atan2(Math.sin(turn),Math.cos(turn))*6/Math.PI,min,duration);
          theta=angle(p);
          set(jog);
        } else {
          const offset=(e.clientY-p.clientY+p.clientX-e.clientX)/155;
          set(Math.round((initial+offset*(limits[key][1]-min))/step)*step);
        }
      };
      if (id==="timeline" || id==="volume") move(e);
      el.onpointermove=move;
      el.onlostpointercapture=()=>{el.onpointermove=null};
    });
    el.addEventListener("keydown",e=>{
      if (!buffer && ["volume","bass","treble"].includes(key)) {
        if (["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter"," "].includes(e.key)) {
          e.preventDefault();
          $("mixer").showModal();
          $("choose").focus();
        }
        return;
      }
      const increments={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:5,PageDown:-5};
      const delta=increments[e.key];
      if (delta) set(state[key]+delta*step);
      else if (e.key==="Home") set(min);
      else if (e.key==="End") set(limits[key][1]);
      else if (e.key===" " || e.key==="Enter") toggle();
      else return;
      e.preventDefault();
    });
  }
  for (const id of ["timeline","wheel"]) bind(id,"position");
  for (const id of ["volume","bass","treble","speed"]) bind(id,id);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){ pause(); hint(); }});
  window.addEventListener("pagehide",pause);

  // A decorative waveform for the silent project reel. When an audio file
  // is selected, the actual waveform replaces this placeholder.
  const demoPeaks = Array.from({length:400},(_,i)=>{
    const k=0.5+0.5*Math.cos(i*.065+Math.sin(i*.03)*3.5);
    return (18+78*k**1.2)*(.32+.68*Math.abs(Math.cos(i*i*.41)));
  });
  let peaks = demoPeaks;
  const screen = $("timeline").querySelector("canvas");
  const g=screen.getContext("2d");
  const base=document.createElement("canvas");
  base.width=screen.width;
  base.height=screen.height;
  const b=base.getContext("2d");
  const art = new Image();
  const scale=3;
  g.scale(scale,scale);
  b.scale(scale,scale);
  function lcdBase() {
    b.fillStyle="#0f1214";
    b.fillRect(0,0,290,165);
    b.fillStyle="#1e2225";
    for(let i=0;i<13;i++) b.fillRect(9+i*22.5,14,.55,60);
    for(let j=0;j<5;j++) b.fillRect(9,14+j*15,270,.6);
    b.fillStyle="#62686a";
    for(let i=0;i<49;i++) b.fillRect(9+270*i/48,13,.7,i%4?1.4:3.3);
    b.font="bold 7px monospace";
    b.fillStyle="#a8acaf";
    b.fillText(buffer ? "60KE   /   LOCAL AUDIO" : "60KE   /   WORKS   01—03",8,9);
    b.fillStyle="#162f2d";
    b.fillRect(9,148,270,12);
    for (let i=0;i<peaks.length;i++) {
      const amp = peaks[i]/100;
      const x=9+270*i/peaks.length;
      const h=Math.max(.7,amp**1.85*27);
      b.fillStyle=i%3===0 ? "#aeed83" : "#82cd67";
      b.fillRect(x,44-h,.72,2*h);
      b.fillStyle="#6abf9f";
      b.fillRect(x,154-amp*5,.75,amp*10);
    }
    b.fillStyle="#202326";
    b.fillRect(0,77,290,18);
    b.font="bold 9px monospace";
    b.fillStyle="#d6d4cc";
    b.fillText("◀◀    ▶    ▶▶",9,89);
    b.fillStyle="#646b71";
    b.fillRect(105,85,31,1.4);
    b.fillRect(150,85,31,1.4);
    // Contact strip in the artwork, sampled as miniature video frames.
    for(let i=0;i<6;i++){
      const x=9+45*i, sx=733+(i%5)*45;
      if(art.naturalWidth) b.drawImage(art,sx,254-(sx-730)*.083,40,16,x,100,43.8,22);
      else { b.fillStyle="#39464f"; b.fillRect(x,100,43.8,22); }
    }
    const blocks=[[0,30],[32,96],[98,155],[157,226],[228,270]];
    blocks.forEach(([l,r],i)=>{
      b.fillStyle=["#495c7e","#537998","#657e89","#415578","#5a859d"][i];
      b.fillRect(l+9,125,r-l,9);
      if (i%2) { b.fillStyle="#7a6894";b.fillRect(l+16,136,r-l-16,9); }
    });
  }
  function reel(pos) {
    // Three eight-second chapters. The other tracks remain visible for scrubbing.
    const n=Math.min(2,Math.floor(pos/8)), t=pos-8*n;
    const titles=["OpenBridge","韩梅梅","AI 图像编辑器"];
    const notes=["AI  浏览器助手","桌面翻译与截图识字","对话式局部修图"];
    const inks=["#bafa98","#f4dfbb","#a6e6d2"];
    g.save();
    g.fillStyle="#0b1011ef";
    g.fillRect(0,0,290,94);
    g.fillStyle=inks[n];
    g.font="bold 8px monospace";
    g.fillText("0"+(n+1)+"   /   03",12,13);
    g.fillStyle="#bcc7c9";
    g.fillText("60KE   SHOWREEL",197,13);
    if(n<2&&art.naturalWidth) g.drawImage(art,49,n===0?636:755,100,100,10,22,56,56);
    if(n===2&&editor.naturalWidth) g.drawImage(editor,505,239,563,430,9,25,66,50);
    g.fillStyle="#f9f8f3";
    g.font="bold 21px sans-serif";
    g.fillText(titles[n],82,46);
    g.font="12px sans-serif";
    g.fillStyle=inks[n];
    g.fillText(notes[n],83,67);
    for(let i=0;i<65;i++){
      const x=10+i*4.2;
      const y=2+Math.abs(3*Math.sin(i*.72+pos*6)+1.7*Math.sin(i*.3-pos*3));
      g.fillStyle=i<65*t/8 ? inks[n]:"#364445";
      g.fillRect(x,85-y/2,2.8,y);
    }
    g.restore();
  }
  function paint() {
    g.drawImage(base,0,0,290,165);
    const x = pos => 9+270*pos/duration;
    const pos=state.position, cursor=x(pos);
    g.fillStyle="#c5d2c7";
    g.font="bold 8.3px monospace";
    g.fillText(clock(pos)+" / "+clock(duration),211,9);
    if (anchor!==null) {
      g.fillStyle="#ff994338";
      if (selected()) g.fillRect(x(anchor),13,x(end)-x(anchor),147);
      g.fillStyle="#ffc88d";
      for(const mark of [anchor,end]) if(mark!==null) g.fillRect(x(mark),13,1.1,147);
    }
    const onReel = !buffer && (playing() || pos>0 || anchor!==null);
    if (onReel) reel(pos);
    g.fillStyle="#fc8b29";
    g.fillRect(cursor-.65,onReel?97:12,1.3,onReel?64:149);
    g.fillRect(cursor-2,onReel?97:12,4,4);
    const amp=peaks[Math.min(peaks.length-1, Math.floor(peaks.length*pos/duration))];
    if (!onReel) for(let j=0;j<14;j++){
      g.fillStyle=(playing()&&amp/100*14>j) ? (j<11?"#acef89":"#ffac54") : "#475051";
      g.fillRect(210+j*5,84,3.9,3);
    }
    if ($("mixer").open || !playing()) monitor.drawImage(screen,0,0);
  }
  function progress(){
    const t=state.position;
    $("wheel").style.setProperty("--angle",t*30+"deg");
    $("counter").textContent=clock(t)+" / "+clock(duration);
    for(const el of [$("wheel"),$("timeline")]){
      el.setAttribute("aria-valuenow",t.toFixed(2));
      el.setAttribute("aria-valuetext",clock(t));
    }
    const input=fields[0];
    input.value=t;
    input.nextElementSibling.value=clock(t);
    paint();
  }
  function refresh(){
    const active=loading||playing();
    deck.classList.toggle("playing",active);
    playLabel.textContent=loading?"取消":playing()?"暂停":"播放";
    for (const el of [$("play"),$("quickPlay")]) el.setAttribute("aria-label",playLabel.textContent);
    cutLabel.textContent=selected()?"取消循环":anchor===null?"标记起点":"标记终点";
    $("cut").classList.toggle("marked",anchor!==null);
    $("cut").setAttribute("aria-label",cutLabel.textContent);
    $("cut").dataset.tip="剪刀 · "+cutLabel.textContent;
    $("cutInfo").textContent=selected() ? "循环区间 "+anchor.toFixed(2)+"s – "+end.toFixed(2)+"s，点击取消循环可恢复整段播放。" :
      anchor!==null ? "已在 "+anchor.toFixed(2)+"s 标记。拖动位置后标记另一端。" : "用剪刀依次标记起点与终点，再次点击取消片段循环。";
    for(const input of fields.slice(1)){
      const key=input.dataset.control;
      input.value=state[key];
      input.nextElementSibling.value=display(key);
      $(key).setAttribute("aria-valuenow",state[key]);
      $(key).setAttribute("aria-valuetext",display(key));
      const [min,max]=limits[key];
      $(key).style.setProperty("--angle",((state[key]-min)/(max-min)-.5)*255+"deg");
    }
    $("volume").style.setProperty("--fader",90-state.volume*.8+"%");
    progress();
  }
  function tick(){
    if(!playing())return;
    sync();
    progress();
    frame=requestAnimationFrame(tick);
  }
  for (const el of fields.slice(1,4)) el.disabled=true;
  art.onload=()=>{lcdBase();paint();};
  art.src="/studio/studio.webp";
  lcdBase();
  refresh();
})();
