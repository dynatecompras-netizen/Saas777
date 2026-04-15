// ─── EDITAR DATA DE ENTREGA ───────────────────────────────
function setEntregaDias(dias){
  var base = new Date();
  base.setHours(0,0,0,0);
  if(_pedCriadoEm){
    var baseDate = strToDate(_pedCriadoEm.split(' ')[0]);
    if(baseDate){
      base = baseDate;
    }
  }
  var nova;
  if(dias<=25){
    nova = adicionarDiasUteis(base,dias);
  } else {
    nova = new Date(base.getTime());
    nova.setDate(nova.getDate()+dias);
  }
  var inp=document.getElementById('m-entrega-data');
  if(inp) inp.value = dateToStr(nova);
  _pedEntrega = dateToStr(nova);
}

