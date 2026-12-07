
const id = name => document.getElementById(name);
const examples = {
  usual:{rate:75, gaps:[800], label:"Ritmo sinusal na faixa habitual", answer:"habitual"},
  slow:{rate:45, gaps:[1333], label:"Bradicardia sinusal", answer:"bradi"},
  fast:{rate:120, gaps:[500], label:"Taquicardia sinusal", answer:"taqui"},
  variable:{gaps:[920,850,750,710,750,850,920,850],label:"Arritmia sinusal com variação fásica dos intervalos PP",answer:"arritmia"}
};
const end = 6000;
const baseline = 100;
const canvas = id("strip");
const ctx = canvas.getContext("2d");
const selector = id("pattern");
const pToggle = id("show-p");
const animation = id("animate");
const result = id("result");
const xAt = t => 12 + t/4;
const pOffset = 151;
let frame;
let sweep;

function sequence(gaps) {
  const beats = [360];
  for(let i=0; beats[i]+gaps[i%gaps.length]<end; i++) {
    beats.push(beats[i]+gaps[i%gaps.length]);
  }
  return beats;
}
function wave(t,start,stop,amplitude) {
  return t < start || t > stop ? 0 : amplitude*Math.sin(Math.PI*(t-start)/(stop-start))**2;
}
function signal(t) {
  return wave(t,-198,-104,.13)+wave(t,-38,-18,-.08)+wave(t,-18,18,.9)
    +wave(t,18,42,-.18)+wave(t,100,288,.25);
}
function line(a,b,c,d,color,width=1) {
  ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();
}
function draw() {
  const beats=sequence(examples[selector.value].gaps);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=150;i++) line(xAt(i*40),22,xAt(i*40),150,i%5?"#f0d7dc":"#e2a6b3");
  for(let i=-7;i<=5;i++) line(12,baseline+i*10,xAt(end),baseline+i*10,i%5?"#f0d7dc":"#e2a6b3");
  ctx.fillStyle="#19334b";ctx.font="13px system-ui";
  for(let s=0;s<=6;s++) ctx.fillText(s+" s",xAt(s*1000)-1,17);
  ctx.beginPath();ctx.strokeStyle="#092c50";ctx.lineWidth=2;
  ctx.moveTo(12,baseline);
  let index=0;
  for(let time=2;time<=end;time+=2) {
    if(index<beats.length-1 && time>beats[index]+288) index++;
    ctx.lineTo(xAt(time),baseline-80*signal(time-beats[index]));
  }
  ctx.stroke();
  if(pToggle.getAttribute("aria-pressed")==="true") {
    for(const beat of beats) {
      const x=xAt(beat-pOffset);
      line(x,45,x,140,"#6953b5",2);
      ctx.fillStyle="#3f2e80";ctx.fillText("P",x+3,45);
    }
  }
  if(sweep!==undefined) line(xAt(sweep),22,xAt(sweep),150,"#007d83",2);
}
function reference(example) {
  const rate=example.rate ? " · "+example.rate+" bpm" : "";
  const pp=example.gaps.length===1 ? "PP constante de aproximadamente "+example.gaps[0]+" ms." : "PP varia de 710 a 920 ms, com encurtamento e alongamento graduais.";
  return example.label+rate+". "+pp+" P positiva em DII, com um QRS após cada P neste exemplo.";
}
selector.addEventListener("change",()=>{
  id("response").value="";
  result.textContent="";
  draw();
});
pToggle.addEventListener("click",()=>{
  pToggle.setAttribute("aria-pressed",String(pToggle.getAttribute("aria-pressed")!=="true"));
  draw();
});
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();
  const example=examples[selector.value];
  result.textContent=(id("response").value===example.answer?"Correto. ":"Revise. ")+reference(example);
});
id("reveal").addEventListener("click",()=>{result.textContent=reference(examples[selector.value]);});
animation.addEventListener("click",()=>{
  if(frame!==undefined){
    cancelAnimationFrame(frame);frame=undefined;sweep=undefined;
    animation.setAttribute("aria-pressed","false");animation.textContent="Animar varredura";draw();
    return;
  }
  const start=performance.now();
  function step(now){sweep=(now-start)%end;draw();frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);
  animation.setAttribute("aria-pressed","true");animation.textContent="Pausar varredura";
});
draw();
