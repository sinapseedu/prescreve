
const get = id => document.getElementById(id);
const sources = [["DI",0,1],["DII",60,1],["aVF",90,Math.sqrt(3)/2]];
const radians = angle => angle*Math.PI/180;
const projection = (angle, direction, scale) => Math.cos(radians(angle-direction))*scale;
function category(angle) {
  if (angle >= -30 && angle <= 90) return "Faixa habitual";
  if (angle < -30 && angle >= -90) return "Desvio à esquerda";
  if (angle > 90 && angle < 180) return "Desvio à direita";
  return "Eixo extremo";
}
const examples = {"A":-20,"B":-55,"C":120,"D":-140,"E":60};
const slider = get("angle");
const mode = get("scenario");
const result = get("result");
const traces = get("axis-traces");
const diagram = get("axis-map");
function line(ctx,x,y,a,b,color,width=1) {
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(a,b);
  ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
}
function drawDiagram(angle,reveal) {
  const ctx=diagram.getContext("2d");
  const x=155,y=136,r=95;
  ctx.clearRect(0,0,310,274);
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.strokeStyle="#a6b8c6"; ctx.lineWidth=1;ctx.stroke();
  ctx.font="bold 13px system-ui"; ctx.fillStyle="#092c50";ctx.textAlign="center";
  for (const [name,direction] of sources) {
    const dx=Math.cos(radians(direction)),dy=Math.sin(radians(direction));
    line(ctx,x-r*dx,y-r*dy,x+r*dx,y+r*dy,"#a6b8c6");
    ctx.fillText(name+" "+direction+"°",x+(r+19)*dx,y+(r+19)*dy+4);
  }
  if (!reveal) return;
  const tipX=x+r*Math.cos(radians(angle)),tipY=y+r*Math.sin(radians(angle));
  line(ctx,x,y,tipX,tipY,"#6953b5",4);
  for (const side of [-1,1]) {
    const wing=radians(angle+side*25);
    line(ctx,tipX,tipY,tipX-16*Math.cos(wing),tipY-16*Math.sin(wing),"#6953b5",4);
  }
}
function drawTraces(angle) {
  const ctx=traces.getContext("2d");
  ctx.clearRect(0,0,620,250);
  for(let x=12;x<=606;x+=6) line(ctx,x,5,x,245,x%30===12?"#e2a6b3":"#f1d6dc");
  for(let y=5;y<=245;y+=6) line(ctx,12,y,606,y,y%30===5?"#e2a6b3":"#f1d6dc");
  sources.forEach(([name,direction,scale],i)=>{
    const amplitude=projection(angle,direction,scale);
    const baseline=48+i*78;
    ctx.font="bold 14px system-ui";ctx.fillStyle="#092c50";ctx.fillText(name,20,baseline-9);
    ctx.beginPath();ctx.moveTo(66,baseline);
    for(let x=67;x<=600;x++){
      const t=((x-67)%170)/170*1000;
      const u=(t-300)/80;
      const qrs=u>=0&&u<=1 ? amplitude*Math.sin(Math.PI*u)**2 + 0.13*Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)**2 : 0;
      ctx.lineTo(x,baseline-34*qrs);
    }
    ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
  });
}
function signed(angle){return (angle>0?"+":"")+angle+"°";}
function update(reveal = mode.value==="free") {
  const free=mode.value==="free";
  const angle=free ? Number(slider.value) : examples[mode.value];
  slider.disabled=!free;
  get("rotation").hidden=!free;
  get("exercise").hidden=free;
  drawTraces(angle);drawDiagram(angle,reveal);
  get("polarities").textContent=sources.map(([name,direction,scale])=>{
    const value=projection(angle,direction,scale);
    const sign=Math.abs(value)<1e-9 ? "equipásico" : value>0 ? "predominantemente positivo" : "predominantemente negativo";
    return name+" · QRS "+sign;
  }).join(" | ");
  result.textContent=reveal ? signed(angle)+" · "+category(angle) : "Classifique o eixo pelos traçados e confira sua resposta.";
  get("angle-value").textContent=signed(Number(slider.value));
}
slider.addEventListener("input",()=>update());
mode.addEventListener("change",()=>{get("classification").value="";update();});
get("exercise").addEventListener("submit",event=>{
  event.preventDefault();
  const angle=examples[mode.value];
  if(angle===undefined)return;
  const correct=get("classification").value===category(angle);
  update(true);
  result.textContent=(correct?"Correto. ":"Revise. ")+result.textContent;
});
update();
