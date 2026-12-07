
const id=key=>document.getElementById(key);
const regular=[400,1400,2400,3400,4400,5400];
const events=(times,kind)=>times.map(t=>({t,kind}));
const paced=times=>events(times,"paced");
const cases={
 ventricular:{spikes:events(regular,"V"),beats:paced(regular.map(t=>t+6)),name:"Estimulação ventricular com captura",note:"Cada espícula ventricular é seguida de QRS estimulado, largo neste modelo."},
 dual:{spikes:[...events(regular,"A"),...events(regular.map(t=>t+170),"V")],atrial:regular.map(t=>t+6),beats:paced(regular.map(t=>t+176)),name:"Estimulação atrial e ventricular com captura",note:"A primeira espícula é seguida de P. Após 170 ms, a espícula ventricular é seguida de QRS. O ECG mostra as duas câmaras estimuladas; o modo programado é confirmado na leitura do dispositivo."},
 loss:{spikes:events(regular,"V"),beats:paced([406,1406,3406,4406,5406]),name:"Perda intermitente de captura ventricular",note:"A espícula em 2,4 s não é seguida de QRS. O estímulo ocorreu, mas não houve despolarização ventricular visível."},
 under:{spikes:events(regular,"V"),beats:[...paced(regular.map(t=>t+6)),...events([3070],"native")],name:"Padrão sugestivo de subsensibilidade ventricular",note:"O QRS espontâneo em 3,07 s não reinicia o ciclo aparente: há uma espícula em 3,4 s, antes dos 1.000 ms esperados neste cenário de estimulação por demanda. Confirme com a interrogação do dispositivo."},
 over:{spikes:events([400,1400,4400,5400],"V"),beats:paced([406,1406,4406,5406]),noise:[2120,2960,3800],name:"Pausa sem espícula, compatível com inibição por sobressensibilidade",note:"Há sinais de ruído durante a pausa e ausência das espículas esperadas. Sobressensibilidade é uma hipótese. A tira isolada não distingue com segurança inibição, falha de saída e comportamento programado."},
 demand:{spikes:events([400,1400,4080,5080],"V"),beats:[...paced([406,1406,4086,5086]),...events([2230,3080],"native")],name:"Inibição apropriada por batimentos próprios",note:"Os QRS espontâneos em 2,23 e 3,08 s são mais frequentes que o limite inferior programado neste cenário (60 bpm). A estimulação volta 1.000 ms após o último QRS próprio."}
};
const duration=6000,base=114,xAt=t=>20+t/4;
const chooser=id("pattern"),canvas=id("trace"),ctx=canvas.getContext("2d"), mark=id("mark"),animate=id("animate");
let frame,sweep;
function wave(t,start,width,height){
 return t<=start||t>=start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
function signal(t,d){
 let value=0;
 for(const p of d.atrial??[])value+=wave(t,p,84,.13);
 for(const {t:onset,kind} of d.beats){
  const delta=t-onset;
  value+=kind==="paced"?wave(delta,0,102,.76)+wave(delta,90,65,-.38)+wave(delta,199,150,-.23)
   :wave(delta,-155,79,.1)+wave(delta,0,48,.82)+wave(delta,48,36,-.15)+wave(delta,130,151,.22);
 }
 for(const n of d.noise??[]){
  const delta=t-n;
  if(delta>=0&&delta<64)value+=.052*Math.sin(delta*1.04)*Math.sin(Math.PI*delta/64);
 }
 return value;
}
function line(x,y,a,b,color,width=1){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 const d=cases[chooser.value];
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=150;i++)line(xAt(i*40),24,xAt(i*40),164,i%5?"#f1d6dc":"#e2a6b3");
 for(let i=-9;i<=5;i++)line(20,base+10*i,xAt(duration),base+10*i,i%5?"#f1d6dc":"#e2a6b3");
 ctx.fillStyle="#092c50";ctx.font="12px system-ui";
 for(let s=0;s<=6;s++)ctx.fillText(s+" s",xAt(s*1000),17);
 ctx.beginPath();ctx.moveTo(20,base);
 for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),base-signal(t,d)*100);
 ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 const show=mark.getAttribute("aria-pressed")==="true";
 for(const spike of d.spikes){
  const x=xAt(spike.t),y=base-signal(spike.t,d)*100;
  line(x,y+2,x,y-50,show?"#6953b5":"#092c50",2);
  if(show){ctx.fillStyle="#382477";ctx.fillText(spike.kind,x+4,y-45);}
 }
 if(sweep!==undefined)line(xAt(sweep),24,xAt(sweep),164,"#007d83",2);
}
function decorate(on){
 mark.setAttribute("aria-pressed",String(on));
 id("legend").textContent=on?"A marca a espícula atrial. V marca a espícula ventricular.":"";
 draw();
}
chooser.addEventListener("change",()=>{id("response").value="";id("result").textContent="";decorate(false);});
mark.addEventListener("click",()=>decorate(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
 const d=cases[chooser.value];id("result").textContent=prefix+d.name+". "+d.note;decorate(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{event.preventDefault();reveal(id("response").value===chooser.value?"Correto. ":"Revise. ");});
animate.addEventListener("click",()=>{
 if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;}
 const start=performance.now();
 function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
draw();
