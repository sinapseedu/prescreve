
const id=key=>document.getElementById(key);
const cases={
 vf:{context:"Adulto inconsciente, em gasping e sem pulso central detectável. A equipe iniciou RCP.",shape:"vf",answer:"shock",label:"Fibrilação ventricular",note:"Atividade caótica sem QRS organizados. Na PCR, FV é ritmo chocável. Desfibrile assim que possível e retome as compressões imediatamente."},
 pvt:{context:"Adulto inconsciente, sem respiração normal e sem pulso central. A equipe iniciou RCP.",shape:"wide",answer:"shock",label:"Taquicardia ventricular sem pulso",note:"QRS largos e regulares sem pulso. Na PCR, TV sem pulso é ritmo chocável. Desfibrile e retome a RCP."},
 pea:{context:"Adulto inconsciente, sem respiração normal e sem pulso central, embora o monitor mostre atividade organizada.",shape:"organized",answer:"nonshock",label:"Atividade elétrica sem pulso (AESP)",note:"O monitor mostra atividade elétrica organizada, mas a avaliação clínica confirma ausência de pulso. AESP é não chocável. Priorize RCP, adrenalina conforme protocolo e busca de causas reversíveis."},
 asystole:{context:"Adulto em PCR. Durante a análise, a conexão e o ganho foram conferidos e o padrão foi confirmado em outra derivação.",shape:"flat",answer:"nonshock",label:"Assistolia",note:"Não há atividade ventricular no traçado. A assistolia confirmada não é chocável. Priorize RCP, adrenalina conforme protocolo e causas reversíveis."},
 vt:{context:"Adulto com pulso, taquicardia persistente, hipotensão e confusão de início recente. A equipe atribui a instabilidade à arritmia.",shape:"wide",answer:"sync",label:"Taquicardia regular de QRS largo com pulso e instabilidade",note:"O traçado é compatível com TV monomórfica. Neste cenário com pulso e instabilidade atribuída à arritmia, a prioridade é cardioversão sincronizada."},
 brady:{context:"Adulto com pulso, hipotensão e alteração aguda da consciência. A frequência ventricular está em torno de 35 bpm.",shape:"brady",answer:"bradycare",label:"Bradicardia com comprometimento cardiopulmonar",note:"Há P e QRS em cadências independentes neste modelo de BAV total. Avalie suporte e causas reversíveis e acione o protocolo de bradicardia sintomática, com preparo para estimulação conforme o cenário."},
 st:{context:"Adulto com pulso e dor torácica opressiva persistente. O ECG de 12 derivações mostra supra em DII, DIII e aVF e alteração recíproca em aVL. O recorte mostra DII.",shape:"st",answer:"reperfusion",label:"Suspeita de IAM com supra inferior",note:"Sintomas isquêmicos e supra em derivações inferiores contíguas indicam acionar o fluxo de reperfusão conforme protocolo. A troponina não deve atrasar esse fluxo."}
};
const duration=6000,base=96,xAt=t=>18+t/4;
const choice=id("case"), canvas=id("trace"), ctx=canvas.getContext("2d"), animation=id("animate");
let frame,sweep;
function wave(t,start,width,height){
 return t<=start||t>=start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
function signal(t,shape){
 if(shape==="flat")return 0;
 if(shape==="vf"){
  const s=t/1000;
  return (.54+.16*Math.sin(2*Math.PI*.86*s))*Math.sin(2*Math.PI*(4.6*s+.32*Math.sin(2*Math.PI*.71*s)))+.14*Math.sin(2*Math.PI*8.8*s);
 }
 if(shape==="wide"){
  const phase=t%345;
  return wave(phase,65,105,.83)+wave(phase,150,70,-.24)+wave(phase,230,102,-.19);
 }
 if(shape==="brady"){
  const p=(t+50)%740,q=t%1710;
  return wave(p,140,85,.12)+wave(q,390,120,.76)+wave(q,490,57,-.25)+wave(q,590,177,-.23);
 }
 const phase=t%850;
 const p=wave(phase,90,85,.12);
 const qrs=wave(phase,246,17,-.1)+wave(phase,263,29,.81)+wave(phase,292,38,-.19);
 const st=shape==="st"&&phase>=313&&phase<640?.19*Math.min(1,(phase-313)/17,(640-phase)/140):0;
 return p+qrs+st+wave(phase,429,198,.23);
}
function line(x,y,a,b,color,width=1){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 const d=cases[choice.value];
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=150;i++)line(xAt(i*40),16,xAt(i*40),166,i%5?"#f1d6dc":"#e2a6b3");
 for(let i=-8;i<=7;i++)line(18,base+i*10,xAt(duration),base+i*10,i%5?"#f1d6dc":"#e2a6b3");
 ctx.beginPath();ctx.moveTo(18,base-80*signal(0,d.shape));
 for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),base-80*signal(t,d.shape));
 ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 if(sweep!==undefined)line(xAt(sweep),16,xAt(sweep),166,"#007d83",2);
}
function reset(){
 id("context").textContent=cases[choice.value].context;id("response").value="";id("result").textContent="";draw();
}
choice.addEventListener("change",reset);
function reveal(prefix){
 const data=cases[choice.value];id("result").textContent=prefix+data.label+". "+data.note;
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
 event.preventDefault();reveal(id("response").value===cases[choice.value].answer?"Correto. ":"Revise. ");
});
animation.addEventListener("click",()=>{
 if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;animation.setAttribute("aria-pressed","false");animation.textContent="Animar varredura";draw();return;}
 const start=performance.now();
 function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animation.setAttribute("aria-pressed","true");animation.textContent="Pausar varredura";
});
reset();
