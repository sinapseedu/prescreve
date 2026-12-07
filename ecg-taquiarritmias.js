
const id = key => document.getElementById(key);
const examples = {
  sinus:{gap:[500],width:84,name:"Taquicardia sinusal",note:"QRS estreito e regular a 120 bpm, precedido por P discreta e positiva com PR constante. A origem sinusal deve ser confirmada nas demais derivações."},
  reentry:{gap:[330],width:84,name:"TSV regular de QRS estreito",note:"Cerca de 182 bpm, RR regular e P pouco evidente. O cenário é compatível com reentrada, mas a tira isolada não determina o circuito."},
  flutter:{gap:[400],width:84,name:"Flutter atrial com condução AV 2:1",note:"Atividade atrial a 300/min com ondas F negativas em DII. A resposta ventricular é de 150 bpm. Uma onda F de cada par pode ficar encoberta pelo QRS."},
  af:{gap:[390,525,355,495,620,385,460,345,550,410,480,360,260],width:84,name:"Fibrilação atrial com resposta ventricular elevada",note:"O RR é irregularmente irregular e não há ondas P distintas. Há 14 complexos QRS em seis segundos, estimando 140 bpm nessa janela."},
  vt:{gap:[360],width:160,name:"Taquicardia ventricular monomórfica",note:"QRS de 160 ms e morfologia constante, com frequência de cerca de 167 bpm. As ondas P seguem uma cadência própria neste cenário, sugerindo dissociação AV."}
};
const duration=6000, baseline=112, xAt=ms=>20+ms/4;
const selector=id("pattern"), canvas=id("strip"), ctx=canvas.getContext("2d");
const mark=id("mark"), animation=id("animate");
let frame,sweep;
function sequence(gaps){
  const beats=[280];
  for(let i=0; beats[i]+gaps[i%gaps.length]<duration; i++) beats.push(beats[i]+gaps[i%gaps.length]);
  return beats;
}
function wave(t,start,width,amplitude){
  if(t<=start||t>=start+width)return 0;
  return amplitude*Math.sin(Math.PI*(t-start)/width)**2;
}
function complex(t,width){
  if(width===160)return wave(t,0,118,.93)+wave(t,102,58,-.42)+wave(t,162,146,-.24);
  return wave(t,0,17,-.08)+wave(t,17,29,.83)+wave(t,46,38,-.16)+wave(t,115,135,.20);
}
function voltage(time,beats,key){
  let value=0;
  if(key==="flutter"){
    const phase=((time-280+2000)%200)/200;
    value=phase<.78 ? -.19*phase/.78 : -.19*(1-phase)/.22;
  }
  if(key==="af"){
    const t=time/1000;
    value=.021*Math.sin(2*Math.PI*6.7*t)+.014*Math.sin(2*Math.PI*8.2*t+.4);
  }
  if(key==="vt"){
    for(let start=100;start<duration;start+=770)value+=wave(time,start,88,.11);
  }
  for(const beat of beats){
    const t=time-beat;
    value+=complex(t,examples[key].width);
    if(key==="sinus")value+=wave(t,-152,77,.15);
    if(key==="reentry")value+=wave(t,65,24,-.055);
  }
  return value;
}
function line(x,y,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
  const key=selector.value, beats=sequence(examples[key].gap);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=150;i++)line(xAt(i*40),22,xAt(i*40),162,i%5?"#f1d6dc":"#e2a6b3");
  for(let i=-9;i<=5;i++)line(20,baseline+10*i,xAt(duration),baseline+10*i,i%5?"#f1d6dc":"#e2a6b3");
  ctx.fillStyle="#092c50";ctx.font="12px system-ui";
  for(let s=0;s<=6;s++)ctx.fillText(s+" s",xAt(s*1000)-4,17);
  if(mark.getAttribute("aria-pressed")==="true"){
    ctx.fillStyle="#baa5ea66";
    for(const q of beats)ctx.fillRect(xAt(q),22,examples[key].width/4,140);
  }
  ctx.beginPath();ctx.moveTo(20,baseline-voltage(0,beats,key)*100);
  for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t,beats,key)*100);
  ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
  if(sweep!==undefined)line(xAt(sweep),22,xAt(sweep),162,"#007d83",2);
}
function setMark(show){
  mark.setAttribute("aria-pressed",String(show));
  id("measurement").textContent=show?"QRS de "+examples[selector.value].width+" ms no modelo.":"";
  draw();
}
selector.addEventListener("change",()=>{
  id("response").value="";id("result").textContent="";setMark(false);
});
mark.addEventListener("click",()=>setMark(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
  const example=examples[selector.value];
  id("result").textContent=prefix+example.name+". "+example.note;
  setMark(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();reveal(id("response").value===selector.value?"Correto. ":"Revise. ");
});
animation.addEventListener("click",()=>{
  if(frame!==undefined){
    cancelAnimationFrame(frame);frame=undefined;sweep=undefined;
    animation.setAttribute("aria-pressed","false");animation.textContent="Animar varredura";draw();return;
  }
  const start=performance.now();
  function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);animation.setAttribute("aria-pressed","true");animation.textContent="Pausar varredura";
});
draw();
