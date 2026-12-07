
const bank=[
  {
    "theme": "Fundamentos e medidas",
    "link": "ecg-ondas.html",
    "prompt": "A 50 mm/s, qual o tempo de 7 quadradinhos?",
    "options": [
      "140 ms",
      "280 ms",
      "70 ms"
    ],
    "answer": 0,
    "note": "A 50 mm/s, cada quadradinho vale 20 ms. Multiplique 7 por 20."
  },
  {
    "theme": "Fundamentos e medidas",
    "link": "ecg-ondas.html",
    "prompt": "Em 5 mm/mV, uma deflexão de 6 mm representa quanto?",
    "options": [
      "0,3 mV",
      "0,6 mV",
      "1,2 mV"
    ],
    "answer": 2,
    "note": "Divida a altura em mm pelo ganho: 6 ÷ 5 = 1,2 mV."
  },
  {
    "theme": "Fundamentos e medidas",
    "link": "ecg-ondas.html",
    "prompt": "Qual é o QTc de Fridericia de um QT de 360 ms com RR de 1.000 ms?",
    "options": [
      "300 ms",
      "360 ms",
      "460 ms"
    ],
    "answer": 1,
    "note": "RR de 1.000 ms equivale a 1 s. A raiz cúbica de 1 é 1."
  },
  {
    "theme": "Fundamentos e medidas",
    "link": "ecg-ondas.html",
    "prompt": "V5 e V6 devem ser posicionados em qual nível?",
    "options": [
      "No mesmo nível horizontal de V4",
      "No sexto espaço intercostal em todos os pacientes",
      "No mesmo nível horizontal de V2"
    ],
    "answer": 0,
    "note": "V5 fica na linha axilar anterior e V6 na linha axilar média, ambas no nível horizontal de V4."
  },
  {
    "theme": "Frequência e eixo",
    "link": "ecg-eixo.html",
    "prompt": "Quantos bpm correspondem a um RR regular de 625 ms?",
    "options": [
      "75 bpm",
      "96 bpm",
      "120 bpm"
    ],
    "answer": 1,
    "note": "Divida 60.000 por 625."
  },
  {
    "theme": "Frequência e eixo",
    "link": "ecg-eixo.html",
    "prompt": "Há 13 complexos QRS em 10 segundos de ritmo irregular. Qual a estimativa?",
    "options": [
      "65 bpm",
      "130 bpm",
      "78 bpm"
    ],
    "answer": 2,
    "note": "Multiplique 13 por 6 para estimar a frequência na janela."
  },
  {
    "theme": "Frequência e eixo",
    "link": "ecg-eixo.html",
    "prompt": "DI e aVF têm QRS de polaridades opostas: DI positiva, aVF negativa. DII é positiva. Qual o eixo aproximado?",
    "options": [
      "Entre −30° e 0°",
      "Entre −90° e −30°",
      "Entre +90° e +180°"
    ],
    "answer": 0,
    "note": "DII positiva coloca o eixo acima de −30° neste quadrante."
  },
  {
    "theme": "Frequência e eixo",
    "link": "ecg-eixo.html",
    "prompt": "Se DII é equipásica e DI é positiva, qual eixo é mais provável?",
    "options": [
      "+150°",
      "−30°",
      "+60°"
    ],
    "answer": 1,
    "note": "DII está a +60°. Os perpendiculares são −30° e +150°. DI positiva favorece −30°."
  },
  {
    "theme": "Bloqueios e marcapassos",
    "link": "ecg-bav.html",
    "prompt": "Ondas P regulares conduzem alternadamente, com PR de 180 ms nos batimentos conduzidos. Como classificar?",
    "options": [
      "Mobitz II confirmado",
      "BAV 2:1",
      "BAV total"
    ],
    "answer": 1,
    "note": "Há condução de uma em cada duas P. Essa sequência isolada não permite classificar em Mobitz I ou II."
  },
  {
    "theme": "Bloqueios e marcapassos",
    "link": "ecg-bav.html",
    "prompt": "No traçado, o PR se alonga de 160 para 220 e 260 ms, até uma P ficar sem QRS. Qual o padrão?",
    "options": [
      "BAV de primeiro grau",
      "Mobitz II",
      "Mobitz I"
    ],
    "answer": 2,
    "note": "No Wenckebach clássico, o PR se prolonga progressivamente antes da P não conduzida.",
    "trace": "mobitz"
  },
  {
    "theme": "Bloqueios e marcapassos",
    "link": "ecg-ramos.html",
    "prompt": "QRS largo, rSR′ em V1, S terminal alargada em V6, eixo de −65° e qR em aVL. Qual padrão?",
    "options": [
      "BRD associado ao bloqueio divisional anterossuperior",
      "BRE isolado",
      "Bloqueio divisional posteroinferior isolado"
    ],
    "answer": 0,
    "note": "A morfologia precordial sustenta BRD e o eixo com qR em aVL favorece o bloqueio divisional anterossuperior associado."
  },
  {
    "theme": "Bloqueios e marcapassos",
    "link": "ecg-marcapassos.html",
    "prompt": "Uma espícula ventricular durante pausa não é seguida de QRS. Qual falha é mais provável?",
    "options": [
      "Sensibilidade excessiva",
      "Perda de captura ventricular",
      "Inibição apropriada"
    ],
    "answer": 1,
    "note": "O estímulo foi emitido, mas não desencadeou despolarização ventricular."
  },
  {
    "theme": "Arritmias",
    "link": "ecg-taquiarritmias.html",
    "prompt": "Qual padrão se destaca na tira com RR irregular e P não identificáveis?",
    "options": [
      "Fibrilação atrial provável",
      "Taquicardia sinusal regular",
      "Flutter com condução fixa 2:1"
    ],
    "answer": 0,
    "note": "RR irregularmente irregular sem P repetitivas favorece FA. Confirme com registro clínico adequado.",
    "trace": "af"
  },
  {
    "theme": "Arritmias",
    "link": "ecg-taquiarritmias.html",
    "prompt": "Ondas F a 300/min e resposta ventricular regular a 150/min sugerem qual relação?",
    "options": [
      "3:1",
      "1:1",
      "2:1"
    ],
    "answer": 2,
    "note": "Duas ativações atriais para cada QRS explicam a razão 300:150."
  },
  {
    "theme": "Arritmias",
    "link": "ecg-taquiarritmias.html",
    "prompt": "Em taquicardia regular de QRS largo, qual achado favorece origem ventricular?",
    "options": [
      "Frequência isolada de 150 bpm",
      "Dissociação atrioventricular",
      "Pulso palpável"
    ],
    "answer": 1,
    "note": "A dissociação AV favorece TV. Captura e fusão, quando presentes, também podem ajudar."
  },
  {
    "theme": "Arritmias",
    "link": "ecg-bradiarritmias.html",
    "prompt": "PP basal regular de 800 ms interrompido por um PP de 1.600 ms. Que hipótese o padrão favorece?",
    "options": [
      "Bloqueio de saída sinoatrial tipo II",
      "Fibrilação atrial",
      "BAV de primeiro grau"
    ],
    "answer": 0,
    "note": "A pausa é o dobro do PP basal, padrão compatível com bloqueio de saída sinoatrial tipo II. A análise completa deve confirmar a hipótese."
  },
  {
    "theme": "Isquemia e eletrólitos",
    "link": "ecg-isquemia.html",
    "prompt": "Qual o limiar de supra novo no ponto J em V2 e V3 para homem de 32 anos, no contexto adequado e sem BRE ou hipertrofia ventricular esquerda?",
    "options": [
      "1 mm",
      "2,5 mm",
      "1,5 mm"
    ],
    "answer": 1,
    "note": "Em homens com menos de 40 anos, o limiar é de pelo menos 2,5 mm nas duas derivações contíguas V2 e V3."
  },
  {
    "theme": "Isquemia e eletrólitos",
    "link": "ecg-isquemia.html",
    "prompt": "Dor isquêmica persistente e infra horizontal em V1–V3. Quais derivações complementares ajudam a investigar acometimento posterior?",
    "options": [
      "V3R e V4R",
      "DI e aVL",
      "V7 a V9"
    ],
    "answer": 2,
    "note": "As derivações posteriores podem revelar supra que aparece como infra recíproco nas precordiais anteriores."
  },
  {
    "theme": "Isquemia e eletrólitos",
    "link": "ecg-eletrolitos.html",
    "prompt": "Em V3, a T está achatada e há U proeminente separada. Qual distúrbio considerar?",
    "options": [
      "Hipocalemia",
      "Hipercalcemia",
      "Hipercalemia com QRS alargado"
    ],
    "answer": 0,
    "note": "T de baixa amplitude, U proeminente e infra de ST podem ocorrer na hipocalemia. Não inclua U distinta na medida do QT.",
    "trace": "lowK"
  },
  {
    "theme": "Isquemia e eletrólitos",
    "link": "ecg-eletrolitos.html",
    "prompt": "O QT alongou principalmente porque a onda T começa mais tarde, com ST longo e QRS de mesma duração. Qual alteração é compatível?",
    "options": [
      "Hipercalcemia",
      "Hipocalcemia",
      "Sódio sérico estimável pelo ECG"
    ],
    "answer": 1,
    "note": "A hipocalcemia pode prolongar o QT sobretudo pelo alongamento do segmento ST. Correlacione com o laboratório."
  },
  {
    "theme": "Pediatria e sobrecargas",
    "link": "ecg-pediatrico.html",
    "prompt": "Recém-nascido a termo de 24 horas, bem, com eixo a +120°, R dominante e T positiva em V1. Como interpretar?",
    "options": [
      "Confirma sobrecarga direita patológica",
      "Confirma BRE",
      "Pode corresponder ao padrão neonatal fisiológico"
    ],
    "answer": 2,
    "note": "Predomínio ventricular direito e T positiva em V1 podem ocorrer nos primeiros dias de vida."
  },
  {
    "theme": "Pediatria e sobrecargas",
    "link": "ecg-pediatrico.html",
    "prompt": "Em uma criança de 7 anos sem sintomas, T invertida em V1 com T lateral positiva pode representar o quê?",
    "options": [
      "Padrão juvenil de repolarização",
      "IAM anterior confirmado",
      "Fibrilação atrial"
    ],
    "answer": 0,
    "note": "A repolarização juvenil pode manter T negativa nas precordiais direitas durante a infância."
  },
  {
    "theme": "Pediatria e sobrecargas",
    "link": "ecg-pediatrico.html",
    "prompt": "Lactente com início abrupto, RR fixo a 250 ms e P não identificáveis. Qual a hipótese?",
    "options": [
      "Taquicardia sinusal confirmada",
      "TSV provável",
      "Bradicardia sinusal"
    ],
    "answer": 1,
    "note": "RR de 250 ms corresponde a 240 bpm. Início abrupto, RR fixo e P não visível reforçam TSV no contexto pediátrico."
  },
  {
    "theme": "Pediatria e sobrecargas",
    "link": "ecg-sobrecargas.html",
    "prompt": "R de 10 mm em aVL e S de 12 mm em V3 em uma mulher adulta. Qual o resultado do critério de Cornell?",
    "options": [
      "12 mm e abaixo do limiar",
      "22 mm e acima do limiar",
      "2 mm e abaixo do limiar"
    ],
    "answer": 1,
    "note": "Some R + profundidade de S. Pela SBC, 22 mm preenchem o critério de voltagem para mulheres, de pelo menos 20 mm."
  },
  {
    "theme": "Emergências",
    "link": "ecg-emergencias.html",
    "prompt": "Adulto inconsciente, sem respiração normal e sem pulso, com ritmo organizado no monitor. Qual a classificação?",
    "options": [
      "AESP",
      "Fibrilação ventricular",
      "TV sem pulso"
    ],
    "answer": 0,
    "note": "Um ritmo organizado sem pulso palpável configura AESP, um ritmo não chocável."
  },
  {
    "theme": "Emergências",
    "link": "ecg-emergencias.html",
    "prompt": "Traçado caótico sem QRS organizados em adulto confirmado em PCR. Qual prioridade após iniciar RCP?",
    "options": [
      "Cardioversão sincronizada",
      "Desfibrilação assim que possível",
      "Aguardar avaliação de troponina"
    ],
    "answer": 1,
    "note": "FV é chocável. Desfibrile assim que possível e retome as compressões após o choque.",
    "trace": "vf"
  },
  {
    "theme": "Emergências",
    "link": "ecg-emergencias.html",
    "prompt": "TV monomórfica regular com pulso, hipotensão e alteração aguda de consciência atribuídas ao ritmo. Qual prioridade elétrica?",
    "options": [
      "Apenas observação",
      "Choque não sincronizado de rotina",
      "Cardioversão sincronizada"
    ],
    "answer": 2,
    "note": "Este cenário de TV monomórfica com pulso e instabilidade pede cardioversão sincronizada."
  },
  {
    "theme": "Emergências",
    "link": "ecg-emergencias.html",
    "prompt": "Adulto com bradicardia e hipóxia após sedação. O que deve ocorrer em paralelo à monitorização?",
    "options": [
      "Suporte ventilatório conforme avaliação e investigação da causa reversível",
      "Aguardar apenas o ECG de 12 derivações",
      "Cardioversão sincronizada de rotina"
    ],
    "answer": 0,
    "note": "A hipóxia e o comprometimento ventilatório exigem suporte imediato. O ECG é parte da avaliação, junto com perfusão e causas reversíveis."
  }
];
const id=key=>document.getElementById(key);
const themes=[...new Set(bank.map(q=>q.theme))];
const topic=id("topic"), form=id("quiz"), next=id("next"), grade=id("grade"), review=id("review");
const canvas=id("trace"),ctx=canvas.getContext("2d");
const errors=new Set();
let round=[], position=0, score=0, answered=false;
for(const name of themes){
 const option=document.createElement("option");option.value=name;option.textContent=name;topic.append(option);
}
function wave(t,start,width,height){
 return t<=start||t>=start+width?0:height*Math.sin(Math.PI*(t-start)/width)**2;
}
const irregular=[270,690,1100,1680,2030,2580,2930,3460,4000,4380,4930,5420,5850];
function voltage(t,kind){
 if(kind==="vf"){
  const s=t/1000;
  return .75*((.42+.12*Math.sin(5.5*s))*Math.sin(28*s+1.8*Math.sin(4*s))+.10*Math.sin(53*s));
 }
 if(kind==="mobitz"){
  const p=t%720, phase=t%2880;
  const q=[305,1085,1845].find(start=>phase>=start&&phase<start+320);
  const base=wave(p,145,85,.13);
  return q===undefined?base:base+wave(phase-q,0,55,.83)+wave(phase-q,55,30,-.20)+wave(phase-q,130,170,.21);
 }
 if(kind==="af"){
  let value=.018*Math.sin(t*.05)+.013*Math.sin(t*.043);
  for(const q of irregular)value+=wave(t,q,58,.85)+wave(t,q+58,26,-.18)+wave(t,q+131,152,.21);
  return value;
 }
 const phase=t%800;
 return wave(phase,100,80,.13)+wave(phase,250,60,.82)+wave(phase,310,25,-.18)
 -wave(phase,337,160,.055)+wave(phase,434,146,.066)+wave(phase,607,132,.23);
}
function line(x,y,a,b,color){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
}
function draw(kind){
 id("trace-panel").hidden=!kind;
 if(!kind)return;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let i=0;i<=150;i++)line(12+i*10,12,12+i*10,152,i%5?"#f1d6dc":"#e2a6b3");
 for(let y=12;y<=152;y+=10)line(12,y,1512,y,(y-12)%50?"#f1d6dc":"#e2a6b3");
 ctx.beginPath();ctx.moveTo(12,102-100*voltage(0,kind));
 for(let t=2;t<=6000;t+=2)ctx.lineTo(12+t/4,102-100*voltage(t,kind));
 ctx.strokeStyle="#092c50";ctx.lineWidth=2;ctx.stroke();
}
function updateReview(){
 review.disabled=errors.size===0;
 review.textContent="Rever erros ("+errors.size+")";
}
function show(){
 const q=bank[round[position]];
 id("progress").textContent="Questão "+(position+1)+" de "+round.length+" · "+q.theme;
 id("prompt").textContent=q.prompt;
 id("feedback").textContent="";
 id("lesson").hidden=true;
 const options=id("options");
 options.replaceChildren();
 q.options.forEach((text,index)=>{
  const label=document.createElement("label"), input=document.createElement("input");
  input.type="radio";input.name="answer";input.value=String(index);input.required=true;
  label.append(input," "+text);options.append(label);
 });
 next.hidden=true;grade.hidden=false;form.hidden=false;answered=false;
 draw(q.trace);
}
function start(indices){
 round=indices;position=0;score=0;show();
}
function startTopic(){
 start(bank.flatMap((q,i)=>!topic.value||q.theme===topic.value?[i]:[]));
}
topic.addEventListener("change",startTopic);
id("restart").addEventListener("click",startTopic);
review.addEventListener("click",()=>{if(errors.size)start([...errors]);});
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(answered)return;
 const index=round[position],q=bank[index],value=new FormData(form).get("answer");
 if(value===null)return;
 const correct=Number(value)===q.answer;
 if(correct){score++;errors.delete(index);}else errors.add(index);
 id("feedback").textContent=(correct?"Correto. ":"Revise. ")+q.options[q.answer]+". "+q.note;
 id("lesson").href=q.link;id("lesson").hidden=false;
 answered=true;grade.hidden=true;next.hidden=false;
 next.textContent=position===round.length-1?"Ver resultado":"Próxima questão";
 for(const input of id("options").querySelectorAll("input"))input.disabled=true;
 updateReview();
});
next.addEventListener("click",()=>{
 if(!answered)return;
 position++;
 if(position<round.length){show();id("prompt").focus();return;}
 form.hidden=true;next.hidden=true;id("lesson").hidden=true;draw();
 id("progress").textContent="Rodada concluída";
 id("prompt").textContent=score+" de "+round.length+" acertos";
 id("feedback").textContent=errors.size?"Você pode refazer as questões pendentes em Rever erros.":"Você acertou todas as questões pendentes.";
 id("prompt").focus();
});
updateReview();startTopic();
