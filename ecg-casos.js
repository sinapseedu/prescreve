
const id=key=>document.getElementById(key);
const choices=(prompt,options,answer,note)=>({prompt,options,answer,note});
const cases=[
 {title:"Hipertensão em acompanhamento",setting:"Ambulatório",story:"Mulher de 54 anos, hipertensa, sem dor torácica. ECG a 25 mm/s e 10 mm/mV. R em aVL mede 11 mm e S em V3 mede 12 mm.",leads:[["aVL","cornellR"],["V3","cornellS"]],review:["ecg-sobrecargas.html","Sobrecargas atriais e ventriculares"], questions:[
  choices("Qual a soma do índice de Cornell?",["12 mm","20 mm","23 mm"],2,"Some a amplitude de R e a profundidade de S, sem subtrair o sinal da deflexão negativa."),
  choices("Qual interpretação é sustentada?",["Critério de voltagem para sobrecarga ventricular esquerda","Sobrecarga ventricular direita","Infarto agudo confirmado"],0,"O limiar adotado pela SBC para mulheres é de 20 mm. O valor de 23 mm preenche o critério eletrocardiográfico."),
  choices("Como registrar o achado?",["Hipertrofia anatômica confirmada pelo ECG","Critério eletrocardiográfico de sobrecarga, a correlacionar com avaliação clínica e imagem, quando indicada","Nenhum achado porque a paciente está assintomática"],1,"A voltagem sugere sobrecarga e tem limitações para inferir a anatomia.") ]},
 {title:"Palpitações com pulso irregular",setting:"Ambulatório",story:"Homem de 69 anos, hipertenso, com palpitações de início incerto. PA 132/78 mmHg, lúcido e sem sinais de choque, dor isquêmica ou insuficiência cardíaca aguda. O recorte mostra DII.",leads:[["DII","af"]],review:["ecg-taquiarritmias.html","Taquiarritmias"],questions:[
  choices("Qual achado orienta o diagnóstico?",["RR fixo com P antes de cada QRS","Progressão do PR até uma P bloqueada","RR irregularmente irregular e ausência de P repetitivas"],2,"No cenário, a irregularidade sem P definidas favorece fibrilação atrial."),
  choices("Conte os QRS na janela de 6 segundos. Qual a frequência ventricular estimada?",["84 bpm","120 bpm","150 bpm"],1,"Há 12 complexos em 6 segundos. Multiplicando por 10, são cerca de 120 bpm nesta janela."),
  choices("Qual é o próximo passo mais apropriado neste cenário estável?",["Confirmar no ECG completo e avaliar duração, sintomas e risco tromboembólico","Cardioversão imediata sem avaliar a duração","Encerrar a avaliação porque a pressão está normal"],0,"O tratamento depende de estabilidade, duração, sintomas e risco tromboembólico. Uma tira didática de seis segundos serve para reconhecimento do padrão.") ]},
 {title:"Tontura durante a internação",setting:"Enfermaria",story:"Paciente de 71 anos refere tontura. PA 116/66 mmHg. Ondas P seguem regulares a 80/min e uma em cada duas conduz. O PR dos batimentos conduzidos é de 180 ms.",leads:[["DII","av"]],review:["ecg-bav.html","Bloqueios atrioventriculares"],questions:[
  choices("Como descrever o bloqueio?",["BAV de segundo grau 2:1","Mobitz II confirmado pelo PR fixo","BAV total"],0,"Há condução alternante e PR repetível nos batimentos conduzidos. O padrão 2:1 isolado não permite subclassificar em Mobitz I ou II."),
  choices("Qual é a frequência ventricular aproximada?",["80 bpm","40 bpm","160 bpm"],1,"Uma de cada duas ativações atriais conduz: 80 ÷ 2 = 40 bpm."),
  choices("Qual prioridade é mais adequada?",["Aguardar a próxima visita sem reavaliar","Acionar a equipe, monitorizar, reavaliar perfusão e investigar causas reversíveis","Classificar como Mobitz II e decidir apenas pelo laudo automatizado"],1,"A tontura com bradicardia e possível distúrbio de condução requer avaliação clínica e ECG completo, mesmo com PA inicialmente preservada.") ]},
 {title:"Dor torácica e infra anterior",setting:"Plantão",story:"Mulher de 63 anos com dor opressiva persistente e sudorese. O primeiro ECG tem infra horizontal em V1–V3 sem supra nas derivações padrão. O laboratório mostra V2 e V3.",leads:[["V2","posterior"],["V3","posterior"]],review:["ecg-isquemia.html","Isquemia, lesão e infarto"],questions:[
  choices("Qual hipótese deve ser investigada com prioridade?",["Isquemia posterior por possível oclusão aguda","Pericardite confirmada","Alteração de cálcio confirmada"],0,"Infra em V1–V3 no contexto de dor persistente pode ser a imagem recíproca de supra posterior."),
  choices("Quais derivações complementares ajudam?",["V3R e V4R apenas","V7, V8 e V9","DI e aVL apenas"],1,"V7–V9 examinam a parede posterior. Repita o ECG padrão se a suspeita persistir."),
  choices("O que fazer diante de supra posterior diagnóstico e quadro compatível?",["Esperar a próxima troponina antes de comunicar","Dar alta se a dor diminuir","Acionar o fluxo de reperfusão conforme o protocolo"],2,"Uma apresentação compatível com oclusão coronariana aguda exige resposta rápida. A troponina não deve atrasar a reperfusão indicada.") ]},
 {title:"Fraqueza e QRS novo alargado",setting:"Plantão",story:"Pessoa com doença renal crônica e fraqueza progressiva após faltar à hemodiálise. ECG mostra P pequenas, QRS novo alargado e ondas T altas e simétricas.",leads:[["V4","potassium"]],review:["ecg-eletrolitos.html","Distúrbios hidroeletrolíticos"],questions:[
  choices("Qual alteração deve ser investigada com prioridade?",["Hipercalemia","Hipocalemia","Hipocalcemia"],0,"Doença renal e o conjunto de T apiculada, P pequenas e QRS largo levantam suspeita de hipercalemia com alteração da condução."),
  choices("Qual é a prioridade imediata?",["Solicitar retorno eletivo","Monitorizar, acionar a equipe e obter confirmação laboratorial urgente conforme protocolo","Estimar o potássio sérico pela altura da onda T"],1,"A alteração da condução aumenta a preocupação. A concentração sérica não pode ser inferida pela altura da T."),
  choices("Um ECG sem alterações típicas excluiria hipercalemia significativa?",["Sim, em qualquer situação","Sim, desde que o QRS seja estreito","Não. A avaliação laboratorial e o contexto continuam necessários"],2,"O ECG tem sensibilidade limitada. A ausência de alterações típicas não exclui hipercalemia.") ]}
];
const end=6000, base=150, xAt=t=>20+t/4;
const af=[300,710,1250,1600,2120,2680,3050,3610,4025,4520,5035,5630];
const idOfCase=id("case"), canvas=id("trace"),ctx=canvas.getContext("2d");
let current=0,frame,sweep;
function wave(t,start,width,height){
 return t<=start||t>=start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
function voltage(t,shape){
 if(shape==="af"){
  let value=.018*Math.sin(t*.047)+.012*Math.sin(t*.058);
  for(const q of af)value+=wave(t,q,13,-.08)+wave(t,q+13,33,.86)+wave(t,q+46,38,-.18)+wave(t,q+126,151,.22);
  return value;
 }
 if(shape==="av"){
  const atrial=t%750, ventricular=t%1500;
  return wave(atrial,105,84,.14)+wave(ventricular,285,14,-.09)+wave(ventricular,299,35,.80)+wave(ventricular,334,35,-.2)+wave(ventricular,418,162,.25);
 }
 const phase=t%840;
 const p=wave(phase,90,84,shape==="potassium"?.035:.12);
 if(shape==="potassium"){
  const v=(phase-550)/62;
  return p+wave(phase,320,100,.83)+wave(phase,410,64,-.27)+.62*Math.max(0,1-Math.abs(v));
 }
 const r=shape==="cornellR"?1.1:shape==="cornellS"?.28:.94;
 const s=shape==="cornellS"?-1.2:-.18;
 const st=shape==="posterior"&&phase>307&&phase<530?-.16*Math.min(1,(phase-307)/23,(530-phase)/110):0;
 return p+wave(phase,246,17,-.08)+wave(phase,263,29,r)+wave(phase,292,38,s)+st+wave(phase,438,175,.25);
}
function line(x,y,a,b,color){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
}
function draw(){
 const data=cases[current],bottom=data.leads.length*280+10;
 if(canvas.height!==bottom+10)canvas.height=bottom+10;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=150;i++)line(xAt(i*40),20,xAt(i*40),bottom,i%5?"#f1d6dc":"#e2a6b3");
 for(let y=20;y<=bottom;y+=10)line(20,y,xAt(end),y,(y-20)%50?"#f1d6dc":"#e2a6b3");
 ctx.fillStyle="#092c50";ctx.font="12px system-ui";
 for(let s=0;s<=6;s++)ctx.fillText(s+" s",xAt(s*1000),15);
 data.leads.forEach(([label,shape],index)=>{
  const baseline=base+index*280;
  ctx.fillStyle="#092c50";ctx.font="bold 14px system-ui";ctx.fillText(label,25,baseline-74);
  ctx.beginPath();ctx.moveTo(20,baseline-voltage(0,shape)*100);
  for(let t=2;t<=end;t+=2)ctx.lineTo(xAt(t),baseline-voltage(t,shape)*100);
  ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
 });
 if(sweep!==undefined)line(xAt(sweep),20,xAt(sweep),bottom,"#007d83");
}
function render(){
 current=Number(idOfCase.value);
 const data=cases[current],questions=id("questions");
 id("case-title").textContent=data.title;
 id("context").textContent=data.setting+" · "+data.story;
 id("review").href=data.review[0];id("review").textContent="Revisar "+data.review[1];
 id("score").textContent="";
 questions.replaceChildren();
 data.questions.forEach((question,index)=>{
  const group=document.createElement("fieldset"),legend=document.createElement("legend");
  legend.textContent=(index+1)+". "+question.prompt;group.append(legend);
  question.options.forEach((text,i)=>{
   const label=document.createElement("label"),input=document.createElement("input");
   input.type="radio";input.name="q"+index;input.value=i;input.required=true;
   label.append(input," "+text);group.append(label);
  });
  questions.append(group);
 });
 draw();
}
idOfCase.addEventListener("change",render);
const animate=id("animate");
animate.addEventListener("click",()=>{
 if(frame!==undefined){
  cancelAnimationFrame(frame);frame=undefined;sweep=undefined;
  animate.setAttribute("aria-pressed","false");animate.textContent="Animar varredura";draw();return;
 }
 const start=performance.now();
 function step(now){sweep=(now-start)%end;draw();frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);animate.setAttribute("aria-pressed","true");animate.textContent="Pausar varredura";
});
id("exercise").addEventListener("submit",event=>{
 event.preventDefault();
 const answers=new FormData(event.currentTarget),list=document.createElement("ol");
 let total=0;
 cases[current].questions.forEach((question,index)=>{
  const correct=answers.get("q"+index)===String(question.answer);
  if(correct)total++;
  const item=document.createElement("li");
  item.textContent=(correct?"Correto. ":"Revise. ")+question.options[question.answer]+". "+question.note;
  list.append(item);
 });
 id("score").replaceChildren(total+" de "+cases[current].questions.length+" acertos",list);
});
id("exercise").addEventListener("reset",()=>{id("score").textContent="";});
render();
