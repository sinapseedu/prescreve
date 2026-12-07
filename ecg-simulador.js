
const id=key=>document.getElementById(key);
const names={sinus:"Ritmo sinusal",brady:"Bradicardia sinusal",tachy:"Taquicardia sinusal",af:"Fibrilação atrial",flutter:"Flutter atrial 2:1",mobitz:"BAV Mobitz I",vt:"Taquicardia ventricular monomórfica",paced:"Estimulação ventricular com captura"};
const notes={
 sinus:"P antes de cada QRS, PR fixo e RR regular.",
 brady:"P antes de cada QRS e RR de 1.500 ms (40 bpm).",
 tachy:"P antes de cada QRS e RR de 500 ms (120 bpm).",
 af:"Intervalos RR irregulares e ausência de ondas P repetitivas.",
 flutter:"Ondas F serrilhadas de 200 em 200 ms. O RR é de 400 ms, com relação 2:1.",
 mobitz:"PR de 160, 220 e 260 ms, seguido de uma P sem QRS. O PR reinicia em 160 ms.",
 vt:"QRS largo de 160 ms, RR de 360 ms e atividade atrial independente neste exemplo. O traçado não informa se há pulso.",
 paced:"Cada espícula ventricular precede um QRS largo capturado."
};
const links={sinus:"ecg-sinusal.html",brady:"ecg-bradiarritmias.html",tachy:"ecg-sinusal.html",af:"ecg-taquiarritmias.html",flutter:"ecg-taquiarritmias.html",mobitz:"ecg-bav.html",vt:"ecg-taquiarritmias.html",paced:"ecg-marcapassos.html"};
const duration=6000, origin=140, baseline=215, pxPerBox=7;
const picker=id("pattern"), speed=id("speed"), gain=id("gain"), canvas=id("trace"), ctx=canvas.getContext("2d");
const a=id("cursor-a"), b=id("cursor-b"), animate=id("animate");
const irregular=[280,690,1240,1630,2180,2770,3100,3610,4070,4460,5050,5510,5910];
let active="sinus", challenge=false, nextCursor=0, frame, sweep;
const dx=()=>pxPerBox*Number(speed.value)/1000;
const dy=()=>pxPerBox*Number(gain.value);
const xAt=t=>origin+t*dx();
const regular=(first,gap)=>Array.from({length:Math.ceil((duration-first)/gap)},(_,i)=>first+i*gap);
function events(key){
 if(key==="af")return {p:[],q:irregular};
 if(key==="flutter")return {p:[],q:regular(300,400)};
 if(key==="vt")return {p:regular(100,770),q:regular(280,360),wide:true};
 if(key==="paced")return {p:[],q:regular(300,1000),wide:true,spikes:true};
 if(key==="mobitz"){
  const p=regular(150,720),pr=[160,220,260,null];
  return {p,q:p.flatMap((t,i)=>pr[i%4]===null||t+pr[i%4]>=duration?[]:[t+pr[i%4]])};
 }
 const q=regular(300,key==="brady"?1500:key==="tachy"?500:800);
 return {p:q.map(t=>t-160),q};
}
function wave(t,start,width,h){
 return t<=start||t>=start+width?0:h*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,key,beats){
 let sum=0;
 if(key==="flutter"){
  const phase=((t-300+2000)%200)/200;
  sum=phase<.78?-.16*phase/.78:-.16*(1-phase)/.22;
 }
 if(key==="af")sum=.018*Math.sin(t*.047)+.012*Math.sin(t*.059);
 for(const p of beats.p)sum+=wave(t,p,84,.12);
 for(const q of beats.q){
  const delta=t-q;
  sum+=beats.wide?wave(delta,0,111,.86)+wave(delta,103,57,-.26)+wave(delta,174,145,-.22)
   :wave(delta,0,16,-.08)+wave(delta,16,32,.82)+wave(delta,48,36,-.19)+wave(delta,130,138,.20);
 }
 return sum;
}
function line(x,y,a,b,color,width=1){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function draw(){
 const beats=events(active),end=xAt(duration);
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let x=0;x<=end;x+=pxPerBox)line(x,12,x,12+pxPerBox*39,x%(pxPerBox*5)?"#f1d6dc":"#e2a6b3");
 for(let i=-29;i<=10;i++){
  const y=baseline+i*pxPerBox;
  line(0,y,end,y,i%5?"#f1d6dc":"#e2a6b3");
 }
 const calX=14,calEnd=calX+200*dx(),top=baseline-dy();
 line(5,baseline,calX,baseline,"#092c50",2);line(calX,baseline,calX,top,"#092c50",2);
 line(calX,top,calEnd,top,"#092c50",2);line(calEnd,top,calEnd,baseline,"#092c50",2);
 ctx.fillStyle="#092c50";ctx.font="13px system-ui";ctx.fillText("1 mV",14,baseline+24);
 for(let s=0;s<=6;s++)ctx.fillText(s+" s",xAt(s*1000),20);
 ctx.beginPath();ctx.moveTo(origin,baseline-voltage(0,active,beats)*dy());
 for(let t=2;t<=duration;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t,active,beats)*dy());
 ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 if(beats.spikes)for(const q of beats.q)line(xAt(q-6),baseline,xAt(q-6),baseline-36,"#092c50",2);
 [[a.value,"A"],[b.value,"B"]].forEach(([t,name],i)=>{
  const x=xAt(Number(t));
  line(x,30,x,274,"#6953b5",2);
  ctx.fillStyle="#382477";ctx.fillText(name,x+3,37+i*17);
 });
 if(sweep!==undefined)line(xAt(sweep),24,xAt(sweep),274,"#007d83",2);
}
const format=new Intl.NumberFormat("pt-BR",{maximumFractionDigits:2});
function measure(){
 const delta=Math.abs(Number(a.value)-Number(b.value));
 const small=1000/Number(speed.value);
 const bpm=delta? " · Se for um RR: "+format.format(60000/delta)+" bpm":"";
 id("measure").textContent="A "+a.value+" ms · B "+b.value+" ms · Δ "+delta+" ms · "+format.format(delta/small)+" quadradinhos"+bpm;
 id("scale").textContent="Um quadradinho representa "+small+" ms e "+format.format(1/Number(gain.value))+" mV. O pulso de calibração representa 1 mV.";
 draw();
}
function resize(){
 canvas.width=Math.ceil(xAt(duration)+30);
 canvas.style.width=canvas.width+"px";
 measure();
}
function resetRuler(){a.value="0";b.value="800";nextCursor=0;measure();}
function showKey(prefix=""){
 id("result").textContent=prefix+names[active]+". "+notes[active];
 id("lesson").href=links[active];id("lesson").hidden=false;
}
function setRhythm(key,isChallenge){
 active=key;challenge=isChallenge;
 picker.disabled=challenge;id("quiz").hidden=!challenge;
 id("mode").textContent=challenge?"Modo desafio · identifique o ritmo":"Modo livre · "+names[active];
 id("answer").value="";id("result").textContent="";id("lesson").hidden=true;
 resetRuler();
}
for(const sel of [picker,id("answer")]){
 for(const [key,name] of Object.entries(names)){
  const option=document.createElement("option");option.value=key;option.textContent=name;sel.append(option);
 }
}
picker.addEventListener("change",()=>setRhythm(picker.value,false));
id("challenge").addEventListener("click",()=>{
 const candidates=Object.keys(names).filter(key=>key!==active);
 setRhythm(candidates[Math.floor(Math.random()*candidates.length)],true);
});
id("free").addEventListener("click",()=>setRhythm(picker.value,false));
id("quiz").addEventListener("submit",event=>{
 event.preventDefault();if(challenge&&id("answer").value)showKey(id("answer").value===active?"Correto. ":"Revise. ");
});
id("reveal").addEventListener("click",()=>showKey());
speed.addEventListener("change",resize);gain.addEventListener("change",measure);
[a,b].forEach(cursor=>cursor.addEventListener("input",measure));
id("clear").addEventListener("click",resetRuler);
canvas.addEventListener("click",event=>{
 const box=canvas.getBoundingClientRect(), x=(event.clientX-box.left)*canvas.width/box.width;
 if(x<origin||x>xAt(duration))return;
 const cursor=nextCursor===0?a:b;
 cursor.value=String(Math.round((x-origin)/dx()));
 nextCursor=1-nextCursor;
 measure();
});
animate.addEventListener("click",()=>{
 if(frame!==undefined){cancelAnimationFrame(frame);frame=undefined;sweep=undefined;animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;}
 const start=performance.now();
 function step(now){sweep=(now-start)%duration;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
picker.value="sinus";resize();setRhythm("sinus",false);
