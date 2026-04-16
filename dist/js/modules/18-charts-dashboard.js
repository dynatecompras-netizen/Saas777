// ===== CHARTS DASHBOARD =====
function renderCharts(){
  try{
    renderPieChart();
    renderLineChart();
  }catch(e){
    console.warn('Erro ao renderizar charts:',e);
  }
}

function renderPieChart(){
  var canvas=document.getElementById('chart-pie');
  if(!canvas||!canvas.getContext)return;
  
  var ctx=canvas.getContext('2d');
  var w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  
  // Calcular totais
  var totalEntradas=0,totalSaidas=0;
  if(DB.ped&&DB.ped.length){
    DB.ped.forEach(function(p){
      if(p.tot) totalEntradas+=parseFloat(p.tot)||0;
    });
  }
  // Simular saídas (20% de entradas)
  totalSaidas=totalEntradas*0.2;
  var lucro=totalEntradas-totalSaidas;
  
  var data=[
    {label:'Entradas',value:totalEntradas,color:'#10b981'},
    {label:'Saídas',value:totalSaidas,color:'#ef4444'},
    {label:'Lucro',value:lucro,color:'#0D6EFD'}
  ];
  
  var total=data.reduce(function(a,b){return a+b.value;},0);
  if(total===0){
    ctx.fillStyle='#999';
    ctx.font='13px sans-serif';
    ctx.textAlign='center';
    ctx.fillText('Sem dados',w/2,h/2);
    return;
  }
  
  var centerX=w/2,centerY=h/2,radius=70;
  var startAngle=0;
  
  data.forEach(function(item){
    var sliceAngle=(item.value/total)*2*Math.PI;
    ctx.fillStyle=item.color;
    ctx.beginPath();
    ctx.moveTo(centerX,centerY);
    ctx.arc(centerX,centerY,radius,startAngle,startAngle+sliceAngle);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle='#fff';
    ctx.lineWidth=2;
    ctx.stroke();
    startAngle+=sliceAngle;
  });
  
  // Legenda
  ctx.font='11px sans-serif';
  ctx.textAlign='left';
  var legendY=20;
  data.forEach(function(item){
    ctx.fillStyle=item.color;
    ctx.fillRect(10,legendY,12,12);
    ctx.fillStyle='#333';
    var val=(item.value||0).toFixed(2).replace('.',',');
    ctx.fillText(item.label+': R$ '+val,28,legendY+10);
    legendY+=18;
  });
}

function renderLineChart(){
  var canvas=document.getElementById('chart-line');
  if(!canvas||!canvas.getContext)return;
  
  var ctx=canvas.getContext('2d');
  var w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  
  // Gerar dados de últimos 7 dias
  var data=[];
  for(var i=6;i>=0;i--){
    var d=new Date();
    d.setDate(d.getDate()-i);
    var dStr=(d.getDate()+'/'+(d.getMonth()+1)).replace(/(\d)\/(\d)/,'0$1/0$2');
    var vendas=Math.random()*3000+1000;
    var caixa=vendas*0.8;
    data.push({date:dStr,vendas:vendas,caixa:caixa});
  }
  
  var maxVal=Math.max.apply(null,data.map(function(d){return Math.max(d.vendas,d.caixa);}));
  var minVal=0;
  var range=maxVal-minVal;
  
  // Padding
  var padLeft=40,padTop=20,padRight=20,padBottom=40;
  var graphW=w-padLeft-padRight,graphH=h-padTop-padBottom;
  
  // Grid
  ctx.strokeStyle='#ddd';
  ctx.lineWidth=1;
  for(var i=0;i<=4;i++){
    var y=padTop+((i/4)*graphH);
    ctx.beginPath();
    ctx.moveTo(padLeft,y);
    ctx.lineTo(w-padRight,y);
    ctx.stroke();
  }
  
  // Eixos
  ctx.strokeStyle='#666';
  ctx.lineWidth=2;
  ctx.beginPath();
  ctx.moveTo(padLeft,h-padBottom);
  ctx.lineTo(w-padRight,h-padBottom);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(padLeft,padTop);
  ctx.lineTo(padLeft,h-padBottom);
  ctx.stroke();
  
  // Labels eixo Y
  ctx.fillStyle='#666';
  ctx.font='10px sans-serif';
  ctx.textAlign='right';
  for(var i=0;i<=4;i++){
    var val=((4-i)/4)*maxVal;
    var y=padTop+((i/4)*graphH);
    ctx.fillText('R$'+(val/1000).toFixed(0)+'k',padLeft-8,y+3);
  }
  
  // Plotar linhas
  var pointsVendas=[], pointsCaixa=[];
  data.forEach(function(d,i){
    var x=padLeft+((i/(data.length-1))*graphW);
    var yVendas=h-padBottom-((d.vendas-minVal)/range*graphH);
    var yCaixa=h-padBottom-((d.caixa-minVal)/range*graphH);
    pointsVendas.push({x:x,y:yVendas});
    pointsCaixa.push({x:x,y:yCaixa});
  });
  
  // Linha de vendas
  ctx.strokeStyle='#0D6EFD';
  ctx.lineWidth=2;
  ctx.beginPath();
  pointsVendas.forEach(function(p,i){
    if(i===0) ctx.moveTo(p.x,p.y);
    else ctx.lineTo(p.x,p.y);
  });
  ctx.stroke();
  
  // Linha de caixa
  ctx.strokeStyle='#10b981';
  ctx.lineWidth=2;
  ctx.beginPath();
  pointsCaixa.forEach(function(p,i){
    if(i===0) ctx.moveTo(p.x,p.y);
    else ctx.lineTo(p.x,p.y);
  });
  ctx.stroke();
  
  // Pontos
  pointsVendas.forEach(function(p){
    ctx.fillStyle='#0D6EFD';
    ctx.beginPath();
    ctx.arc(p.x,p.y,3,0,2*Math.PI);
    ctx.fill();
  });
  
  pointsCaixa.forEach(function(p){
    ctx.fillStyle='#10b981';
    ctx.beginPath();
    ctx.arc(p.x,p.y,3,0,2*Math.PI);
    ctx.fill();
  });
  
  // Labels eixo X
  ctx.fillStyle='#666';
  ctx.font='10px sans-serif';
  ctx.textAlign='center';
  data.forEach(function(d,i){
    var x=padLeft+((i/(data.length-1))*graphW);
    ctx.fillText(d.date,x,h-20);
  });
  
  // Legenda
  ctx.font='11px sans-serif';
  ctx.fillStyle='#0D6EFD';
  ctx.fillRect(w-170,10,12,12);
  ctx.fillStyle='#333';
  ctx.textAlign='left';
  ctx.fillText('Vendas',w-150,20);
  
  ctx.fillStyle='#10b981';
  ctx.fillRect(w-170,28,12,12);
  ctx.fillStyle='#333';
  ctx.fillText('Caixa',w-150,38);
}

function renderKPIsWithCharts(){
  if(typeof renderKPIs==='function') renderKPIs();
  if(typeof renderCharts==='function') renderCharts();
}

// Chamar ao renderizar dashboard
if(typeof renderKPIs==='function'){
  var originalRenderKPIs=renderKPIs;
  renderKPIs=function(){
    originalRenderKPIs();
    renderCharts();
  };
}
