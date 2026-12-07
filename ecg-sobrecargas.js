
const id = key => document.getElementById(key);
const cases = {
  ae:{leads:[["DII", [[90,164,.17],[145,234,.16]],.8,.2],["V1",[[90,148,.08],[148,234,-.15]],.25,.65]],q:270, answer:"ae",mark:"P em DII: 144 ms. Em V1, fase terminal negativa de 1,5 mm por 86 ms."},
  ad:{leads:[["DII",[[105,195,.32]],.8,.2],["V1",[[105,155,.19],[155,195,-.04]],.25,.65]],q:265,answer:"ad",mark:"P em DII: 3,2 mm. Componente inicial positivo da P em V1: 1,9 mm."},
  ve:{leads:[["V1",[[100,196,.12]],.35,1.8],["V5",[[100,196,.14]],2.1,.2]],q:260,answer:"ve",mark:"S em V1 = 18 mm e R em V5 = 21 mm. Sokolow-Lyon: 39 mm."},
  vd:{leads:[["V1",[[100,196,.14]],.95,.30],["V6",[[100,196,.13]],.38,.82]],q:260,answer:"vd",mark:"Em V1, R = 9,5 mm e S = 3 mm. R/S ≈ 3,17. Em V6, S predomina. Confira o eixo e os diferenciais no ECG completo."}
};
const names={ae:"Sobrecarga atrial esquerda",ad:"Sobrecarga atrial direita",ve:"Sobrecarga ventricular esquerda",vd:"Sobrecarga ventricular direita"};
const selector=id("scenario");
const feedback=id("result");
const canvas=id("traces");
const ctx=canvas.getContext("2d");
const scale=9;
const xAt=t=>16+t*scale/40;
let shown=false, frame, sweep;

function wave(t,start,end,voltage){
  return t<start||t>end ? 0 : voltage*Math.sin(Math.PI*(t-start)/(end-start))**2;
}
function sample(t,lead,q){
  const [,p,r,s]=lead;
  return p.reduce((total,w)=>total+wave(t,...w),0)
    +wave(t,q,q+38,r)+wave(t,q+38,q+84,-s)+wave(t,q+156,q+334,.20);
}
function line(a,b,c,d,color,width=1){
  ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
  const data=cases[selector.value], width=xAt(2480);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=62;i++)line(xAt(i*40),13,xAt(i*40),553,i%5?"#f1d6dc":"#e2a6b3");
  for(let y=13;y<=553;y+=scale)line(16,y,width,y,(y-13)%45?"#f1d6dc":"#e2a6b3");
  data.leads.forEach((lead,i)=>{
    const baseline=i?463:103;
    if(shown){
      const atrial=selector.value==="ae"||selector.value==="ad";
      const start=atrial?lead[1][0][0]:data.q;
      const end=atrial?lead[1].at(-1)[1]:data.q+84;
      ctx.fillStyle="#baa5ea66";
      for(let offset=0;offset<2400;offset+=800)ctx.fillRect(xAt(offset+start),baseline-(i?205:57),xAt(end)-xAt(start),i?249:250);
    }
    ctx.fillStyle="#092c50";ctx.font="bold 14px system-ui";ctx.fillText(lead[0],21,baseline-12);
    ctx.beginPath();ctx.moveTo(16,baseline);ctx.strokeStyle="#092c50";ctx.lineWidth=2;
    for(let t=2;t<=2480;t+=2)ctx.lineTo(xAt(t),baseline-sample(t%800,lead,data.q)*scale*10);
    ctx.stroke();
  });
  if(sweep!==undefined)line(xAt(sweep),13,xAt(sweep),553,"#007d83",2);
}
const mark=id("mark");
function setMark(state){
  shown=state;
  mark.setAttribute("aria-pressed",String(state));
  id("measurements").textContent=state?cases[selector.value].mark:"";
  draw();
}
selector.addEventListener("change",()=>{
  id("response").value="";feedback.textContent="";setMark(false);
});
mark.addEventListener("click",()=>setMark(!shown));
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();
  const key=cases[selector.value].answer;
  feedback.textContent=(id("response").value===key?"Correto. ":"Revise. ")+names[key]+".";
  setMark(true);
});
const animate=id("animate");
animate.addEventListener("click",()=>{
  if(frame!==undefined){
    cancelAnimationFrame(frame);frame=undefined;sweep=undefined;
    animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;
  }
  const start=performance.now();
  function step(now){sweep=(now-start)%2480;draw();frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
draw();
