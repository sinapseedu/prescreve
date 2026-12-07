
const id = key => document.getElementById(key);
const examples = {
  first: {pp:820, pr:[240], label:"BAV de primeiro grau", note:"Todas as P conduzem. O PR é de 240 ms."},
  one: {pp:720, pr:[160,228,268,null], label:"BAV de segundo grau Mobitz I", note:"O PR passa de 160 para 228 e 268 ms antes de uma P bloqueada. Após a pausa, volta a 160 ms."},
  two: {pp:720, pr:[180,180,null,180], label:"BAV de segundo grau Mobitz II", note:"O PP é regular e o PR permanece em 180 ms antes e depois da P bloqueada."},
  fixed: {pp:630, pr:[180,null], label:"BAV de segundo grau 2:1", note:"Uma P conduz e a seguinte é bloqueada. O padrão 2:1 isolado não diferencia Mobitz I de Mobitz II."},
  high: {pp:620, pr:[180,null,null], label:"BAV de alto grau", note:"Duas P consecutivas são bloqueadas, com condução AV intermitente."},
  total: {pp:680, rr:1510, label:"BAV de terceiro grau (total)", note:"As P e os QRS seguem cadências independentes. O PP é de 680 ms e o RR de escape é de 1.510 ms. A relação temporal P–QRS varia."}
};
const duration=6400, origin=18, baseline=115;
const xAt=t=>origin+t/4;
const selector=id("pattern"), canvas=id("strip"), ctx=canvas.getContext("2d");
const mark=id("mark"), animation=id("animate");
let frame, sweep;
function series(first,spacing){
  return Array.from({length:Math.ceil((duration-first)/spacing)},(_,i)=>first+i*spacing);
}
function beats(example){
  const p=series(180,example.pp);
  const pr=p.map((_,i)=>example.pr ? example.pr[i%example.pr.length] : null);
  const q=example.rr ? series(525,example.rr) : p.flatMap((t,i)=>pr[i]===null||t+pr[i]>=duration?[]:[t+pr[i]]);
  return {p,q,pr};
}
function wave(t,start,width,height){
  return t<=start||t>=start+width ? 0 : height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,data){
  let sum=0;
  for(const p of data.p)sum+=wave(t,p,90,.14);
  for(const q of data.q)sum+=wave(t,q,16,-.10)+wave(t,q+16,32,.86)+wave(t,q+48,38,-.21)+wave(t,q+136,174,.25);
  return sum;
}
function line(x,y,a,b,color){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
}
function draw(){
  const data=beats(examples[selector.value]);
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=160;i++)line(xAt(i*40),25,xAt(i*40),165,i%5?"#f1d6dc":"#e2a6b3");
  for(let i=-9;i<=5;i++)line(origin,baseline+i*10,xAt(duration),baseline+i*10,i%5?"#f1d6dc":"#e2a6b3");
  ctx.beginPath();ctx.moveTo(origin,baseline);
  for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t,data)*100);
  ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
  if(mark.getAttribute("aria-pressed")==="true"){
    ctx.font="bold 12px system-ui";ctx.fillStyle="#382477";
    data.p.forEach((t,i)=>{
      const x=xAt(t);
      line(x,32,x,143,"#6953b5");ctx.fillText("P",x+2,19);
      if(data.pr[i]!==null && t+data.pr[i]<duration){
        line(x,154,xAt(t+data.pr[i]),154,"#007d83");ctx.fillText(data.pr[i]+" ms",x+3,171);
      }
    });
    data.q.forEach(t=>line(xAt(t),145,xAt(t),159,"#007d83"));
  }
  if(sweep!==undefined)line(xAt(sweep),25,xAt(sweep),165,"#007d83");
}
selector.addEventListener("change",()=>{
  id("response").value="";id("result").textContent="";
  mark.setAttribute("aria-pressed","false");draw();
});
mark.addEventListener("click",()=>{
  mark.setAttribute("aria-pressed",String(mark.getAttribute("aria-pressed")!=="true"));draw();
});
function reveal(prefix=""){
  const example=examples[selector.value];
  id("result").textContent=prefix+example.label+". "+example.note;
  mark.setAttribute("aria-pressed","true");draw();
}
id("reveal").addEventListener("click",()=>reveal());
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
