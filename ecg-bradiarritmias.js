
const id=key=>document.getElementById(key);
const duration=8000, baseline=112, xAt=t=>20+t/4;
const cases={
  sinus:{p:[230,1730,3230,4730,6230,7730],pr:160,label:"Bradicardia sinusal",note:"PP e RR de 1.500 ms (40 bpm). Há ondas P semelhantes com condução AV 1:1 e PR de 160 ms."},
  pause:{p:[270,1070,1870,4870,5670,6470,7270],pr:160,label:"Pausa sinusal",note:"O PP habitual é de 800 ms. Entre a última P antes da pausa e a primeira depois dela passam 3.000 ms, sem P esperadas visíveis e sem relação de múltiplo exato com o PP basal."},
  exit:{p:[270,1070,1870,3470,4270,5070,5870,6670,7470],pr:160,label:"Padrão compatível com bloqueio de saída sinoatrial tipo II",note:"O PP habitual é de 800 ms. O PP que atravessa a pausa é de 1.600 ms, o dobro do basal. Confirme o padrão em outras derivações e ciclos."},
  junction:{p:[],q:[400,1650,2900,4150,5400,6650,7900],width:84,label:"Ritmo de escape juncional",note:"RR de 1.250 ms (48 bpm), QRS estreito de 84 ms e ausência de P sinusal precedendo os QRS. A P retrógrada pode estar oculta ou aparecer antes ou depois do QRS em outros casos."},
  ventricular:{p:[],q:[430,2430,4430,6430],width:162,label:"Ritmo de escape ventricular",note:"RR de 2.000 ms (30 bpm), QRS de 162 ms, sem P sinusal precedendo os complexos neste cenário."},
  av:{p:[270,1070,1870,2670,3470,4270,5070,5870,6670,7470],pr:180,alternate:true,label:"BAV de segundo grau com condução 2:1",note:"A atividade atrial continua regular a 75 bpm. Uma P conduz e a seguinte é bloqueada. A frequência ventricular é de cerca de 38 bpm."}
};
function qrsTimes(data){
  if(data.q)return data.q;
  return data.p.filter((_,i)=>!data.alternate||i%2===0).map(p=>p+data.pr);
}
function wave(t,start,width,height){
  return t<start||t>start+width ? 0 : height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,p,q,wide){
  let value=0;
  for(const time of p)value+=wave(t,time,90,.14);
  for(const time of q){
    const d=t-time;
    value+=wide?wave(d,0,106,.78)+wave(d,98,64,-.28)+wave(d,205,180,-.20)
      :wave(d,0,16,-.10)+wave(d,16,32,.84)+wave(d,48,36,-.17)+wave(d,138,174,.22);
  }
  return value;
}
const selector=id("pattern"), canvas=id("strip"), ctx=canvas.getContext("2d");
const mark=id("mark"), animate=id("animate");
let frame,sweep;
function line(x,y,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
  const data=cases[selector.value], q=qrsTimes(data);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=200;i++)line(xAt(i*40),22,xAt(i*40),162,i%5?"#f1d6dc":"#e2a6b3");
  for(let i=-9;i<=5;i++)line(20,baseline+10*i,xAt(duration),baseline+10*i,i%5?"#f1d6dc":"#e2a6b3");
  ctx.fillStyle="#092c50";ctx.font="12px system-ui";
  for(let second=0;second<=8;second++)ctx.fillText(second+" s",xAt(second*1000)-4,17);
  ctx.beginPath();ctx.moveTo(20,baseline);
  for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t,data.p,q,data.width===162)*100);
  ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
  if(mark.getAttribute("aria-pressed")==="true"){
    for(const p of data.p){
      const x=xAt(p);
      line(x,30,x,134,"#6953b5");ctx.fillStyle="#382477";ctx.fillText("P",x+2,40);
    }
    for(const beat of q){
      const x=xAt(beat);
      line(x,137,x,163,"#007d83",2);
    }
  }
  if(sweep!==undefined)line(xAt(sweep),22,xAt(sweep),162,"#007d83",2);
}
function setMark(on){
  mark.setAttribute("aria-pressed",String(on));
  id("legend").textContent=on?"Roxo: início da onda P. Verde: início do QRS.":"";
  draw();
}
selector.addEventListener("change",()=>{id("response").value="";id("result").textContent="";setMark(false);});
mark.addEventListener("click",()=>setMark(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
  const data=cases[selector.value];
  id("result").textContent=prefix+data.label+". "+data.note;
  setMark(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();reveal(id("response").value===selector.value?"Correto. ":"Revise. ");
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
