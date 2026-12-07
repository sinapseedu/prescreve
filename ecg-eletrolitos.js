
const id=key=>document.getElementById(key);
const cases={
 base:{p:.12,q:240,w:84,t:425,end:630,a:.26,label:"Traçado de referência",note:"P visível, QRS de 84 ms, T sem apiculamento e QT de 390 ms. Use como referência para comparar os demais cenários."},
 high:{p:.12,q:240,w:84,t:408,end:556,a:.66,sharp:true,label:"Padrão de hipercalemia com T apiculada",note:"A T está alta, simétrica e com ápice pontiagudo. O QRS permanece estreito neste exemplo. Uma T alta isolada tem outras causas."},
 conduction:{p:.035,q:332,w:154,t:522,end:662,a:.61,sharp:true,label:"Padrão de hipercalemia com alteração da condução",note:"P de baixa amplitude, PR de 242 ms e QRS de 154 ms, além da T apiculada. O padrão pode indicar gravidade. Confirme o potássio e avalie o contexto com urgência."},
 low:{p:.12,q:240,w:84,t:425,end:604,a:.075,st:-.075,u:[620,150,.24],label:"Padrão de hipocalemia",note:"T de baixa amplitude, segmento ST deprimido e U proeminente. Com T e U separadas, meça o QT até o fim da T. Se houver fusão, uma medida até o fim da U pode confundir QU com QT."},
 hypoca:{p:.12,q:240,w:84,t:556,end:737,a:.26,label:"Padrão de hipocalcemia",note:"O ST é longo e o QT mede 497 ms, com RR de 800 ms. Compare com a referência: o QRS tem a mesma duração, e o início da T está mais tardio."},
 hyperca:{p:.12,q:240,w:84,t:340,end:522,a:.26,label:"Padrão de hipercalcemia",note:"O ST é curto e o QT mede 282 ms, com RR de 800 ms. Compare com a referência: a onda T começa logo após o QRS."}
};
const picker=id("pattern"), mark=id("mark"), animate=id("animate");
const canvas=id("trace"), ctx=canvas.getContext("2d");
const cycle=800, duration=2400, base=112, xAt=t=>20+t/4;
let sweep,frame;
function wave(t,start,width,height){
 if(t<=start||t>=start+width)return 0;
 return height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(time,d){
 const t=time%cycle, q=d.q, width=d.w, j=q+width;
 const p=wave(t,90,88,d.p);
 const qrs=wave(t,q,width*.2,-.09)+wave(t,q+width*.2,width*.4,.83)+wave(t,q+width*.6,width*.4,-.17);
 const phase=(t-d.t)/(d.end-d.t);
 const repolarization=d.sharp?d.a*Math.max(0,1-Math.abs(2*phase-1))**1.25:wave(t,d.t,d.end-d.t,d.a);
 const depression=d.st&&t>=j&&t<d.end?d.st*Math.min(1,(t-j)/24,(d.end-t)/24):0;
 return p+qrs+repolarization+depression+(d.u?wave(t,...d.u):0);
}
function line(x,y,a,b,color,width=1){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 const d=cases[picker.value];
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=60;i++)line(xAt(i*40),22,xAt(i*40),162,i%5?"#f1d6dc":"#e2a6b3");
 for(let i=-9;i<=5;i++)line(20,base+i*10,xAt(duration),base+i*10,i%5?"#f1d6dc":"#e2a6b3");
 if(mark.getAttribute("aria-pressed")==="true"){
  for(let offset=0;offset<duration;offset+=cycle){
   const start=xAt(offset+d.q),j=xAt(offset+d.q+d.w),end=xAt(offset+d.end);
   ctx.fillStyle="#c7b6ed66";ctx.fillRect(start,22,j-start,140);
   line(start,173,end,173,"#007d83",2);
   line(start,168,start,178,"#007d83",2);line(end,168,end,178,"#007d83",2);
   if(d.u){const u=xAt(offset+d.u[0]);ctx.fillStyle="#382477";ctx.font="bold 12px system-ui";ctx.fillText("U",u+8,61);}
  }
 }
 ctx.beginPath();ctx.moveTo(20,base);
 for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),base-voltage(t,d)*100);
 ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 if(sweep!==undefined)line(xAt(sweep),22,xAt(sweep),162,"#007d83",2);
}
function decorate(on){
 const d=cases[picker.value];
 mark.setAttribute("aria-pressed",String(on));
 id("measurement").textContent=on?"QRS "+d.w+" ms · QT simulado "+(d.end-d.q)+" ms · RR 800 ms.":"";
 draw();
}
picker.addEventListener("change",()=>{id("response").value="";id("result").textContent="";decorate(false);});
mark.addEventListener("click",()=>decorate(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
 const d=cases[picker.value];
 id("result").textContent=prefix+d.label+". "+d.note;decorate(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
 event.preventDefault();reveal(id("response").value===picker.value?"Correto. ":"Revise. ");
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
draw();
