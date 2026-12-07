
const id=key=>document.getElementById(key);
const rightV1=[[0,0],[18,.20],[42,-.42],[86,.92],[108,.84],[140,0]];
const rightV6=[[0,0],[12,-.10],[35,.86],[71,-.32],[111,-.27],[140,0]];
const leftV1=[[0,0],[17,.1],[58,-.86],[108,-.52],[152,0]];
const leftV6=[[0,0],[41,.76],[67,.63],[89,.82],[115,.70],[152,0]];
const anteriorI=[[0,0],[14,-.12],[55,.93],[82,.32],[100,0]];
const anteriorF=[[0,0],[18,.14],[57,-.72],[100,0]];
const posteriorI=[[0,0],[16,.16],[47,-.75],[104,0]];
const posteriorF=[[0,0],[15,-.12],[51,.88],[104,0]];
const examples={
  brd:{width:140,axis:"+45°",leads:[["V1",rightV1],["V6",rightV6]],name:"Bloqueio do ramo direito",note:"V1 mostra rSR′ com R′ terminal larga. Em V6, a onda S terminal é alargada."},
  bre:{width:152,axis:"+15°",leads:[["V1",leftV1],["V6",leftV6]],name:"Bloqueio do ramo esquerdo",note:"V1 mostra QRS predominantemente negativo. Em V6, há R larga e entalhada, sem q inicial."},
  anterior:{width:100,axis:"−65°",leads:[["DI",anteriorI],["aVL",anteriorI],["DII",anteriorF],["aVF",anteriorF]],name:"Bloqueio divisional anterossuperior esquerdo",note:"O eixo está muito desviado à esquerda, com qR nas derivações laterais altas e rS nas inferiores."},
  posterior:{width:104,axis:"+125°",leads:[["DI",posteriorI],["aVL",posteriorI],["DIII",posteriorF],["aVF",posteriorF]],name:"Bloqueio divisional posteroinferior esquerdo",note:"O eixo está desviado à direita, com rS em DI/aVL e qR em DIII/aVF. Em um ECG real, exclua outras causas do eixo à direita."},
  bif:{width:140,axis:"−65°",leads:[["V1",rightV1],["V6",rightV6],["aVL",[...anteriorI.slice(0,-1),[106,-.17],[140,0]]],["aVF",[...anteriorF.slice(0,-1),[108,-.34],[140,0]]]],name:"BRD associado a bloqueio divisional anterossuperior esquerdo",note:"A morfologia nas precordiais mostra BRD. O eixo frontal e a morfologia nas derivações dos membros sustentam o bloqueio divisional associado."}
};
const chooser=id("pattern"), canvas=id("trace"), ctx=canvas.getContext("2d"), mark=id("mark"), run=id("animate");
const startQRS=180, cycle=800, endTime=2400, xAt=time=>18+time/4;
let frame,sweep;
function wave(t,start,width,height){
  return t<start||t>start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
function qrs(t,points){
  if(t<0||t>=points.at(-1)[0])return 0;
  const next=points.findIndex(point=>point[0]>t);
  const [a,y]=points[next-1], [b,z]=points[next];
  return y+(z-y)*(t-a)/(b-a);
}
function line(x,y,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
  const data=examples[chooser.value];
  const bottom=12+data.leads.length*150;
  if(canvas.height!==bottom+10)canvas.height=bottom+10;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<=60;i++)line(xAt(i*40),12,xAt(i*40),bottom,i%5?"#f1d6dc":"#e2a6b3");
  for(let y=12;y<=bottom;y+=10)line(18,y,xAt(endTime),y,(y-12)%50?"#f1d6dc":"#e2a6b3");
  data.leads.forEach(([name,points],index)=>{
    const baseline=92+150*index;
    if(mark.getAttribute("aria-pressed")==="true"){
      ctx.fillStyle="#baa5ea77";
      for(let offset=0;offset<endTime;offset+=cycle){
        ctx.fillRect(xAt(offset+startQRS),baseline-68,data.width/4,131);
      }
    }
    ctx.fillStyle="#092c50";ctx.font="bold 13px system-ui";ctx.fillText(name,24,baseline-38);
    ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(18,baseline);
    for(let time=2;time<=endTime;time+=2){
      const t=time%cycle;
      const rightBlock = chooser.value==="brd" || chooser.value==="bif";
      const invertedT = (rightBlock && name==="V1") || (chooser.value==="bre" && name==="V6");
      const polarity = invertedT ? -.21 : .18;
      const signal=wave(t,28,85,.10)+qrs(t-startQRS,points)+wave(t,startQRS+data.width+68,175,polarity);
      ctx.lineTo(xAt(time),baseline-70*signal);
    }
    ctx.stroke();
  });
  if(sweep!==undefined)line(xAt(sweep),12,xAt(sweep),bottom,"#007d83",2);
}
function showMeasurement(show){
  const data=examples[chooser.value];
  mark.setAttribute("aria-pressed",String(show));
  id("measurement").textContent=show?"QRS: "+data.width+" ms. Eixo frontal do cenário: "+data.axis+".":"";
  draw();
}
chooser.addEventListener("change",()=>{id("response").value="";id("feedback").textContent="";showMeasurement(false);});
mark.addEventListener("click",()=>showMeasurement(mark.getAttribute("aria-pressed")!=="true"));
function reveal(prefix){
  const data=examples[chooser.value];
  id("feedback").textContent=prefix+data.name+". "+data.note;
  showMeasurement(true);
}
id("reveal").addEventListener("click",()=>reveal(""));
id("exercise").addEventListener("submit",event=>{
  event.preventDefault();reveal(id("response").value===chooser.value?"Correto. ":"Revise. ");
});
run.addEventListener("click",()=>{
  if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;run.setAttribute("aria-pressed","false");run.textContent="Animar varredura";draw();return;}
  const start=performance.now();
  function step(now){sweep=(now-start)%endTime;draw();frame=requestAnimationFrame(step);}
  frame=requestAnimationFrame(step);run.setAttribute("aria-pressed","true");run.textContent="Pausar varredura";
});
draw();
