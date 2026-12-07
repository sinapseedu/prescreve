
const id=key=>document.getElementById(key);
const examples={
 born:{gaps:[440],qrs:60,axis:"+120°",leads:[["V1",.73,.20,.21],["V6",.28,.49,.24]],p:true,answer:"first",name:"Padrão neonatal inicial",note:"Com 24 horas de vida, R dominante e T positiva em V1 podem ser fisiológicas. O eixo à direita acompanha o predomínio ventricular direito neonatal."},
 week:{gaps:[450],qrs:62,axis:"+110°",leads:[["V1",.66,.26,-.20],["V6",.39,.38,.24]],p:true,answer:"transition",name:"Transição neonatal da onda T",note:"Aos 10 dias, a T negativa em V1 é compatível com a inversão esperada nas precordiais direitas. O predomínio ventricular direito ainda pode ocorrer."},
 child:{gaps:[690],qrs:74,axis:"+60°",leads:[["V1",.27,.67,-.20],["V6",.77,.14,.28]],p:true,answer:"juvenile",name:"Padrão juvenil de repolarização",note:"Aos 7 anos, T negativa em V1 com T positiva lateral pode ser um padrão juvenil. Confira as demais derivações e o contexto."},
 persistent:{gaps:[440],qrs:62,axis:"+128°",leads:[["V1",.88,.14,.28],["V6",.28,.62,.23]],p:true,answer:"review",name:"Onda T positiva persistente em V1",note:"Aos 20 dias, T positiva em V1 merece revisão do posicionamento e avaliação clínica, sobretudo se acompanhada de voltagens direitas aumentadas para a idade."},
 sinus:{gaps:[370,334,360,385,344,352,382,358,370,348,373],qrs:64,leads:[["DII",.72,.16,.20]],p:true,answer:"sinus",name:"Taquicardia sinusal provável",note:"No cenário febril há ondas P antes do QRS, intervalo RR variável e frequência aproximada de 165 bpm."},
 svt:{gaps:[250],qrs:64,leads:[["DII",.74,.16,.18]],p:false,answer:"svt",name:"Taquicardia supraventricular provável",note:"Em lactente com início abrupto, RR fixo a 250 ms (240 bpm), QRS estreito e P não identificável favorecem TSV. A frequência isolada não determina o mecanismo."}
};
const duration=3200, xAt=t=>20+t/4;
const picker=id("pattern"), canvas=id("trace"), ctx=canvas.getContext("2d"), mark=id("mark"), animate=id("animate");
let frame,sweep;
function sequence(gaps){
 const beats=[220];
 for(let i=0;beats[i]+gaps[i%gaps.length]<duration;i++)beats.push(beats[i]+gaps[i%gaps.length]);
 return beats;
}
function wave(t,start,width,height){
 return t<=start||t>=start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,lead,d){
 const [,r,s,tw]=lead,w=d.qrs;
 const p=d.p?wave(t,-125,65,.105):0;
 return p+wave(t,0,w*.57,r)+wave(t,w*.57,w*.43,-s)+wave(t,w+42,d.p?142:122,tw);
}
function line(x,y,a,b,color,width=1){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 const d=examples[picker.value],beats=sequence(d.gaps),bottom=12+d.leads.length*134;
 if(canvas.height!==bottom+12) canvas.height=bottom+12;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=80;i++)line(xAt(i*40),12,xAt(i*40),bottom,i%5?"#f1d6dc":"#e2a6b3");
 for(let y=12;y<=bottom;y+=10)line(20,y,xAt(duration),y,(y-12)%50?"#f1d6dc":"#e2a6b3");
 d.leads.forEach((lead,index)=>{
  const base=93+index*134;
  ctx.fillStyle="#092c50";ctx.font="bold 13px system-ui";ctx.fillText(lead[0],24,base-48);
  if(mark.getAttribute("aria-pressed")==="true"){
   ctx.fillStyle="#baa5ea66";
   for(const q of beats){
    ctx.fillRect(xAt(q),base-61,d.qrs/4,114);
    if(d.p)line(xAt(q-125),base-27,xAt(q-125),base+11,"#6953b5");
   }
  }
  ctx.beginPath();ctx.moveTo(20,base);
  for(let t=2;t<=duration;t+=2){
   let signal=0;
   for(const q of beats)signal+=voltage(t-q,lead,d);
   ctx.lineTo(xAt(t),base-75*signal);
  }
  ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 });
 if(sweep!==undefined)line(xAt(sweep),12,xAt(sweep),bottom,"#007d83",2);
}
function decorate(on){
 const d=examples[picker.value], mean=d.gaps.reduce((a,b)=>a+b,0)/d.gaps.length;
 mark.setAttribute("aria-pressed",String(on));
 id("measurement").textContent=on?"FC aproximada: "+Math.round(60000/mean)+" bpm · QRS "+d.qrs+" ms"+(d.axis?" · eixo do cenário "+d.axis:"")+".":"";
 draw();
}
picker.addEventListener("change",()=>{id("response").value="";id("result").textContent="";id("context").textContent=contexts[picker.value];decorate(false);});
mark.addEventListener("click",()=>decorate(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
 const d=examples[picker.value];
 id("result").textContent=prefix+d.name+". "+d.note;decorate(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
 event.preventDefault();reveal(id("response").value===examples[picker.value].answer?"Correto. ":"Revise. ");
});
animate.addEventListener("click",()=>{
 if(frame!==undefined){
  cancelAnimationFrame(frame);frame=undefined;sweep=undefined;
  animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;
 }
 const start=performance.now();
 function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
const contexts={
 born:"Recém-nascido a termo, 24 horas de vida, clinicamente bem.",
 week:"Recém-nascido a termo, 10 dias de vida, clinicamente bem.",
 child:"Criança de 7 anos, assintomática, em ECG de rotina.",
 persistent:"Recém-nascido a termo, 20 dias de vida, com sopro à ausculta.",
 sinus:"Lactente de 7 meses, febril e choroso, com aceleração gradual da frequência.",
 svt:"Lactente de 4 meses com início abrupto de taquicardia."
};
id("context").textContent=contexts[picker.value];
draw();
