
const id=key=>document.getElementById(key);
const fields=[["tech","Técnica e qualidade"],["rhythm","Ritmo e frequência"],["atrial","Onda P e condução AV"],["axis","Eixos"],["qrs","Complexo QRS"],["st","Repolarização"],["conclusion","Conclusão"]];
const cases={
 normal:{pr:160,story:"Adulto assintomático, ECG de rotina a 25 mm/s e 10 mm/mV, sem artefato relevante. P sinusais nas derivações dos membros; eixos de P, QRS e T respectivamente +55°, +60° e +45°. QRS estreito, voltagem e progressão de R habituais, sem alterações significativas de ST–T no ECG completo.",model:"Descrição: ECG a 25 mm/s e 10 mm/mV. Ritmo sinusal regular a 75 bpm, condução 1:1 e PR de 160 ms. Eixos de P, QRS e T de +55°, +60° e +45°. QRS de 80 ms, voltagem e progressão de R habituais. ST–T sem alterações significativas. QT de 380 ms, QTc de Bazett de 425 ms, sem U evidente. Conclusão: ritmo sinusal, sem alterações eletrocardiográficas significativas no cenário."},
 av:{pr:240,story:"Adulto assintomático, ECG a 25 mm/s e 10 mm/mV, sem artefato relevante. P sinusais nas derivações dos membros; eixos de P, QRS e T de +50°, +45° e +40°. QRS estreito, voltagem e progressão de R habituais, sem alterações significativas de ST–T no ECG completo.",model:"Descrição: ritmo sinusal regular a 75 bpm, condução AV 1:1 e PR constante de 240 ms. Eixos de P, QRS e T de +50°, +45° e +40°. QRS de 80 ms, voltagem e progressão de R habituais. ST–T sem alterações significativas. QT de 380 ms, QTc de Bazett de 425 ms, sem U evidente. Registro a 25 mm/s e 10 mm/mV. Conclusão: bloqueio atrioventricular de primeiro grau."},
 af:{story:"Adulto com palpitações e pulso irregular. ECG de 12 derivações a 25 mm/s e 10 mm/mV, sem artefato relevante, sem P repetitivas. Eixo de QRS +55° e eixo da T +40°. QRS estreito, voltagem e progressão de R habituais, sem alterações significativas de ST–T no ECG completo. Conte os complexos nos seis segundos mostrados.",model:"Descrição: ECG a 25 mm/s e 10 mm/mV. RR irregularmente irregular, sem P identificáveis. Frequência ventricular estimada em 120 bpm (12 QRS em seis segundos). Eixo da P e PR não mensuráveis. QRS de 80 ms com eixo de +55°, voltagem e progressão de R habituais. Eixo da T +40°, sem alterações significativas de ST–T. QTc não informado neste exercício devido à variabilidade de RR. Conclusão: fibrilação atrial com resposta ventricular elevada."}
};
const picker=id("case"),form=id("report"),canvas=id("trace"),ctx=canvas.getContext("2d"),animate=id("animate");
const duration=6000,baseline=97,xAt=t=>24+t/8;
const drafts=new Map();
const regular=Array.from({length:8},(_,i)=>290+800*i);
const irregular=[280,710,1240,1600,2180,2680,3070,3610,4025,4520,5080,5650];
let current=picker.value,frame,sweep;
const field=key=>form.elements.namedItem(key);
function wave(t,start,width,h){
 return t<=start||t>=start+width?0:h*Math.sin(Math.PI*(t-start)/width)**2;
}
function signal(t,key){
 const af=key==="af",qrs=af?irregular:regular,pr=cases[key].pr;
 let v=af?.024*Math.sin(t*.047)+.012*Math.sin(t*.059):0;
 for(const q of qrs){
  v+=wave(t,q,14,-.09)+wave(t,q+14,31,.88)+wave(t,q+45,35,-.21)+wave(t,q+200,180,.27);
  if(!af)v+=wave(t,q-pr,84,.125);
 }
 return v;
}
function line(x,y,a,b,color){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
}
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=150;i++)line(xAt(i*40),22,xAt(i*40),152,i%5?"#f1d6dc":"#e2a6b3");
 for(let i=-15;i<=11;i++)line(24,baseline+i*5,xAt(duration),baseline+i*5,i%5?"#f1d6dc":"#e2a6b3");
 ctx.font="12px system-ui";ctx.fillStyle="#092c50";
 for(let s=0;s<=6;s++)ctx.fillText(s+" s",xAt(s*1000),16);
 ctx.beginPath();ctx.moveTo(24,baseline-signal(0,current)*50);
 for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),baseline-signal(t,current)*50);
 ctx.strokeStyle="#092c50";ctx.lineWidth=1.65;ctx.stroke();
 if(sweep!==undefined)line(xAt(sweep),22,xAt(sweep),152,"#007d83");
}
function readFields(){return fields.map(([key])=>field(key).value);}
function invalidate(){
 id("draft").hidden=true;id("output").textContent="";id("notice").textContent="";
}
function render(){
 const d=cases[current],saved=drafts.get(current)??[];
 id("context").textContent=d.story;id("model").textContent=d.model;id("answer").open=false;
 fields.forEach(([key],i)=>{field(key).value=saved[i]??"";});
 invalidate();draw();
}
picker.addEventListener("change",()=>{
 drafts.set(current,readFields());current=picker.value;render();
});
form.addEventListener("input",invalidate);
form.addEventListener("reset",()=>{drafts.delete(current);invalidate();});
function createReport(values){
 const cleaned=values.map(value=>value.trim());
 if(cleaned.every(value=>!value))return "";
 const description=fields.slice(0,-1).flatMap(([,label],i)=>cleaned[i]?[label+": "+cleaned[i]]:[]);
 const missing=fields.filter((_,i)=>!cleaned[i]).map(([,label])=>label.toLowerCase());
 return ["RASCUNHO DIDÁTICO","Descrição",...description,"","Conclusão",
 cleaned.at(-1)||"A preencher.",...(missing.length?["","Campos a revisar: "+missing.join(", ")+"."]:[])].join("\n");
}
form.addEventListener("submit",event=>{
 event.preventDefault();
 const report=createReport(readFields());
 if(!report){id("notice").textContent="Preencha ao menos um campo para montar o rascunho.";return;}
 id("notice").textContent="Rascunho montado. Revise os achados antes de copiar.";
 id("output").textContent=report;id("draft").hidden=false;
});
id("copy").addEventListener("click",async()=>{
 try{
  await navigator.clipboard.writeText(id("output").textContent);
  id("notice").textContent="Rascunho copiado.";
 }catch{
  const range=document.createRange();range.selectNodeContents(id("output"));
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
  id("notice").textContent="Texto selecionado. Use a opção Copiar do navegador.";
 }
});
animate.addEventListener("click",()=>{
 if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;}
 const start=performance.now();
 function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
render();
