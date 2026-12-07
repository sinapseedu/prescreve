
const id=key=>document.getElementById(key);
const scenarios={
  inferior:{leads:[["DII",1.5],["DIII",2.5],["aVF",2],["aVL",-1.2]],label:"Padrão de supra inferior",note:"Supra de ST em DII, DIII e aVF, com infradesnivelamento recíproco em aVL. No cenário de dor isquêmica, o padrão é sugestivo de oclusão coronariana aguda."},
  anterior:{leads:[["V2",2.8],["V3",3],["V4",1.8],["DIII",-.7]],label:"Padrão de supra anterior",note:"V2, V3 e V4 mostram supra regional. Em V2–V3, os valores atingem os limiares para homens com menos de 40 anos, homens a partir de 40 anos e mulheres."},
  posterior:{leads:[["V1",-1.3,true],["V2",-2,true],["V3",-1.6,true]],extra:[["V7",.8],["V8",1],["V9",.7]],label:"Padrão compatível com infarto posterior",note:"Infra em V1–V3 com R proeminente favorece acometimento posterior no contexto adequado. Neste cenário, de um adulto com mais de 40 anos, há supra de pelo menos 0,5 mm em V7–V9."},
  depression:{leads:[["V4",-1],["V5",-1.5],["V6",-1.2]],label:"Padrão de infra lateral sem supra no recorte",note:"O infra de ST horizontal em derivações contíguas favorece isquemia no contexto de dor compatível. Para classificar IAM sem supra, integre ECG completo, evolução clínica e troponinas seriadas."},
  diffuse:{leads:[["DI",1.1],["DII",1.3],["aVF",1.1],["V5",1.6],["aVR",-.95]],pr:true,label:"Padrão que favorece pericardite",note:"Neste exemplo, supra em mais de um território, depressão do PR e alterações opostas em aVR favorecem pericardite com dor típica. O padrão isolado não é diagnóstico."}
};
const picker=id("pattern"), extra=id("posterior-leads"), mark=id("mark"), animate=id("animate");
const canvas=id("trace"), ctx=canvas.getContext("2d");
const jPoint=330, beat=800, endTime=2400, xAt=ms=>20+ms/4;
let sweep,frame;
function wave(t,start,width,height){
  return t<=start||t>=start+width ? 0 : height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,lead,pr){
  const [name,mm,tall]=lead;
  const polarity=name==="aVR"?-1:1;
  const p=polarity*wave(t,85,84,.12);
  const prOffset=pr ? polarity*wave(t,170,76,-.06) : 0;
  const qrs=polarity*(wave(t,246,17,-.09)+wave(t,263,29,tall?.91:.66)+wave(t,292,38,tall?-.09:-.23));
  if(t<jPoint){
    const finish=t>=312?(t-312)/18*mm/10:0;
    return p+prOffset+qrs+finish;
  }
  const recovery=t<450?1:t<665?(1+Math.cos(Math.PI*(t-450)/215))/2:0;
  return mm/10*recovery+polarity*wave(t,432,212,.23);
}
function line(x,y,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function selectedLeads(){
  const data=scenarios[picker.value];
  return data.extra&&extra.checked?data.extra:data.leads;
}
function draw(){
  const data=scenarios[picker.value],leads=selectedLeads();
  const bottom=12+leads.length*130;
  if(canvas.height!==bottom+10)canvas.height=bottom+10;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=60;i++)line(xAt(i*40),12,xAt(i*40),bottom,i%5?"#f1d6dc":"#e2a6b3");
  for(let y=12;y<=bottom;y+=10)line(20,y,xAt(endTime),y,(y-12)%50?"#f1d6dc":"#e2a6b3");
  const guide=mark.getAttribute("aria-pressed")==="true";
  leads.forEach((lead,index)=>{
    const baseline=112+index*130;
    if(guide){
      line(20,baseline,xAt(endTime),baseline,"#007d83");
      for(let offset=0;offset<endTime;offset+=beat){
        const x=xAt(offset+jPoint);
        line(x,baseline-64,x,baseline+15,"#6953b5",2);
      }
    }
    ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(20,baseline);
    for(let t=2;t<=endTime;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t%beat,lead,data.pr)*100);
    ctx.stroke();
    ctx.fillStyle="#092c50";ctx.font="bold 13px system-ui";ctx.fillText(lead[0],26,baseline-52);
  });
  if(sweep!==undefined)line(xAt(sweep),12,xAt(sweep),bottom,"#007d83",2);
}
function setMark(on){
  mark.setAttribute("aria-pressed",String(on));
  const fmt=new Intl.NumberFormat("pt-BR",{maximumFractionDigits:1});
  id("measurement").textContent=on?selectedLeads().map(([lead,mm])=>lead+" "+(mm>0?"+":"")+fmt.format(mm)+" mm").join(" · "):"";
  draw();
}
picker.addEventListener("change",()=>{
  id("response").value="";id("result").textContent="";extra.checked=false;
  id("extra-control").hidden=!scenarios[picker.value].extra;
  setMark(false);
});
extra.addEventListener("change",()=>setMark(mark.getAttribute("aria-pressed")==="true"));
mark.addEventListener("click",()=>setMark(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
  const data=scenarios[picker.value];
  id("result").textContent=prefix+data.label+". "+data.note;setMark(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();reveal(id("response").value===picker.value?"Correto. ":"Revise. ");
});
animate.addEventListener("click",()=>{
  if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;}
  const start=performance.now();
  function step(now){sweep=(now-start)%endTime;draw();frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
draw();
