// ===== ITENS PEDIDO =====
function addItem(){
  var pid=gv('ped-prod');
  var qtd=parseInt(gv('ped-qtd'))||1;
  var vuRaw=(gv('ped-vu')||'0').replace(/[R$\s]/g,'').replace(/\./g,'').replace(',','.');
  var vu=parseFloat(vuRaw)||0;
  if(!pid){alert('Selecione um produto na busca acima.');return;}
  var prod=DB.prod.find(function(p){return String(p.cod)===String(pid);});
  if(!prod){alert('Produto nÃ£o encontrado. Selecione novamente.');return;}
  if(!vu){
    var vistaRaw=(prod.vista||'0').replace(/[R$\s]/g,'').replace(/\./g,'').replace(',','.');
    vu=parseFloat(vistaRaw)||0;
  }
  pI.push({n:pI.length+1,prod:prod,qtd:qtd,vu:vu,tot:qtd*vu,imgs:[null,null],cfop:prod.cfop||''});
  renderI();
  // Limpar seleÃ§Ã£o para prÃ³ximo item
  sv('ped-prod','');
  sv('ped-qtd','1');
  sv('ped-vu','');
  limparProdSel();
}
function renderI(){
  var tot=0;
  var cc=document.getElementById('col-custo');
  if(cc) cc.style.display=showC?'':'none';
  var cols=showC?10:9;
  var tbody=document.getElementById('bi');
  if(!tbody)return;
  if(!pI.length){
    tbody.innerHTML='<tr><td colspan="'+cols+'" style="text-align:center;color:var(--mt);padding:20px">Nenhum item adicionado.</td></tr>';
    document.getElementById('ped-total').textContent='R$ 0,00';
    document.getElementById('ptl').textContent='R$ 0,00';
    return;
  }
  var html='';
  pI.forEach(function(item,i){
    tot+=item.tot;
    var s0=item.imgs[0]
      ?'<img src="'+item.imgs[0]+'" style="width:44px;height:38px;object-fit:cover;border-radius:5px">'
      :'<div style="width:44px;height:38px;border:1.5px dashed var(--bd);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer" onclick="pickImg('+i+',0)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg></div>';
    var s1=item.imgs[1]
      ?'<img src="'+item.imgs[1]+'" style="width:44px;height:38px;object-fit:cover;border-radius:5px">'
      :'<div style="width:44px;height:38px;border:1.5px dashed var(--bd);border-radius:6px;display:flex;align-items:center;justify-content:center;cursor:pointer" onclick="pickImg('+i+',1)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>';
    var ct=showC?'<td style="color:var(--am);font-size:10px">'+(item.prod.custo||'â€”')+'</td>':'';
    html+='<tr>'
      +'<td style="text-align:center;font-weight:700;color:var(--acc)">'+(i+1)+'</td>'
      +'<td><div style="display:flex;gap:3px">'+s0+s1+'</div></td>'
      +'<td><strong>'+item.prod.cod+' â€” '+item.prod.desc+'</strong>'
        +(item.cfop?'<div style="font-size:10px;color:var(--mt)">CFOP: '+item.cfop+'</div>':'')
        +'</td>'
      +'<td style="font-size:10px">'+(item.prod.ncm||'â€”')+'</td>'
      +'<td style="text-align:center">'+item.qtd+'</td>'
      +'<td style="font-size:10px">'+(item.prod.un||'PC')+'</td>'
      +'<td style="font-weight:600">R$ '+item.vu.toFixed(2).replace('.',',')+'</td>'
      +'<td style="font-weight:700;color:var(--gn)">R$ '+item.tot.toFixed(2).replace('.',',')+'</td>'
      +ct
      +'<td><div style="display:flex;gap:3px">'
        +'<button class="bedit" data-i="'+i+'" onclick="editItem(this)">Edit.</button>'
        +'<button class="bdel" data-i="'+i+'" onclick="rmItem(this)">Del.</button>'
        +'</div></td>'
      +'</tr>';
  });
  tbody.innerHTML=html;
  var fmt='R$ '+tot.toFixed(2).replace('.',',');
  document.getElementById('ped-total').textContent=fmt;
  document.getElementById('ptl').textContent=fmt;
}
function rmI(i){pI.splice(i,1);pI.forEach(function(x,n){x.n=n+1;});renderI();}
function editI(i){
  var item=pI[i];
  var nq=prompt('Quantidade (atual: '+item.qtd+'):',item.qtd);if(nq===null)return;
  var nv=prompt('Valor unitÃ¡rio (atual: '+item.vu.toFixed(2)+'):',item.vu.toFixed(2));if(nv===null)return;
  item.qtd=parseInt(nq)||item.qtd;
  item.vu=parseFloat(nv.replace(',','.'))||item.vu;
  item.tot=item.qtd*item.vu;renderI();
}
function pickImg(ii,si){imgT={ii:ii,si:si};document.getElementById('fi').click();}
function handleImg(e){
  var f=e.target.files[0];if(!f||!imgT)return;
  var r=new FileReader();
  r.onload=function(ev){pI[imgT.ii].imgs[imgT.si]=ev.target.result;renderI();imgT=null;e.target.value='';};
  r.readAsDataURL(f);
}
function togCusto(){showC=!showC;document.getElementById('btn-custo').classList.toggle('act',showC);renderI();}

function toggleCarrierPhone(){
  var transp = gv('ot');
  var phoneLabel = document.getElementById('ot-phone-label');
  var phoneInput = document.getElementById('ot-phone');
  if(transp.trim()){
    if(phoneLabel) phoneLabel.style.display = 'block';
    if(phoneInput) phoneInput.style.display = 'block';
  } else {
    if(phoneLabel) phoneLabel.style.display = 'none';
    if(phoneInput) phoneInput.style.display = 'none';
  }
}

// ===== MODAIS SALVAR =====
function savePgto(){
  var forma=gv('pf');
  var valorParcela = gv('pp');
  if(forma==='À Vista' || forma==='Boleto'){
    var ddlValue = gv('ddl')||'—';
    pgI.f=forma;
    pgI.p='DDL: '+ddlValue;
  } else {
    pgI.f=forma;
    pgI.p=valorParcela;
  }
  var pgtoLbl=document.getElementById('pgto-lbl');
  if(pgtoLbl) pgtoLbl.textContent=pgI.f+' '+pgI.p;
  var pgtoW=document.getElementById('pgto-w');
  if(pgtoW) pgtoW.style.display='flex';
  logH('Pagamento','Definido: '+pgI.f+' '+pgI.p);
  closeM('m-pgto');
}
function saveObs(){
  var freteVal=gv('of');
  obsI.fr=freteVal;
  var fretelbl=document.getElementById('frete-lbl');
  var fretew=document.getElementById('frete-w');
  if(fretelbl) fretelbl.textContent=freteVal.split(' ')[0];
  if(fretew) fretew.style.display='flex';
  var transp=gv('ot');
  var transpPhone = gv('ot-phone');
  obsI.transp = transp;
  obsI.transpPhone = transpPhone;
  if(transp){
    var trw=document.getElementById('transp-w');
    var trl=document.getElementById('transp-lbl');
    if(trw) trw.style.display='flex';
    if(trl) trl.textContent=transp;
  }

  // Salvar data de entrega
  var dataEntrega = gv('m-entrega-data');
  if(dataEntrega){
    _pedEntrega = dataEntrega;
    var de=document.getElementById('pdata-entrega');
    if(de) de.textContent=dataEntrega;
  }

  // Salvar número do cliente
  var codCliente = gv('obs-cli');
  if(codCliente){
    obsI.codCliente = codCliente;
  }

  logH('Observações','Frete: '+freteVal+(transp?' | '+transp:'')+(dataEntrega?' | Entrega: '+dataEntrega:''));
  closeM('m-obs');
}
function saveFat(){
  fatConf=true;document.getElementById('fat-w').style.display='flex';
  logH('Faturamento','Configurado');closeM('m-fat');
}
function alterarSenha(){
  var a=gv('s-atual'),n=gv('s-nova'),c=gv('s-conf');
  if(!usuarioAtual||a!==usuarioAtual.pw){alert('Senha atual incorreta.');return;}
  if(!n||n.length<4){alert('A nova senha deve ter ao menos 4 caracteres.');return;}
  if(n!==c){alert('A confirmaÃ§Ã£o nÃ£o confere com a nova senha.');return;}
  usuarioAtual.pw=n;
  var idx=USERS.findIndex(function(x){return x.login===usuarioAtual.login;});
  if(idx>-1)USERS[idx].pw=n;
  logH('Senha','Senha de '+usuarioAtual.nome+' alterada');
  showToast('âœ… Senha alterada com sucesso!','ok',3500);
  closeM('m-senha');['s-atual','s-nova','s-conf'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
}

// ===== SALVAR PEDIDO =====
function salvarPedido(){
  if(!pI.length){showToast('âš  Adicione ao menos um item ao pedido.','err',3000);return;}
  var cli=document.getElementById('pcl').textContent;
  if(cli==='â€”'){showToast('âš  Selecione um cliente para o pedido.','err',3000);return;}
  var tot=pI.reduce(function(s,i){return s+i.tot;},0);
  var num=DB.nped++;
  // Data de criaÃ§Ã£o: usar a que foi definida ao abrir (imutÃ¡vel)
  // Se por algum motivo estiver vazia, usar agora
  var criacao = _pedCriadoEm || timestampCompleto();
  var entrega = _pedEntrega  || calcDataEntregaPadrao();
  var ped={
    num:num,
    data:hojeStr(),
    hora:agoraStr(),
    criadoEm:criacao,       // timestamp completo dd/mm/aaaa HH:MM:SS
    dataEntrega:entrega,    // data de entrega (editÃ¡vel)
    resp:usuarioAtual?usuarioAtual.nome:'Operador',
    cli:cli.replace(/^\d+ â€” /,''),
    cliFull:cli,
    itens:pI.length,
    tot:tot,
    status:'Pendente',
    tipo:'ped',
    pgto:pgI.f+' '+pgI.p,
    itensData:pI.map(function(x){
      return{cod:x.prod.cod,desc:x.prod.desc,qtd:x.qtd,vu:x.vu,tot:x.tot,ncm:x.prod.ncm,un:x.prod.un};
    })
  };
  DB.ped.push(ped);
  lastPeds.unshift({
    num:num,data:hojeStr(),hora:agoraStr(),
    resp:ped.resp,
    cli:ped.cli.substring(0,12).toUpperCase(),
    total:tot,status:'Pendente',tipo:'ped',
    criadoEm:criacao,dataEntrega:entrega
  });
  logH('Pedido','NÂº '+num+' â€” '+ped.cli+' â€” R$ '+tot.toFixed(2)+' â€” Entrega: '+entrega);
  // Atualizar pibar com nÃºmero salvo
  var pnl=document.getElementById('pnl');if(pnl)pnl.textContent=num;
  var nfePed=document.getElementById('nfe-ped');if(nfePed)nfePed.textContent=num;
  renderPedSide();
  renderKPIs();
  atualizarBotaoAtraso();
  pI=[];renderI();
  showToast('âœ… Pedido NÂº '+num+' salvo! Entrega: '+entrega,'ok',4000);
  salvarDB();
  showPg('dash');
}
function novoPedido(){
  pI=[];
  renderI();
  // Datas: criaÃ§Ã£o = agora (imutÃ¡vel); entrega = +7 dias Ãºteis (editÃ¡vel)
  _pedCriadoEm = timestampCompleto();
  _pedEntrega  = calcDataEntregaPadrao();
  // Atualizar pibar
  var pnl=document.getElementById('pnl');if(pnl)pnl.textContent='â€”';
  var pcl=document.getElementById('pcl');if(pcl)pcl.textContent='â€”';
  var ptl=document.getElementById('ptl');if(ptl)ptl.textContent='R$ 0,00';
  var pedtot=document.getElementById('ped-total');if(pedtot)pedtot.textContent='R$ 0,00';
  var presp=document.getElementById('presp');if(presp)presp.textContent=usuarioAtual?usuarioAtual.nome:'â€”';
  var dc=document.getElementById('pdata-criacao');if(dc)dc.textContent=_pedCriadoEm;
  var de=document.getElementById('pdata-entrega');if(de)de.textContent=_pedEntrega;
  ['pgto-w','frete-w','fat-w','transp-w'].forEach(function(id){
    var el=document.getElementById(id);if(el)el.style.display='none';
  });
  pgI={f:'Ã€ Vista',p:'1x'};obsI={fr:''};fatConf=false;
  ['ped-search','ped-prod','ped-vu'].forEach(function(id){sv(id,'');});
  var prv=document.getElementById('prod-selected-preview');
  if(prv)prv.style.display='none';
  logH('Pedido','Novo pedido iniciado â€” entrega prevista: '+_pedEntrega);
}

// ===== NAVEGAR PEDIDOS =====
function navPed(dir){
  var all=lastPeds.concat(DB.ped);if(!all.length){alert('Nenhum pedido.');return;}
  var cur=parseInt(document.getElementById('pnl').textContent)||0;
  var idx=all.findIndex(function(p){return p.num===cur;});
  var p;
  if(dir==='F')p=all[0];
  else if(dir==='L')p=all[all.length-1];
  else if(dir==='P')p=all[Math.max(0,idx-1)];
  else p=all[Math.min(all.length-1,idx+1)];
  if(p)carregaPed(p.num);
}
function carregaPed(num){
  var all=lastPeds.concat(DB.ped);
  var p=all.find(function(x){return x.num===num;});if(!p)return;
  document.getElementById('pnl').textContent=p.num;
  document.getElementById('pcl').textContent=p.cliFull||(p.num+' â€” '+p.cli);
  document.getElementById('ptl').textContent='R$ '+((p.total||p.tot||0).toFixed(2).replace('.',','));
  document.getElementById('ped-total').textContent='R$ '+((p.total||p.tot||0).toFixed(2).replace('.',','));
  var nfePed=document.getElementById('nfe-ped');if(nfePed)nfePed.textContent=p.num;
  // Restaurar datas na pibar
  var presp=document.getElementById('presp');
  if(presp)presp.textContent=p.resp||'â€”';
  var dc=document.getElementById('pdata-criacao');
  if(dc)dc.textContent=p.criadoEm||p.data+' '+p.hora||'â€”';
  var de=document.getElementById('pdata-entrega');
  if(de)de.textContent=p.dataEntrega||'â€”';
  // Guardar nas vars globais para ediÃ§Ã£o
  _pedCriadoEm=p.criadoEm||p.data||'';
  _pedEntrega=p.dataEntrega||'';
}

// ===== AÃ‡Ã•ES DO PEDIDO =====
function copiarPedido(){
  var n=document.getElementById('pnl').textContent;if(n==='â€”'){alert('Nenhum pedido selecionado.');return;}
  if(!confirm('Copiar pedido '+n+'?'))return;
  var num=DB.nped++;logH('CÃ³pia','Pedido '+n+' â†’ '+num);alert('Pedido '+n+' copiado como NÂº '+num+'!');
}
function transformarOrc(){
  var n=document.getElementById('pnl').textContent;if(n==='â€”'){alert('Nenhum pedido selecionado.');return;}
  if(!confirm('Transformar pedido '+n+' em orÃ§amento?'))return;
  logH('â†’OrÃ§amento','Pedido '+n);alert('Pedido '+n+' transformado em orÃ§amento!');
}
function atualizarPed(){
  var n=document.getElementById('pnl').textContent;if(n==='â€”'){alert('Nenhum pedido selecionado.');return;}
  logH('AtualizaÃ§Ã£o','Pedido '+n);alert('Pedido '+n+' atualizado!');
}
function excluirPedido(){
  var n=document.getElementById('pnl').textContent;if(n==='â€”'){alert('Nenhum pedido selecionado.');return;}
  if(!confirm('Excluir pedido '+n+'?\nEsta aÃ§Ã£o nÃ£o pode ser desfeita.'))return;
  DB.ped=DB.ped.filter(function(p){return p.num!==parseInt(n);});
  lastPeds=lastPeds.filter(function(p){return p.num!==parseInt(n);});
  logH('ExclusÃ£o','Pedido '+n+' excluÃ­do');
  novoPedido();renderPedSide();alert('Pedido '+n+' excluÃ­do.');

  salvarDB();
}
function enviarWhatsApp(){
  var cli=document.getElementById('pcl').textContent;if(cli==='â€”'){alert('Selecione um cliente primeiro.');return;}
  var cod=parseInt(cli.split(' ')[0]);
  var c=DB.cli.find(function(x){return x.cod===cod;});
  if(c&&c.wa){
    logH('WhatsApp','Pedido enviado para '+c.wa);
    alert('WhatsApp: '+c.wa+'\n\nEm produÃ§Ã£o: abrirÃ¡ link direto com o pedido em PDF.');
  }else{alert('Cliente nÃ£o possui WhatsApp cadastrado.\nEdite o cadastro do cliente e informe o nÃºmero.');}
}
function enviarEmail(){
  var cli=document.getElementById('pcl').textContent;if(cli==='â€”'){alert('Selecione um cliente primeiro.');return;}
  var cod=parseInt(cli.split(' ')[0]);
  var c=DB.cli.find(function(x){return x.cod===cod;});
  if(c&&c.email){logH('E-mail','Enviado para '+c.email);alert('E-mail enviado para: '+c.email);}
  else{alert('Cliente nÃ£o possui e-mail cadastrado.\nEdite o cadastro do cliente e informe o e-mail.');}
}
function remPedBranco(){
  if(!confirm('Remover todos os pedidos em branco (sem itens)?'))return;
  var a=DB.ped.length;DB.ped=DB.ped.filter(function(p){return p.itens>0;});
  logH('Limpeza','Removidos '+(a-DB.ped.length)+' pedido(s) em branco');
  alert('OperaÃ§Ã£o concluÃ­da. Removidos '+(a-DB.ped.length)+' pedido(s) em branco.');
}

// ===== BUSCA PEDIDO =====
function buscarPed(){
  var num=gv('bn').trim(),cli=(gv('bc')||'').toLowerCase();
  var all=lastPeds.concat(DB.ped);
  var res=all.filter(function(p){return(!num||String(p.num)===num)&&(!cli||(p.cli||'').toLowerCase().includes(cli));});
  var div=document.getElementById('br');
  if(!res.length){div.innerHTML='<div class="emsg">Nenhum pedido encontrado.</div>';return;}
  div.innerHTML='<table class="tbl" style="margin-top:8px"><thead><tr><th>NÂº</th><th>Data</th><th>Cliente</th><th>Total</th></tr></thead><tbody>'
    +res.map(function(p){
      return'<tr style="cursor:pointer" onclick="carregaPed('+p.num+');closeM(\'m-busca\');showPg(\'pedido\')">'
        +'<td style="color:var(--acc);font-weight:700">'+p.num+'</td><td>'+p.data+'</td><td>'+(p.cli||'â€”')+'</td>'
        +'<td style="color:var(--gn);font-weight:600">R$&nbsp;'+((p.total||p.tot||0).toFixed(2).replace('.',','))+'</td></tr>';
    }).join('')+'</tbody></table>';
}

// ===== IMPRESSÃƒO =====
function formatCurrency(value){
  var num = typeof value === 'string' ? parseFloat(value.replace(',','.').replace(/[^0-9-.]/g,'')) : parseFloat(value);
  if(isNaN(num)) num = 0;
  return 'R$ ' + num.toFixed(2).replace('.',',');
}
function escapeHtml(value){
  if(value===null||value===undefined) return '';
  return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function getCurrentOrderForPrint(type){
  var orderId = document.getElementById('pnl') ? document.getElementById('pnl').textContent.trim() : 'â€”';
  var clientName = document.getElementById('pcl') ? document.getElementById('pcl').textContent.trim() : 'â€”';
  var createdDate = document.getElementById('pdata-criacao') ? document.getElementById('pdata-criacao').textContent.trim() : '';
  var deliveryDate = document.getElementById('pdata-entrega') ? document.getElementById('pdata-entrega').textContent.trim() : '';
  var total = 0;
  var products = [];
  if(Array.isArray(pI)){
    products = pI.map(function(item){
      var subtotal = parseFloat(item.tot) || (parseFloat(item.qtd||0) * parseFloat(item.vu||0));
      total += subtotal;
      return {
        name: item.prod.desc || item.prod.cod || 'Produto',
        quantity: item.qtd || 0,
        price: parseFloat(item.vu) || 0,
        subtotal: subtotal
      };
    });
  }
  if(!total && document.getElementById('ptl')){
    total = parseFloat((document.getElementById('ptl').textContent||'').replace(/[R$\s]/g,'').replace(/\./g,'').replace(',','.'))||0;
  }
  var transportType = (obsI && obsI.transp) ? obsI.transp : '';
  var notes = '';
  if(obsI){
    if(obsI.fr) notes += 'Frete: '+obsI.fr;
    if(obsI.transpPhone) notes += (notes ? ' | ' : '') + 'Contato: '+obsI.transpPhone;
  }
  return {
    id: orderId || 'â€”',
    clientName: clientName || 'â€”',
    date: createdDate || '',
    deliveryDate: deliveryDate || '',
    transportType: transportType,
    notes: notes,
    products: products,
    total: total
  };
}
const LOGO_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='; // Placeholder - replace with actual base64 logo

function handlePrint(order, type) {
  if (!order || !Array.isArray(order.products) || !order.products.length) {
    alert('Adicione ao menos um item ao pedido.');
    return;
  }
  const html = generateOrderHTML(order, type);
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Não foi possível abrir a janela de impressão. Desative bloqueadores de pop-up.');
    return;
  }
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function generateOrderHTML(order, type) {
  const isOffice = type === 'office';
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${isOffice ? 'Pedido Comercial' : 'Ordem de Produção'} ${order.id || ''}</title>
  <style>${getStyles()}</style>
</head>
<body>
  <div class="page-break">
    ${generateHeader(order)}
    ${generateInfo(order, isOffice)}
    ${generateProducts(order, isOffice)}
    ${isOffice ? generateTotal(order) : generateChecklist()}
    ${generateQR(order)}
  </div>
</body>
</html>`;
}

function generateHeader(order) {
  return `
    <div class="header">
      <div class="logo-section">
        <img src="${LOGO_BASE64}" alt="Logo" class="logo">
        <div class="company-info">
          <h1>HENRIQUE GERENCIAMENTO EMPRESARIAL</h1>
          <p>CNPJ: 54.746.625/0001-26</p>
        </div>
      </div>
      <div class="doc-type">
        <h2>${order.type === 'office' ? 'PEDIDO COMERCIAL' : 'ORDEM DE PRODUÇÃO'}</h2>
      </div>
    </div>
  `;
}

function generateInfo(order, isOffice) {
  const info = [
    { label: 'PEDIDO', value: order.id || '—' },
    { label: 'DATA', value: formatDate(order.date) },
    { label: 'ENTREGA', value: formatDate(order.deliveryDate) }
  ];

  if (isOffice) {
    info.push(
      { label: 'CLIENTE', value: order.clientName || '—' },
      { label: 'PAGAMENTO', value: order.paymentInfo || '—' },
      { label: 'TRANSPORTE', value: order.transport || '—' }
    );
  } else {
    info.push(
      { label: 'RESPONSÁVEL', value: order.responsible || '—' },
      { label: 'CLIENTE', value: order.clientName || '—' },
      { label: 'TRANSPORTE', value: order.transport || '—' }
    );
  }

  return `
    <div class="info-grid">
      ${info.map(item => `
        <div class="info-item">
          <span class="label">${item.label}</span>
          <span class="value">${item.value}</span>
        </div>
      `).join('')}
    </div>
  `;
}

function generateProducts(order, isOffice) {
  const products = Array.isArray(order.products) ? order.products : [];
  if (!products.length) {
    return '<div class="no-products">Nenhum produto adicionado.</div>';
  }

  let tableHtml = `
    <table class="products-table">
      <thead>
        <tr>
          <th>ITEM</th>
          <th>DESCRIÇÃO</th>
          <th>QTDE</th>
          ${isOffice ? '<th>V.UNIT.</th><th>TOTAL</th>' : '<th>VOL</th>'}
        </tr>
      </thead>
      <tbody>
  `;

  products.forEach((product, index) => {
    const quantity = product.quantity || product.qtd || 0;
    const volume = product.vol || product.volume || '—';
    const price = parseFloat(product.price || 0);
    const total = parseFloat(product.total || (quantity * price));

    tableHtml += `
      <tr>
        <td class="center">${index + 1}</td>
        <td>${product.name || (product.prod && product.prod.desc) || '—'}</td>
        <td class="center">${quantity}</td>
        ${isOffice ? `<td class="right">${formatCurrency(price)}</td><td class="right">${formatCurrency(total)}</td>` : `<td class="center">${volume}</td>`}
      </tr>
    `;

    if (product.technicalDetails || product.details) {
      tableHtml += generateTech(product, isOffice);
    }
  });

  tableHtml += '</tbody></table>';
  return tableHtml;
}

function generateTech(p, isOffice) {
  const details = p.technicalDetails || p.details || {};
  const fields = ['fio', 'roInicial', 'roFinal', 'pino', 'espessura', 'observacoes'];
  const labels = { fio: 'FIO', roInicial: 'R.O. INICIAL', roFinal: 'R.O. FINAL', pino: 'PINO', espessura: 'ESPESSURA', observacoes: 'OBSERVAÇÕES' };

  const techDetails = fields
    .filter(field => details[field] !== undefined && details[field] !== null && details[field] !== '')
    .map(field => `<div class="tech-item"><span>${labels[field]}:</span> ${details[field]}</div>`)
    .join('');

  if (!techDetails) return '';

  return `<tr class="tech-row"><td colspan="${isOffice ? 5 : 4}" class="tech-details">${techDetails}</td></tr>`;
}

function generateTotal(order) {
  return `<div class="total-section">TOTAL: ${formatCurrency(order.total || 0)}</div>`;
}

function generateChecklist() {
  const items = ['PRODUÇÃO', 'ENGENHARIA', 'QUALIDADE', 'LOGÍSTICA', 'APROVAÇÃO', 'LIBERAÇÃO'];
  return `
    <div class="checklist">
      <h3>RESPONSÁVEIS</h3>
      ${items.map(item => `
        <label class="check-item">
          <input type="checkbox" class="checkbox">
          <span>${item}</span>
        </label>
      `).join('')}
    </div>
  `;
}

function generateQR(order) {
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`Pedido: ${order.id || ''} - Cliente: ${order.clientName || ''}`)}`;
  return `<div class="qr-section"><img src="${qrUrl}" alt="QR Code" class="qr-code"></div>`;
}

function getStyles() {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.4; color: #000; background: #fff; padding: 20px; }
    .page-break { page-break-inside: avoid; }
    @page { size: A4; margin: 15mm; }

    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
    .logo-section { display: flex; align-items: center; }
    .logo { width: 60px; height: 60px; margin-right: 15px; }
    .company-info h1 { font-size: 16px; font-weight: bold; text-transform: uppercase; }
    .company-info p { font-size: 10px; }
    .doc-type h2 { font-size: 14px; font-weight: bold; text-align: right; }

    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin-bottom: 20px; }
    .info-item { border: 1px solid #000; padding: 8px; text-align: center; }
    .label { display: block; font-size: 8px; font-weight: bold; text-transform: uppercase; margin-bottom: 4px; }
    .value { font-size: 12px; font-weight: bold; }

    .products-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    .products-table th, .products-table td { border: 1px solid #000; padding: 6px; }
    .products-table th { background: #f0f0f0; font-weight: bold; text-transform: uppercase; font-size: 10px; }
    .center { text-align: center; }
    .right { text-align: right; }
    .tech-row { background: #f9f9f9; }
    .tech-details { padding: 8px; font-size: 10px; }
    .tech-item { display: inline-block; margin-right: 15px; margin-bottom: 5px; }
    .tech-item span { font-weight: bold; }

    .total-section { text-align: right; font-size: 14px; font-weight: bold; border: 2px solid #000; padding: 10px; background: #f0f0f0; margin-bottom: 20px; }

    .checklist { margin-bottom: 20px; }
    .checklist h3 { font-size: 12px; font-weight: bold; text-transform: uppercase; margin-bottom: 10px; border-bottom: 1px solid #000; padding-bottom: 5px; }
    .check-item { display: flex; align-items: center; margin-bottom: 8px; }
    .checkbox { margin-right: 8px; width: 12px; height: 12px; border: 1px solid #000; }

    .qr-section { text-align: right; margin-top: 20px; }
    .qr-code { width: 80px; height: 80px; }

    .no-products { text-align: center; padding: 20px; font-style: italic; }

    @media print {
      body { padding: 0; }
      .page-break { page-break-before: always; }
    }
  `;
}

function formatCurrency(v) {
  return 'R$ ' + (parseFloat(v) || 0).toFixed(2).replace('.', ',');
}

function formatDate(d) {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('pt-BR');
}

function downloadPDF(order, type) {
  if (!window.jspdf && !window.jsPDF) {
    alert('jsPDF não disponível. Instale a biblioteca jsPDF.');
    return;
  }
  const PDF = window.jspdf && window.jspdf.jsPDF ? window.jspdf.jsPDF : window.jsPDF;
  const doc = new PDF({ unit: 'mm', format: 'a4' });

  // Header
  doc.setFontSize(16);
  doc.text('HENRIQUE GERENCIAMENTO EMPRESARIAL', 20, 20);
  doc.setFontSize(12);
  doc.text(type === 'office' ? 'PEDIDO COMERCIAL' : 'ORDEM DE PRODUÇÃO', 20, 30);

  // Info
  doc.setFontSize(10);
  let y = 45;
  doc.text(`Pedido: ${order.id || '—'}`, 20, y);
  doc.text(`Data: ${formatDate(order.date)}`, 100, y);
  y += 10;
  doc.text(`Cliente: ${order.clientName || '—'}`, 20, y);
  doc.text(`Entrega: ${formatDate(order.deliveryDate)}`, 100, y);
  y += 15;

  // Products
  doc.setFontSize(11);
  doc.text('PRODUTOS', 20, y);
  y += 10;

  const products = Array.isArray(order.products) ? order.products : [];
  if (products.length) {
    doc.setFontSize(9);
    products.forEach((product, index) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }
      doc.text(`${index + 1}. ${product.name || '—'}`, 20, y);
      doc.text(`Qtde: ${product.quantity || 0}`, 150, y);
      if (type === 'office') {
        doc.text(`Preço: ${formatCurrency(product.price || 0)}`, 20, y + 5);
        doc.text(`Total: ${formatCurrency(product.total || 0)}`, 150, y + 5);
        y += 10;
      } else {
        y += 8;
      }
    });
  }

  // Total for office
  if (type === 'office') {
    y += 10;
    doc.setFontSize(12);
    doc.text(`TOTAL: ${formatCurrency(order.total || 0)}`, 150, y);
  }

  doc.save(`${type === 'office' ? 'pedido' : 'ordem'}-${order.id || 'sem-numero'}.pdf`);
}

function mkHdr(tipo){
  var n=document.getElementById('pnl').textContent,c=document.getElementById('pcl').textContent;
  return 'HENRIQUE GERENCIAMENTO EMPRESARIAL\n54.746.625/0001-26 â€” Henrique V2.777\n'+'â•'.repeat(52)+'\n'+tipo+'\n'+'â•'.repeat(52)+'\nNÂº: '+n+' | Data: 13/03/2026 | ResponsÃ¡vel: Claudete\nCliente: '+c+'\nPagamento: '+pgI.f+' '+pgI.p+(obsI.fr?'\nFrete: '+obsI.fr:'')+'\n'+'â”€'.repeat(52)+'\n\n';
}
function imprP(m){
  if(!pI.length){alert('Adicione ao menos um item ao pedido.');return;}
  var type = m==='F' ? 'factory' : 'office';
  var order = getCurrentOrderForPrint(type);
  handlePrint(order,type);
}
function imprEtq(){
  var num=parseInt(document.getElementById('pnl').textContent)||0;
  if(num>0){ gerarImpressao(num,'etq'); return; }
  // Fallback modal texto
  var cliTxt=document.getElementById('pcl').textContent;
  var cod=parseInt(cliTxt.split(' ')[0]);
  var c=DB.cli.find(function(x){return x.cod===cod;});
  var destNome=cliTxt.replace(/^\d+ â€” /,'');
  var destEnd,destEnd2;
  if(c&&c.usaMesmoEnd){
    destEnd=(c.tipoLog?c.tipoLog+' ':'')+c.log+(c.num?', '+c.num:'')+(c.comp?' â€” '+c.comp:'');
    destEnd2=c.bairro+' â€” '+c.cidade+'/'+c.estado+(c.cep?' â€” CEP: '+c.cep:'');
  }else if(c){
    destEnd=(c.log2||c.log)+(c.num2?', '+c.num2:c.num?', '+c.num:'');
    destEnd2=(c.bairro2||c.bairro)+' â€” '+(c.cidade2||c.cidade)+'/'+(c.estado2||c.estado)+(c.cep2?' â€” CEP: '+c.cep2:c.cep?' â€” CEP: '+c.cep:'');
  }else{destEnd='EndereÃ§o nÃ£o cadastrado';destEnd2='';}
  var txt='â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”\nâ”‚  â—¼ DESTINATÃRIO\nâ”‚  '+destNome+'\nâ”‚  '+destEnd+'\nâ”‚  '+destEnd2+'\nâ”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤\nâ”‚  â—» REMETENTE\nâ”‚  HENRIQUE GERENCIAMENTO EMPRESARIAL\nâ”‚  SÃ£o Paulo/SP â€” 54.746.625/0001-26\nâ”‚  Pedido NÂº '+document.getElementById('pnl').textContent+'\nâ””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜';
  shPrint('Etiqueta de Envio â€” Correios',txt);
}
function imprDecl(){
  var num=parseInt(document.getElementById('pnl').textContent)||0;
  if(num>0){ gerarImpressao(num,'decl'); return; }
  // Fallback modal texto
  var txt=mkHdr('DECLARAÃ‡ÃƒO DE CONTEÃšDO');
  pI.forEach(function(i){txt+=String(i.n).padStart(2)+'. '+i.prod.desc.substring(0,40)+'\n    Qtde: '+i.qtd+' '+i.prod.un+' | NCM: '+i.prod.ncm+'\n';});
  txt+='\nDeclaro, sob as penas da lei, que o conteÃºdo\ndescrito acima Ã© verdadeiro e exato.\n\nData: 13/03/2026\n\n_______________________________\nAssinatura / Carimbo';
  shPrint('DeclaraÃ§Ã£o de ConteÃºdo',txt);
}
function imprComanda(){
  var num=parseInt(document.getElementById('pnl').textContent)||0;
  if(num>0){ gerarImpressao(num,'com'); return; }
  // Fallback modal texto
  var txt='COMANDA â€” PEDIDO NÂº '+document.getElementById('pnl').textContent+'\nCliente: '+document.getElementById('pcl').textContent+'\nData: 13/03/2026\n'+'â”€'.repeat(44)+'\n';
  pI.forEach(function(i){txt+=String(i.n).padStart(2)+'. '+i.prod.desc.substring(0,36)+'\n    Qtde: '+i.qtd+' '+i.prod.un+'\n';});
  txt+='\n'+'â”€'.repeat(44)+'\nAssinatura: ________________________\nData entrega: ______________________';
  shPrint('Comanda',txt);
}
function shPrint(t,c){document.getElementById('mpt').textContent=t;document.getElementById('mpp').textContent=c;openM('m-print');}

// ===== RELATÃ“RIO =====
function renderRel(){
  var all=lastPeds.concat(DB.ped.map(function(p){return{num:p.num,data:p.data,hora:p.hora,resp:p.resp,cli:p.cli,itens:p.itens,total:p.tot,status:p.status};}));
  // Filtros
  var d1=document.getElementById('rd1');
  var d2=document.getElementById('rd2');
  var rs=document.getElementById('rs');
  var fStatus=rs?rs.value:'';
  if(d1&&d1.value){var p1=d1.value.split('/');var dt1=new Date(p1[2],p1[1]-1,p1[0]);all=all.filter(function(p){var pp=p.data.split('/');return new Date(pp[2],pp[1]-1,pp[0])>=dt1;});}
  if(d2&&d2.value){var p2=d2.value.split('/');var dt2=new Date(p2[2],p2[1]-1,p2[0]);all=all.filter(function(p){var pp=p.data.split('/');return new Date(pp[2],pp[1]-1,pp[0])<=dt2;});}
  if(fStatus)all=all.filter(function(p){return p.status===fStatus;});
  var rc=document.getElementById('rel-count');if(rc)rc.textContent='('+all.length+' pedido'+(all.length!==1?'s':'')+')';
  var tbody=document.getElementById('body-rel');if(!tbody)return;
  if(!all.length){tbody.innerHTML='<tr><td colspan="9" style="text-align:center;color:var(--mt);padding:18px">Nenhum pedido encontrado com os filtros aplicados.</td></tr>';return;}
  tbody.innerHTML=all.map(function(p){
    var sb=p.status==='Confirmado'?'bok':p.status==='Cancelado'?'bcanc2':'bpend';
    return'<tr>'
      +'<td style="color:var(--acc);font-weight:700;cursor:pointer" onclick="carregaPed('+p.num+');showPg(&quot;pedido&quot;)">'+p.num+'</td>'
      +'<td>'+p.data+'</td><td>'+p.hora+'</td><td>'+p.resp+'</td><td>'+p.cli+'</td>'
      +'<td style="text-align:center">'+(p.itens||'â€”')+'</td>'
      +'<td style="font-weight:600;color:var(--gn)">R$ '+((p.total||0).toFixed(2).replace('.',','))+'</td>'
      +'<td><span class="badge '+sb+'">'+p.status+'</span></td>'
      +'<td><button class="bedit" onclick="carregaPed('+p.num+');showPg(&quot;pedido&quot;)">Abrir</button></td>'
      +'</tr>';
  }).join('');
}
function limparRel(){
  var rd1=document.getElementById('rd1');if(rd1)rd1.value='';
  var rd2=document.getElementById('rd2');if(rd2)rd2.value='';
  var rs=document.getElementById('rs');if(rs)rs.value='';
  renderRel();
}
function renderPend(){
  var pends=lastPeds.concat(DB.ped).filter(function(p){return p.status==='Pendente';});
  var tbody=document.getElementById('body-pend');if(!tbody)return;
  tbody.innerHTML=pends.length?pends.map(function(p){
    return'<tr><td style="color:var(--acc);font-weight:700">'+p.num+'</td><td>'+p.data+'</td><td>'+(p.cli||'â€”')+'</td><td style="color:var(--gn);font-weight:600">R$&nbsp;'+((p.total||p.tot||0).toFixed(2).replace('.',','))+'</td><td><span class="badge bpend">Pendente</span></td><td><button class="bedit" onclick="carregaPed('+p.num+');showPg(\'pedido\')">Abrir</button></td></tr>';
  }).join(''):'<tr><td colspan="6" style="text-align:center;color:var(--mt);padding:18px">ðŸŽ‰ Sem pendÃªncias!</td></tr>';
}
function renderFin(){
  var r=document.getElementById('body-rec');if(r)r.innerHTML='<tr><td>20/03/2026</td><td>GLOBO RESIS</td><td style="color:var(--gn);font-weight:600">R$&nbsp;105,00</td><td><span class="badge bpend">Em aberto</span></td></tr><tr><td>22/03/2026</td><td>MOURA MATRI</td><td style="color:var(--gn);font-weight:600">R$&nbsp;4.590,00</td><td><span class="badge bpend">Em aberto</span></td></tr>';
  var p2=document.getElementById('body-pag');if(p2)p2.innerHTML='<tr><td>18/03/2026</td><td>Fornecedor ABC</td><td style="color:var(--rd);font-weight:600">R$&nbsp;1.200,00</td><td><span class="badge bpend">Em aberto</span></td></tr>';
  var e=document.getElementById('body-ent');if(e)e.innerHTML='<tr><td>13/03/2026</td><td>Venda #6954 â€” FAAL COMERC</td><td style="color:var(--gn);font-weight:600">R$&nbsp;550,00</td></tr><tr><td>13/03/2026</td><td>Venda #6955 â€” GLOBO RESIS</td><td style="color:var(--gn);font-weight:600">R$&nbsp;105,00</td></tr>';
  var s=document.getElementById('body-sai');if(s)s.innerHTML='<tr><td>13/03/2026</td><td>Pagamento fornecedor</td><td style="color:var(--rd);font-weight:600">R$&nbsp;800,00</td></tr>';
}
function renderCx(){
  var c=document.getElementById('body-cx');if(c)c.innerHTML='<tr><td>09:15</td><td><span class="badge bok">Entrada</span></td><td>Receb. pedido #6947 â€” MOURA MATRI</td><td style="color:var(--gn);font-weight:600">R$&nbsp;4.590,00</td></tr><tr><td>10:30</td><td><span class="badge bcanc2">SaÃ­da</span></td><td>Pagamento fornecedor</td><td style="color:var(--rd);font-weight:600">R$&nbsp;2.300,00</td></tr><tr><td>11:46</td><td><span class="badge bok">Entrada</span></td><td>Receb. pedido #6954 â€” FAAL COMERC</td><td style="color:var(--gn);font-weight:600">R$&nbsp;550,00</td></tr><tr><td>13:10</td><td><span class="badge bok">Entrada</span></td><td>Receb. pedido #6955 â€” GLOBO RESIS</td><td style="color:var(--gn);font-weight:600">R$&nbsp;105,00</td></tr>';
}
// ===== USUÃRIOS =====
var editUserLogin=null;
function isAdmin(){return usuarioAtual&&usuarioAtual.perfil==='Administrador';}
var PAGES=['dash','pedido','clientes','produtos','relatorio','pendencias','financeiro','caixa','nf','historico','usuarios','busca','impressao'];
function showPg(p){
  try{
    PAGES.forEach(function(id){var el=document.getElementById('pg-'+id);if(el)el.style.display=id===p?'':'none';});
    if(p==='pedido'&&typeof refSel==='function') refSel();
    if(p==='clientes'){
      if(typeof refLists==='function') refLists();
      var cfp=document.getElementById('cli-form-panel');
      if(cfp) cfp.style.display='none';
    }
    if(p==='produtos'&&typeof refLists==='function') refLists();
    if(p==='relatorio'&&typeof renderRel==='function') renderRel();
    if(p==='dash'){
      if(typeof renderKPIs==='function') renderKPIs();
      if(typeof renderPedSide==='function') renderPedSide();
      if(typeof renderMemos==='function') renderMemos();
      if(typeof atualizarBotaoAtraso==='function') atualizarBotaoAtraso();
    }
    if(p==='pendencias'&&typeof renderPend==='function') renderPend();
    if(p==='historico'&&typeof renderHist==='function') renderHist();
    if(p==='usuarios'){
      if(!isAdmin()){ if(typeof wip==='function') wip('Gerenciar UsuÃ¡rios â€” Acesso restrito a Administradores'); return; }
      if(typeof renderUsuarios==='function') renderUsuarios();
    }
    if(p==='busca'){
      if(typeof setBuscaTab==='function') setBuscaTab(_buscaTab||'ped');
      var bf1=document.getElementById('bf-ped-d1');
      if(bf1 && !bf1.getAttribute('data-cal-init') && typeof calInit==='function'){
        calInit('bf-ped-d1','bf-ped-d2');
        calInit('bf-ped-d2','bf-ped-d1');
      }
    }
  }catch(e){ console.warn('showPg',e); }
}
function renderUsuarios(){
  var tbody=document.getElementById('body-usuarios');if(!tbody)return;
  tbody.innerHTML=USERS.map(function(u){
    var isMe=usuarioAtual&&usuarioAtual.login===u.login;
    var statusBadge=u.ativo?'<span class="badge bok">Ativo</span>':'<span class="badge bcanc2">Inativo</span>';
    var perfilColor=u.perfil==='Administrador'?'rgba(13,110,253,.1);color:#0D6EFD':'rgba(25,135,84,.1);color:#198754';
    var perfilBadge='<span style="font-size:9px;padding:2px 8px;border-radius:10px;font-weight:600;background:'+perfilColor+'">'+u.perfil+'</span>';
    var acoes='<button class="bedit" onclick="editarUsuario(\''+u.login+'\')">âœ Editar</button>';
    if(!isMe){acoes+=' <button class="bdel" onclick="toggleUserStatus(\''+u.login+'\')">'+( u.ativo?'ðŸ”´ Inativar':'ðŸŸ¢ Ativar')+'</button>';}
    else{acoes+=' <span style="font-size:9px;background:var(--acc-light);color:var(--acc);padding:2px 8px;border-radius:8px;font-weight:600">vocÃª</span>';}
    return'<tr>'
      +'<td><strong style="color:var(--acc)">'+u.login+'</strong></td>'
      +'<td>'+u.nome+'</td>'
      +'<td>'+perfilBadge+'</td>'
      +'<td>'+statusBadge+'</td>'
      +'<td style="white-space:nowrap">'+acoes+'</td>'
      +'</tr>';
  }).join('');
  document.getElementById('user-form-panel').style.display='none';
}
function novoUsuario(){
  editUserLogin=null;
  document.getElementById('user-form-title').textContent='Novo UsuÃ¡rio';
  document.getElementById('user-save-btn').textContent='ðŸ’¾ Salvar UsuÃ¡rio';
  ['u-nome','u-login','u-pw','u-pw2'].forEach(function(id){sv(id,'');});
  sv('u-perfil','Operador');sv('u-ativo','true');
  document.getElementById('user-form-panel').style.display='block';
  document.getElementById('u-login').removeAttribute('readonly');
}
function editarUsuario(login){
  var u=USERS.find(function(x){return x.login===login;});if(!u)return;
  editUserLogin=login;
  document.getElementById('user-form-title').textContent='Editando: '+u.nome;
  document.getElementById('user-save-btn').textContent='ðŸ’¾ Atualizar UsuÃ¡rio';
  sv('u-nome',u.nome);sv('u-login',u.login);sv('u-perfil',u.perfil);
  sv('u-ativo',String(u.ativo));sv('u-pw','');sv('u-pw2','');
  document.getElementById('u-login').setAttribute('readonly','true');
  document.getElementById('user-form-panel').style.display='block';
  document.getElementById('user-form-panel').scrollIntoView({behavior:'smooth'});
}
function salvarUsuario(){
  var nome=gv('u-nome').trim(),login=gv('u-login').trim().toLowerCase();
  var pw=gv('u-pw'),pw2=gv('u-pw2');
  if(!nome){alert('Preencha o Nome.');return;}
  if(!editUserLogin&&!login){alert('Preencha o Login.');return;}
  if(!editUserLogin&&USERS.find(function(x){return x.login===login;})){alert('Este login jÃ¡ estÃ¡ em uso.');return;}
  if(pw&&pw.length<4){alert('Senha deve ter ao menos 4 caracteres.');return;}
  if(pw&&pw!==pw2){alert('ConfirmaÃ§Ã£o de senha nÃ£o confere.');return;}
  if(editUserLogin){
    var idx=USERS.findIndex(function(x){return x.login===editUserLogin;});
    if(idx>-1){USERS[idx].nome=nome;USERS[idx].perfil=gv('u-perfil');USERS[idx].ativo=gv('u-ativo')==='true';if(pw)USERS[idx].pw=pw;}
    logH('UsuÃ¡rio','UsuÃ¡rio '+nome+' atualizado');showToast('âœ… UsuÃ¡rio atualizado!','ok',3000);
  }else{
    if(!pw){alert('Preencha a senha para o novo usuÃ¡rio.');return;}
    USERS.push({nome:nome,login:login,pw:pw,perfil:gv('u-perfil'),ativo:true});
    logH('UsuÃ¡rio','Novo usuÃ¡rio criado: '+nome+' ('+login+')');showToast('âœ… UsuÃ¡rio '+nome+' criado!','ok',3000);
  }
  editUserLogin=null;renderUsuarios();

  salvarDB();
}
function toggleUserStatus(login){
  var u=USERS.find(function(x){return x.login===login;});if(!u)return;
  if(!confirm((u.ativo?'Inativar':'Ativar')+' usuÃ¡rio '+u.nome+'?'))return;
  u.ativo=!u.ativo;logH('UsuÃ¡rio','UsuÃ¡rio '+u.nome+' '+(u.ativo?'ativado':'inativado'));renderUsuarios();

  salvarDB();
}

function renderHist(){
  var tbody=document.getElementById('body-hist');if(!tbody)return;
  tbody.innerHTML=DB.hist.length?DB.hist.map(function(h){
    return'<tr><td>'+h.data+'</td><td>'+h.hora+'</td><td>'+h.user+'</td><td><strong>'+h.acao+'</strong></td><td style="color:var(--mt)">'+h.det+'</td></tr>';
  }).join(''):'<tr><td colspan="5" style="text-align:center;color:var(--mt);padding:18px">Nenhuma atividade registrada.</td></tr>';
}

// ===== DATE PICKER CALENDÃRIO =====
var CAL={instances:{},viewMode:'days',viewY:0,viewM:0,activeId:null,pairId:null};
var MONTHS_LONG=['Janeiro','Fevereiro','Marco','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
var MONTHS_SHORT=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
var DOWS=['Dom','Seg','Ter','Qua','Qui','Sex','Sab'];

function calInit(inputId,pairId){
  var inp=document.getElementById(inputId);
  if(!inp||inp.getAttribute('data-cal-init'))return;
  inp.setAttribute('data-cal-init','1');
  inp.readOnly=true;
  inp.style.cursor='pointer';
  var wrap=document.createElement('div');
  wrap.className='cal-wrap';
  inp.parentNode.insertBefore(wrap,inp);
  wrap.appendChild(inp);
  var pop=document.createElement('div');
  pop.className='cal-popup';
  pop.id='cal-pop-'+inputId;
  wrap.appendChild(pop);
  inp.addEventListener('click',function(){calOpen(inputId,pairId);});
  inp.addEventListener('focus',function(){calOpen(inputId,pairId);});
  document.addEventListener('mousedown',function(e){
    if(!wrap.contains(e.target)){
      var p2=document.getElementById('cal-pop-'+inputId);
      if(p2)p2.classList.remove('open');
    }
  },true);
}

function calOpen(id,pairId){
  CAL.activeId=id; CAL.pairId=pairId; CAL.viewMode='days';
  var now=new Date(); CAL.viewY=now.getFullYear(); CAL.viewM=now.getMonth();
  var inp=document.getElementById(id);
  if(inp&&inp.value){
    var p=inp.value.split('/');
    if(p.length===3){CAL.viewM=parseInt(p[1])-1;CAL.viewY=parseInt(p[2]);}
  }
  document.querySelectorAll('.cal-popup.open').forEach(function(p){p.classList.remove('open');});
  var pop=document.getElementById('cal-pop-'+id);
  if(pop){pop.classList.add('open');calRender(id);}
}

function calParseVal(id){
  var inp=document.getElementById(id);
  if(!inp||!inp.value)return null;
  var p=inp.value.split('/');
  if(p.length===3)return new Date(parseInt(p[2]),parseInt(p[1])-1,parseInt(p[0]));
  return null;
}

function calFmt(d,m,y){return String(d).padStart(2,'0')+'/'+String(m+1).padStart(2,'0')+'/'+y;}

function calRender(id){
  var pop=document.getElementById('cal-pop-'+id);
  if(!pop)return;
  if(CAL.viewMode==='days')calRenderDays(pop,id);
  else if(CAL.viewMode==='months')calRenderMonths(pop,id);
  else calRenderYears(pop,id);
}

function calNavBtn(label,fn){
  return '<button class="cal-nav" onclick="'+fn+'">'+label+'</button>';
}

function calRenderDays(pop,id){
  var y=CAL.viewY,m=CAL.viewM;
  var first=new Date(y,m,1).getDay();
  var days=new Date(y,m+1,0).getDate();
  var today=new Date();
  var dt1=calParseVal(id);
  var dt2=calParseVal(CAL.pairId);
  // Garantir ordem
  if(dt1&&dt2&&dt1>dt2){var tmp=dt1;dt1=dt2;dt2=tmp;}
  var html='<div class="cal-header">';
  html+=calNavBtn('&#8249;','calPrev('+JSON.stringify(id)+')');
  html+='<span class="cal-title"><span onclick="CAL.viewMode=\'months\';calRender('+JSON.stringify(id)+')" style="cursor:pointer">'+MONTHS_LONG[m]+'</span> ';
  html+='<span onclick="CAL.viewMode=\'years\';calRender('+JSON.stringify(id)+')" style="cursor:pointer;color:var(--acc)">'+y+'</span></span>';
  html+=calNavBtn('&#8250;','calNext('+JSON.stringify(id)+')');
  html+='</div><div class="cal-grid">';
  DOWS.forEach(function(d){html+='<div class="cal-dow">'+d+'</div>';});
  for(var i=0;i<first;i++)html+='<div class="cal-day empty"></div>';
  for(var d=1;d<=days;d++){
    var dt=new Date(y,m,d);
    var cls='cal-day';
    if(dt.toDateString()===today.toDateString())cls+=' today';
    if(dt1&&dt.getTime()===dt1.getTime())cls+=' sel';
    else if(dt2&&dt.getTime()===dt2.getTime())cls+=' range-end';
    else if(dt1&&dt2&&dt>dt1&&dt<dt2)cls+=' range';
    html+='<div class="'+cls+'" onclick="calPickDay('+JSON.stringify(id)+','+d+')">'+d+'</div>';
  }
  html+='</div><div class="cal-footer">';
  html+='<span class="cal-today-btn" onclick="calPickToday('+JSON.stringify(id)+')">Hoje</span>';
  html+='<span class="cal-clear-btn" onclick="calClear('+JSON.stringify(id)+')">Limpar</span>';
  html+='</div>';
  pop.innerHTML=html;
}

function calRenderMonths(pop,id){
  var html='<div class="cal-header">';
  html+=calNavBtn('&#8249;','CAL.viewY--;calRender('+JSON.stringify(id)+')');
  html+='<span class="cal-title" onclick="CAL.viewMode=\'years\';calRender('+JSON.stringify(id)+')" style="cursor:pointer"><span style="color:var(--acc)">'+CAL.viewY+'</span></span>';
  html+=calNavBtn('&#8250;','CAL.viewY++;calRender('+JSON.stringify(id)+')');
  html+='</div><div class="cal-months">';
  MONTHS_SHORT.forEach(function(mn,idx){
    var sel=CAL.viewM===idx?' sel':'';
    html+='<div class="cal-month-item'+sel+'" onclick="calPickMonth('+JSON.stringify(id)+','+idx+')">'+mn+'</div>';
  });
  html+='</div>';
  pop.innerHTML=html;
}

function calRenderYears(pop,id){
  var base=Math.floor(CAL.viewY/16)*16;
  var html='<div class="cal-header">';
  html+=calNavBtn('&#8249;','CAL.viewY-=16;calRender('+JSON.stringify(id)+')');
  html+='<span class="cal-title">'+base+' &ndash; '+(base+15)+'</span>';
  html+=calNavBtn('&#8250;','CAL.viewY+=16;calRender('+JSON.stringify(id)+')');
  html+='</div><div class="cal-years">';
  for(var yy=base;yy<base+16;yy++){
    var sel=CAL.viewY===yy?' sel':'';
    html+='<div class="cal-year-item'+sel+'" onclick="calPickYear('+JSON.stringify(id)+','+yy+')">'+yy+'</div>';
  }
  html+='</div>';
  pop.innerHTML=html;
}

function calPrev(id){CAL.viewM--;if(CAL.viewM<0){CAL.viewM=11;CAL.viewY--;}calRender(id);}
function calNext(id){CAL.viewM++;if(CAL.viewM>11){CAL.viewM=0;CAL.viewY++;}calRender(id);}
function calPickMonth(id,m){CAL.viewM=m;CAL.viewMode='days';calRender(id);}
function calPickYear(id,y){CAL.viewY=y;CAL.viewMode='months';calRender(id);}

function calPickDay(id,d){
  var val=calFmt(d,CAL.viewM,CAL.viewY);
  var inp=document.getElementById(id);
  if(inp)inp.value=val;
  var pop=document.getElementById('cal-pop-'+id);
  if(CAL.pairId&&id!==CAL.pairId){
    if(pop)pop.classList.remove('open');
    calOpen(CAL.pairId,id);
  }else{
    if(pop)pop.classList.remove('open');
  }
  if(typeof renderRel==='function')renderRel();
}

function calPickToday(id){
  var now=new Date();
  CAL.viewM=now.getMonth();CAL.viewY=now.getFullYear();
  calPickDay(id,now.getDate());
}

function calClear(id){
  var inp=document.getElementById(id);
  if(inp)inp.value='';
  var pop=document.getElementById('cal-pop-'+id);
  if(pop)pop.classList.remove('open');
  if(typeof renderRel==='function')renderRel();
}

function editProd(cod){
  var p=DB.prod.find(function(x){return x.cod===cod;});
  if(!p){alert('Produto nao encontrado.');return;}
  showPg('produtos');
  sv('p-cod-edit',p.cod);sv('p-cod-cli',p.codCli||'');
  sv('p-desc',p.desc);sv('p-ncm',p.ncm);sv('p-cfop',p.cfop||'');
  sv('p-un',p.un||'PC');sv('p-estq',p.estq||'0');
  sv('p-marca',p.marca||'');sv('p-prazo',p.prazo||'R$ 0,00');
  sv('p-vista',p.vista||'R$ 0,00');sv('p-custo',p.custo||'R$ 0,00');
  if(p.grupo){var gr=document.getElementById('p-grupo');if(gr)gr.value=p.grupo;}
  document.getElementById('prod-form-title').textContent='Editando produto '+p.cod;
  document.querySelector('#pg-produtos .panel').scrollIntoView({behavior:'smooth'});
}


function novoProduto(){
  sv('p-cod-edit',String(DB.np).padStart(2,'0'));
  ['p-desc','p-ncm','p-cfop','p-cest','p-ean','p-codf','p-descf','p-obs','p-marca','p-cod-cli'].forEach(function(id){sv(id,'');});
  sv('p-un','PC');sv('p-estq','0,000');sv('p-min','0');sv('p-desc2','0,00');
  sv('p-prazo','R$ 0,00');sv('p-vista','R$ 0,00');sv('p-custo','R$ 0,00');
  document.getElementById('prod-form-title').textContent='Novo Produto';
  document.getElementById('prod-cod-display').textContent='Codigo automatico';
  var descEl=document.getElementById('p-desc');if(descEl)descEl.focus();
}


// ===== NCM AUTOCOMPLETE =====
var NCM_DB={
  '80654245':{grupo:'Cartuchos',marca:'Henrique'},
  '84433210':{grupo:'Impressoras',marca:''},
  '85168090':{grupo:'Resistencias',marca:''},
  '72202090':{grupo:'Acos Inox',marca:''},
  '85044090':{grupo:'Transformadores',marca:''}
};
function ncmAutoFill(val){
  var ncm=val.replace(/\D/g,'');
  var data=NCM_DB[ncm];
  if(!data)return;
  var grupoEl=document.getElementById('p-grupo');
  if(grupoEl&&data.grupo){
    var found=false;
    for(var i=0;i<grupoEl.options.length;i++){if(grupoEl.options[i].value===data.grupo){found=true;break;}}
    if(!found){var opt=document.createElement('option');opt.value=data.grupo;opt.text=data.grupo;grupoEl.add(opt);}
    grupoEl.value=data.grupo;
  }
  if(data.marca){var marcaEl=document.getElementById('p-marca');if(marcaEl&&!marcaEl.value)marcaEl.value=data.marca;}
}
function ncmTabHandler(e){
  if(e.key==='Tab'||e.keyCode===9){
    var val=e.target.value.replace(/\D/g,'');
    ncmAutoFill(val);
    e.preventDefault();
    var cfop=document.getElementById('p-cfop');
    if(cfop)cfop.focus();
  }
}
function insertDiameter(){
  var el=document.getElementById('p-desc');
  if(!el)return;
  var pos=el.selectionStart!==undefined?el.selectionStart:el.value.length;
  el.value=el.value.substring(0,pos)+'O'+el.value.substring(pos);
  el.setSelectionRange(pos+1,pos+1);
  el.focus();
}


// ===== AUTOCOMPLETE PRODUTO NO PEDIDO =====
var _prodDDFocusIdx = -1;





// Fechar dropdown ao clicar fora
document.addEventListener('click',function(e){
  var dd=document.getElementById('prod-dropdown');
  var search=document.getElementById('ped-search');
  if(dd&&search&&!search.contains(e.target)&&!dd.contains(e.target)){
    dd.style.display='none';
  }
});

// ===== PESQUISA GERAL =====
var _searchTab='ped';




// ===== FRETE CONDICIONAL =====


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PESQUISA GERAL
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
var _stab = 'ped';

function setSearchTab(tab){
  _stab = tab;
  var tabs = ['ped','cli','prod'];
  tabs.forEach(function(t){
    var btn = document.getElementById('stab-'+t);
    var frm = document.getElementById('sf-'+t);
    if(btn){ btn.classList.toggle('on', t===tab); }
    if(frm){ frm.style.display = t===tab ? '' : 'none'; }
  });
  var sr = document.getElementById('search-results');
  if(sr) sr.innerHTML = '<div style="text-align:center;color:var(--mt);padding:20px;font-size:12px">Digite os criterios e clique em Pesquisar.</div>';
  var sc = document.getElementById('search-count');
  if(sc) sc.textContent = '';
}

function execSearch(){
  var sr = document.getElementById('search-results');
  var sc = document.getElementById('search-count');
  var res = [], html = '';

  if(_stab === 'ped'){
    var fNum  = (document.getElementById('sf-ped-num')    ||{}).value||'';
    var fCli  = (document.getElementById('sf-ped-cli')    ||{}).value||'';
    var fData = (document.getElementById('sf-ped-data')   ||{}).value||'';
    var fSt   = (document.getElementById('sf-ped-status') ||{}).value||'';
    var fResp = (document.getElementById('sf-ped-resp')   ||{}).value||'';
    var all   = lastPeds.concat(DB.ped);
    res = all.filter(function(p){
      return (!fNum  || String(p.num).includes(fNum))
          && (!fCli  || (p.cli||'').toLowerCase().includes(fCli.toLowerCase()))
          && (!fData || p.data === fData)
          && (!fSt   || p.status === fSt)
          && (!fResp || (p.resp||'').toLowerCase().includes(fResp.toLowerCase()));
    });
    html = '<table class="tbl"><thead><tr><th>No.</th><th>Data</th><th>Cliente</th><th>Resp.</th><th>Total</th><th>Status</th><th>Acao</th></tr></thead><tbody>';
    if(!res.length) html += '<tr><td colspan="7" style="text-align:center;color:var(--mt);padding:14px">Nenhum pedido encontrado.</td></tr>';
    else res.forEach(function(p){
      var sb = p.status==='Confirmado'?'bok':p.status==='Cancelado'?'bcanc2':'bpend';
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700">'+p.num+'</td>'
        + '<td>'+p.data+'</td><td>'+p.cli+'</td><td>'+p.resp+'</td>'
        + '<td style="color:var(--gn);font-weight:600">R$ '+((p.total||p.tot||0).toFixed(2).replace('.',','))+'</td>'
        + '<td><span class="badge '+sb+'">'+p.status+'</span></td>'
        + '<td><button class="bedit" data-num="'+p.num+'" onclick="abrirPedidoDaBusca(this)">Abrir</button></td>'
        + '</tr>';
    });
    html += '</tbody></table>';

  } else if(_stab === 'cli'){
    var fCod    = (document.getElementById('sf-cli-cod')    ||{}).value||'';
    var fNome   = (document.getElementById('sf-cli-nome')   ||{}).value||'';
    var fCnpj   = (document.getElementById('sf-cli-cnpj')   ||{}).value||'';
    var fCidade = (document.getElementById('sf-cli-cidade') ||{}).value||'';
    res = DB.cli.filter(function(x){
      return (!fCod    || String(x.cod).includes(fCod))
          && (!fNome   || (x.nome+' '+(x.razao||'')).toLowerCase().includes(fNome.toLowerCase()))
          && (!fCnpj   || (x.cnpj||'').replace(/\D/g,'').includes(fCnpj.replace(/\D/g,'')))
          && (!fCidade || (x.cidade||'').toLowerCase().includes(fCidade.toLowerCase()));
    });
    html = '<table class="tbl"><thead><tr><th>Cod.</th><th>Nome</th><th>CNPJ</th><th>Cidade/UF</th><th>Regime</th><th>Acao</th></tr></thead><tbody>';
    if(!res.length) html += '<tr><td colspan="6" style="text-align:center;color:var(--mt);padding:14px">Nenhum cliente encontrado.</td></tr>';
    else res.forEach(function(x){
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700">'+x.cod+'</td>'
        + '<td>'+x.nome+'</td><td>'+x.cnpj+'</td>'
        + '<td>'+x.cidade+'/'+x.estado+'</td>'
        + '<td><span style="font-size:9px;background:var(--gnbg);color:var(--gn);padding:1px 6px;border-radius:8px;font-weight:600">'+(x.regime||'â€”')+'</span></td>'
        + '<td style="white-space:nowrap">'
        + '<button class="bedit" onclick="selCliFromSearch('+x.cod+')">Selecionar</button> '
        + '<button class="bedit" onclick="editarClienteByCod('+x.cod+');closeM(\x27m-search\x27)">Editar</button>'
        + '</td></tr>';
    });
    html += '</tbody></table>';

  } else {
    var fPC  = (document.getElementById('sf-prod-cod')    ||{}).value||'';
    var fPCC = (document.getElementById('sf-prod-codcli') ||{}).value||'';
    var fPD  = (document.getElementById('sf-prod-desc')   ||{}).value||'';
    var fPN  = (document.getElementById('sf-prod-ncm')    ||{}).value||'';
    var fPG  = (document.getElementById('sf-prod-grupo')  ||{}).value||'';
    res = DB.prod.filter(function(p){
      return (!fPC  || String(p.cod).toLowerCase().includes(fPC.toLowerCase()))
          && (!fPCC || (p.codCli||'').toLowerCase().includes(fPCC.toLowerCase()))
          && (!fPD  || p.desc.toLowerCase().includes(fPD.toLowerCase()))
          && (!fPN  || (p.ncm||'').includes(fPN))
          && (!fPG  || (p.grupo||'').toLowerCase().includes(fPG.toLowerCase()));
    });
    html = '<table class="tbl"><thead><tr><th>Cod.</th><th>Cod.Cli</th><th>Descricao</th><th>NCM</th><th>Grupo</th><th>V. Vista</th><th>Acao</th></tr></thead><tbody>';
    if(!res.length) html += '<tr><td colspan="7" style="text-align:center;color:var(--mt);padding:14px">Nenhum produto encontrado.</td></tr>';
    else res.forEach(function(p){
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700">'+p.cod+'</td>'
        + '<td>'+(p.codCli||'â€”')+'</td>'
        + '<td title="'+p.desc+'">'+p.desc.substring(0,32)+(p.desc.length>32?'...':'')+'</td>'
        + '<td>'+p.ncm+'</td><td>'+(p.grupo||'â€”')+'</td><td>'+p.vista+'</td>'
        + '<td><button class="bedit" data-cod="'+p.cod+'" onclick="editProdBusca(this)">Editar</button></td>'
        + '</tr>';
    });
    html += '</tbody></table>';
  }
  if(sr) sr.innerHTML = html;
  if(sc) sc.textContent = res.length + ' resultado' + (res.length!==1?'s':'') + ' encontrado' + (res.length!==1?'s':'');
}

function clearSearch(){
  ['sf-ped-num','sf-ped-cli','sf-ped-data','sf-ped-resp',
   'sf-cli-cod','sf-cli-nome','sf-cli-cnpj','sf-cli-cidade',
   'sf-prod-cod','sf-prod-codcli','sf-prod-desc','sf-prod-ncm','sf-prod-grupo'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  var ss=document.getElementById('sf-ped-status'); if(ss) ss.value='';
  var sr=document.getElementById('search-results');
  if(sr) sr.innerHTML='<div style="text-align:center;color:var(--mt);padding:20px;font-size:12px">Digite os criterios e clique em Pesquisar.</div>';
  var sc=document.getElementById('search-count'); if(sc) sc.textContent='';
}

function selCliFromSearch(cod){
  var x = DB.cli.find(function(c){ return c.cod===cod; });
  if(!x) return;
  var pcl = document.getElementById('pcl');
  if(pcl) pcl.textContent = x.cod + ' â€” ' + x.nome;
  closeM('m-search');
  showPg('pedido');
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// AUTOCOMPLETE DE PRODUTO NO PEDIDO
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
var _ddHi = -1;

function prodSearch(q){
  var dd = document.getElementById('prod-dropdown');
  if(!dd) return;
  q = (q||'').trim().toLowerCase();
  if(q.length < 1){ dd.style.display='none'; return; }
  var rs = DB.prod.filter(function(p){
    return p.cod.toLowerCase().includes(q)
        || p.desc.toLowerCase().includes(q)
        || (p.codCli && p.codCli.toLowerCase().includes(q));
  }).slice(0, 25);
  if(!rs.length){
    dd.style.display='block';
    dd.innerHTML='<div class="pdd-empty">Nenhum produto para "'+q+'"</div>';
    _ddHi=-1; return;
  }
  dd.style.display='block';
  dd.innerHTML = rs.map(function(p,i){
    return '<div class="prod-dd-row" data-i="'+i+'" data-cod="'+p.cod+'" onclick="selectProdDD('+JSON.stringify(p.cod)+')">'
      + '<span class="pdd-cod">'+p.cod+'</span>'
      + '<span class="pdd-desc">'+p.desc.substring(0,48)+(p.desc.length>48?'...':'')
          +(p.codCli ? ' <span style="font-size:9px;color:var(--mt)">[cli:'+p.codCli+']</span>' : '')+'</span>'
      + '<span class="pdd-extra">'+( p.ncm||'' )+'</span>'
      + '<span class="pdd-val">'+( p.vista||'' )+'</span>'
      + '</div>';
  }).join('');
  _ddHi = -1;
}

function prodSearchKey(e){
  var dd = document.getElementById('prod-dropdown');
  if(!dd || dd.style.display==='none') return;
  var rows = dd.querySelectorAll('.prod-dd-row');
  if(e.key==='ArrowDown'){
    e.preventDefault();
    _ddHi = Math.min(_ddHi+1, rows.length-1);
  } else if(e.key==='ArrowUp'){
    e.preventDefault();
    _ddHi = Math.max(_ddHi-1, 0);
  } else if(e.key==='Enter' && _ddHi >= 0){
    e.preventDefault();
    rows[_ddHi].click(); return;
  } else if(e.key==='Escape'){
    dd.style.display='none'; return;
  } else { return; }
  rows.forEach(function(r,i){ r.classList.toggle('hi', i===_ddHi); });
  if(rows[_ddHi]) rows[_ddHi].scrollIntoView({block:'nearest'});
}

function selectProdDD(cod){
  var p = DB.prod.find(function(x){ return x.cod===cod; });
  if(!p) return;
  var inp = document.getElementById('ped-search');
  var hid = document.getElementById('ped-prod');
  var dd  = document.getElementById('prod-dropdown');
  var prv = document.getElementById('prod-selected-preview');
  var pnm = document.getElementById('prod-selected-name');
  if(inp) inp.value = p.cod + ' â€” ' + p.desc.substring(0,50);
  if(hid) hid.value = p.cod;
  if(dd)  dd.style.display = 'none';
  if(prv) prv.style.display = 'block';
  if(pnm) pnm.textContent  = p.cod + ' â€” ' + p.desc + (p.codCli?' [Cli: '+p.codCli+']':'');
  // Auto-preenche valor unitÃ¡rio
  var vu = document.getElementById('ped-vu');
  if(vu && p.vista){
    var n = parseFloat(p.vista.replace(/[R$\s.]/g,'').replace(',','.'));
    if(!isNaN(n)) vu.value = p.vista;
  }
  var qtd = document.getElementById('ped-qtd');
  if(qtd){ qtd.focus(); qtd.select(); }
}

function limparProdSel(){
  ['ped-search','ped-prod','ped-vu'].forEach(function(id){ sv(id,''); });
  var prv = document.getElementById('prod-selected-preview');
  var dd  = document.getElementById('prod-dropdown');
  if(prv) prv.style.display = 'none';
  if(dd)  dd.style.display  = 'none';
  var s = document.getElementById('ped-search'); if(s) s.focus();
}

// Fechar dropdown ao clicar fora
document.addEventListener('click', function(e){
  var dd = document.getElementById('prod-dropdown');
  var s  = document.getElementById('ped-search');
  if(dd && s && !s.parentNode.contains(e.target)) dd.style.display='none';
});

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// FRETE CONDICIONAL
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function toggleTranspField(val){
  var lbl = document.getElementById('c-transp-lbl');
  var inp = document.getElementById('c-transp-pad');
  var show = (val === 'Transportadora');
  if(lbl) lbl.style.display = show ? '' : 'none';
  if(inp) inp.style.display = show ? '' : 'none';
}


function abrirPedidoDaBusca(btn){
  var num=parseInt(btn.getAttribute('data-num'));
  carregaPed(num);
  closeM('m-search');
  showPg('pedido');
}


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PÃGINA DE BUSCA GERAL
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
var _buscaTab = 'ped';

function setBuscaTab(tab){
  _buscaTab = tab;
  var tabs = ['ped','cli','prod','all'];
  tabs.forEach(function(t){
    var btn = document.getElementById('btab-'+t);
    if(btn) btn.classList.toggle('on', t===tab);
  });
  // Mostrar/ocultar painÃ©is de filtro
  var hasPed  = (tab==='ped'||tab==='all');
  var hasCli  = (tab==='cli'||tab==='all');
  var hasProd = (tab==='prod'||tab==='all');
  var fp = document.getElementById('bfiltro-ped');
  var fc = document.getElementById('bfiltro-cli');
  var fr = document.getElementById('bfiltro-prod');
  if(fp) fp.style.display = hasPed  ? '' : 'none';
  if(fc) fc.style.display = hasCli  ? '' : 'none';
  if(fr) fr.style.display = hasProd ? '' : 'none';
  execBusca();
}

function buscaRapida(q){
  q = (q||'').trim().toLowerCase();
  if(!q){ limparBusca(); return; }
  // Busca em tudo simultaneamente
  var resPed=[], resCli=[], resProd=[];

  var allPeds = lastPeds.concat(DB.ped);
  resPed = allPeds.filter(function(p){
    return String(p.num).includes(q)
        || (p.cli||'').toLowerCase().includes(q)
        || (p.resp||'').toLowerCase().includes(q)
        || (p.data||'').includes(q);
  });

  resCli = DB.cli.filter(function(x){
    return String(x.cod).includes(q)
        || (x.nome||'').toLowerCase().includes(q)
        || (x.razao||'').toLowerCase().includes(q)
        || (x.cnpj||'').replace(/\D/g,'').includes(q.replace(/\D/g,''));
  });

  resProd = DB.prod.filter(function(p){
    return String(p.cod).toLowerCase().includes(q)
        || p.desc.toLowerCase().includes(q)
        || (p.codCli||'').toLowerCase().includes(q)
        || (p.ncm||'').includes(q);
  });

  renderBuscaResults(resPed, resCli, resProd, 'all');
}

function execBusca(){
  var q = (gv('busca-rapida')||'').trim().toLowerCase();
  var resPed=[], resCli=[], resProd=[];

  if(_buscaTab==='ped'||_buscaTab==='all'){
    var fNum  = gv('bf-ped-num')||'';
    var fCli  = gv('bf-ped-cli')||'';
    var fD1   = gv('bf-ped-d1')||'';
    var fD2   = gv('bf-ped-d2')||'';
    var fSt   = gv('bf-ped-status')||'';
    var fResp = gv('bf-ped-resp')||'';
    var allP  = lastPeds.concat(DB.ped);
    resPed = allP.filter(function(p){
      if(q && !String(p.num).includes(q) && !(p.cli||'').toLowerCase().includes(q)) return false;
      if(fNum  && !String(p.num).includes(fNum)) return false;
      if(fCli  && !(p.cli||'').toLowerCase().includes(fCli.toLowerCase())) return false;
      if(fD1){var pp=fD1.split('/');var dt1=new Date(pp[2],pp[1]-1,pp[0]);var pp2=p.data.split('/');var dtp=new Date(pp2[2],pp2[1]-1,pp2[0]);if(dtp<dt1)return false;}
      if(fD2){var pp=fD2.split('/');var dt2=new Date(pp[2],pp[1]-1,pp[0]);var pp2=p.data.split('/');var dtp=new Date(pp2[2],pp2[1]-1,pp2[0]);if(dtp>dt2)return false;}
      if(fSt   && p.status!==fSt) return false;
      if(fResp && !(p.resp||'').toLowerCase().includes(fResp.toLowerCase())) return false;
      return true;
    });
  }

  if(_buscaTab==='cli'||_buscaTab==='all'){
    var fCod    = gv('bf-cli-cod')||'';
    var fNome   = gv('bf-cli-nome')||'';
    var fCnpj   = gv('bf-cli-cnpj')||'';
    var fCidade = gv('bf-cli-cidade')||'';
    var fReg    = gv('bf-cli-regime')||'';
    resCli = DB.cli.filter(function(x){
      if(q && !(x.nome||'').toLowerCase().includes(q) && !String(x.cod).includes(q)) return false;
      if(fCod    && !String(x.cod).includes(fCod)) return false;
      if(fNome   && !(x.nome+' '+(x.razao||'')).toLowerCase().includes(fNome.toLowerCase())) return false;
      if(fCnpj   && !(x.cnpj||'').replace(/\D/g,'').includes(fCnpj.replace(/\D/g,''))) return false;
      if(fCidade && !(x.cidade||'').toLowerCase().includes(fCidade.toLowerCase())) return false;
      if(fReg    && x.regime!==fReg) return false;
      return true;
    });
  }

  if(_buscaTab==='prod'||_buscaTab==='all'){
    var fPC    = gv('bf-prod-cod')||'';
    var fPCC   = gv('bf-prod-codcli')||'';
    var fPD    = gv('bf-prod-desc')||'';
    var fPN    = gv('bf-prod-ncm')||'';
    var fPG    = gv('bf-prod-grupo')||'';
    var fPM    = gv('bf-prod-marca')||'';
    resProd = DB.prod.filter(function(p){
      if(q && !p.desc.toLowerCase().includes(q) && !String(p.cod).toLowerCase().includes(q)) return false;
      if(fPC  && !String(p.cod).toLowerCase().includes(fPC.toLowerCase())) return false;
      if(fPCC && !(p.codCli||'').toLowerCase().includes(fPCC.toLowerCase())) return false;
      if(fPD  && !p.desc.toLowerCase().includes(fPD.toLowerCase())) return false;
      if(fPN  && !(p.ncm||'').includes(fPN)) return false;
      if(fPG  && !(p.grupo||'').toLowerCase().includes(fPG.toLowerCase())) return false;
      if(fPM  && !(p.marca||'').toLowerCase().includes(fPM.toLowerCase())) return false;
      return true;
    });
  }

  renderBuscaResults(resPed, resCli, resProd, _buscaTab);
}

function renderBuscaResults(resPed, resCli, resProd, tab){
  var total = resPed.length + resCli.length + resProd.length;
  var cnt = document.getElementById('busca-count');
  if(cnt) cnt.textContent = '(' + total + ' resultado' + (total!==1?'s':'') + ')';

  var html = '';

  if((tab==='ped'||tab==='all') && resPed.length){
    html += '<div style="padding:8px 14px;background:var(--sf2);border-bottom:1px solid var(--bd);font-size:10px;font-weight:700;color:var(--mt);text-transform:uppercase;letter-spacing:.5px">Pedidos ('+resPed.length+')</div>';
    html += '<table class="tbl"><thead><tr><th>NÂº</th><th>Data</th><th>Cliente</th><th>Resp.</th><th>Total</th><th>Status</th><th>AÃ§Ã£o</th></tr></thead><tbody>';
    resPed.forEach(function(p){
      var sb = p.status==='Confirmado'?'bok':p.status==='Cancelado'?'bcanc2':'bpend';
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700;cursor:pointer" onclick="carregaPed('+p.num+');showPg(\\x27pedido\\x27)">'+p.num+'</td>'
        + '<td>'+p.data+'</td><td>'+p.cli+'</td><td>'+p.resp+'</td>'
        + '<td style="color:var(--gn);font-weight:600">R$ '+((p.total||p.tot||0).toFixed(2).replace('.',','))+'</td>'
        + '<td><span class="badge '+sb+'">'+p.status+'</span></td>'
        + '<td style="white-space:nowrap">'
        + '<button class="bedit" data-num="'+p.num+'" onclick="abrirPedBusca(this)">Abrir</button> '
        + '<button class="bedit" data-num="'+p.num+'" onclick="imprimirPedBusca(this)">Imprimir</button>'
        + '</td></tr>';
    });
    html += '</tbody></table>';
  }

  if((tab==='cli'||tab==='all') && resCli.length){
    html += '<div style="padding:8px 14px;background:var(--sf2);border-bottom:1px solid var(--bd);font-size:10px;font-weight:700;color:var(--mt);text-transform:uppercase;letter-spacing:.5px">Clientes ('+resCli.length+')</div>';
    html += '<table class="tbl"><thead><tr><th>CÃ³d.</th><th>Nome</th><th>CNPJ</th><th>Cidade/UF</th><th>Regime</th><th>Limite</th><th>AÃ§Ã£o</th></tr></thead><tbody>';
    resCli.forEach(function(x){
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700">'+x.cod+'</td>'
        + '<td>'+x.nome+'</td><td>'+x.cnpj+'</td>'
        + '<td>'+x.cidade+'/'+x.estado+'</td>'
        + '<td><span style="font-size:9px;background:var(--gnbg);color:var(--gn);padding:1px 6px;border-radius:8px;font-weight:600">'+(x.regime||'â€”')+'</span></td>'
        + '<td>'+x.limite+'</td>'
        + '<td style="white-space:nowrap">'
        + '<td style="white-space:nowrap"><button class="bedit" data-cod="'+x.cod+'" onclick="editCliDaBusca(this)">Editar</button> <button class="bedit" data-cod="'+x.cod+'" onclick="selCliPedBusca(this)">Selec. Pedido</button></td>'
        + '<button class="bedit" onclick="selCliDaBusca('+x.cod+')">Selec. no Pedido</button>'
        + '</td></tr>';
    });
    html += '</tbody></table>';
  }

  if((tab==='prod'||tab==='all') && resProd.length){
    html += '<div style="padding:8px 14px;background:var(--sf2);border-bottom:1px solid var(--bd);font-size:10px;font-weight:700;color:var(--mt);text-transform:uppercase;letter-spacing:.5px">Produtos ('+resProd.length+')</div>';
    html += '<table class="tbl"><thead><tr><th>CÃ³d.</th><th>CÃ³d.Cli</th><th>DescriÃ§Ã£o</th><th>NCM</th><th>Grupo</th><th>V.Vista</th><th>Estoque</th><th>AÃ§Ã£o</th></tr></thead><tbody>';
    resProd.forEach(function(p){
      html += '<tr>'
        + '<td style="color:var(--acc);font-weight:700">'+p.cod+'</td>'
        + '<td>'+(p.codCli||'â€”')+'</td>'
        + '<td title="'+p.desc+'">'+p.desc.substring(0,36)+(p.desc.length>36?'...':'')+'</td>'
        + '<td>'+p.ncm+'</td><td>'+(p.grupo||'â€”')+'</td>'
        + '<td style="color:var(--gn);font-weight:600">'+p.vista+'</td>'
        + '<td>'+p.estq+'</td>'
        + '<td><button class="bedit" data-cod="'+p.cod+'" onclick="editProdBusca(this)">Editar</button></td>'
        + '</tr>';
    });
    html += '</tbody></table>';
  }

  if(!html){
    html = '<div style="text-align:center;color:var(--mt);padding:30px;font-size:12px">'
      + '<svg viewBox="0 0 24 24" style="width:36px;height:36px;stroke:var(--bd);fill:none;stroke-width:1.5;margin:0 auto 8px;display:block"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>'
      + (total===0 ? 'Nenhum resultado encontrado.' : 'Selecione uma aba para ver os resultados.')
      + '</div>';
  }

  var el = document.getElementById('busca-results');
  if(el) el.innerHTML = html;
}

function limparBusca(){
  sv('busca-rapida','');
  ['bf-ped-num','bf-ped-cli','bf-ped-d1','bf-ped-d2','bf-ped-resp',
   'bf-cli-cod','bf-cli-nome','bf-cli-cnpj','bf-cli-cidade',
   'bf-prod-cod','bf-prod-codcli','bf-prod-desc','bf-prod-ncm','bf-prod-grupo','bf-prod-marca'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  ['bf-ped-status','bf-cli-regime'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  var el=document.getElementById('busca-results');
  if(el) el.innerHTML='<div style="text-align:center;color:var(--mt);padding:30px;font-size:12px">Digite na barra de busca ou use os filtros acima.</div>';
  var cnt=document.getElementById('busca-count');
  if(cnt) cnt.textContent='';
}

function selCliDaBusca(cod){
  var x = DB.cli.find(function(c){ return c.cod===cod; });
  if(!x) return;
  var pcl = document.getElementById('pcl');
  if(pcl) pcl.textContent = x.cod + ' â€” ' + x.nome;
  showPg('pedido');
  alert('Cliente '+x.nome+' selecionado no pedido!');
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// IMPRESSÃƒO DE PEDIDO â€” PÃGINA COMPLETA
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
var _impTipo = 'ped';
var _impPedNum = null;

function setImpTipo(tipo){
  _impTipo = tipo;
  var tipos = ['ped','fab','etq','decl','com'];
  tipos.forEach(function(t){
    var btn = document.getElementById('itp-'+t);
    if(btn) btn.classList.toggle('on', t===tipo);
  });
  renderImpressao(_impPedNum, tipo);
}

function gerarImpressao(num, tipo){
  _impPedNum = num;
  _impTipo   = tipo || 'ped';
  // Atualizar tÃ­tulo
  var t = document.getElementById('imp-num-title');
  if(t) t.textContent = num;
  // Resetar tabs
  var tipos = ['ped','fab','etq','decl','com'];
  tipos.forEach(function(t2){
    var btn = document.getElementById('itp-'+t2);
    if(btn) btn.classList.toggle('on', t2===_impTipo);
  });
  renderImpressao(num, _impTipo);
  showPg('impressao');
}

function renderImpressao(num, tipo){
  var area = document.getElementById('imp-area');
  if(!area) return;

  // Buscar dados do pedido
  var all = lastPeds.concat(DB.ped);
  var ped = all.find(function(p){ return p.num===num; });
  var cliNome = ped ? (ped.cliFull||ped.cli||'â€”') : 'â€”';
  var cliCod  = cliNome.split(' ')[0];
  var cliObj  = DB.cli.find(function(x){ return String(x.cod)===String(cliCod); });
  var resp    = ped ? (ped.resp||'Claudete') : 'Claudete';
  var data    = ped ? (ped.data||'â€”') : 'â€”';
  var hora    = ped ? (ped.hora||'â€”') : 'â€”';
  var total   = ped ? (ped.total||ped.tot||0) : 0;
  var itens   = pI; // itens atuais do pedido em tela

  // EndereÃ§o cliente
  var endCli  = '';
  if(cliObj){
    endCli = (cliObj.tipoLog?cliObj.tipoLog+' ':'') + (cliObj.log||'')
           + (cliObj.num?', '+cliObj.num:'')
           + (cliObj.comp?' â€” '+cliObj.comp:'')
           + '\n' + (cliObj.bairro||'') + ' â€” ' + (cliObj.cidade||'') + '/' + (cliObj.estado||'')
           + (cliObj.cep?' â€” CEP: '+cliObj.cep:'');
  }

  var HTML = '';

  if(tipo==='ped'||tipo==='fab'){
    var comVal = (tipo==='ped');
    HTML = '<div style="max-width:700px;margin:0 auto;font-family:Arial,sans-serif;font-size:12px;color:#000">'

    // CabeÃ§alho
    + '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:10px">'
    +   '<div>'
    +     '<div style="font-size:16px;font-weight:700;letter-spacing:-0.5px">HENRIQUE GERENCIAMENTO EMPRESARIAL</div>'
    +     '<div style="font-size:10px;color:#555">CNPJ: 54.746.625/0001-26 &nbsp;|&nbsp; SÃ£o Paulo â€” SP</div>'
    +   '</div>'
    +   '<div style="text-align:right">'
    +     '<div style="font-size:20px;font-weight:700;color:#0D6EFD">Pedido NÂº ' + num + '</div>'
    +     '<div style="font-size:10px;color:#555">' + (tipo==='fab'?'VIA FÃBRICA â€” SEM VALORES':'VIA FORNECEDOR â€” COM VALORES') + '</div>'
    +   '</div>'
    + '</div>'

    // Dados do pedido
    + '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:10px;background:#f5f5f5;padding:8px;border-radius:6px">'
    +   '<div><span style="font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.3px">Criado em</span><br><strong style="font-size:11px">'+(ped&&ped.criadoEm?ped.criadoEm:data+' '+hora)+'</strong><br><span style="font-size:8px;color:#aaa">Data e hora exatos</span></div>'
    +   '<div><span style="font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.3px">Entrega prevista</span><br><strong style="font-size:13px;color:#059669">'+(ped&&ped.dataEntrega?ped.dataEntrega:'â€”')+'</strong></div>'
    +   '<div><span style="font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.3px">ResponsÃ¡vel</span><br><strong>'+resp+'</strong></div>'
    +   '<div><span style="font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.3px">Pagamento</span><br><strong>'+(pgI?pgI.f+' '+pgI.p:'Ã€ Vista')+'</strong></div>'
    + '</div>'

    // Cliente
    + '<div style="border:1px solid #ddd;border-radius:6px;padding:8px;margin-bottom:10px">'
    +   '<div style="font-size:9px;color:#888;text-transform:uppercase;letter-spacing:.3px;margin-bottom:4px">Cliente</div>'
    +   '<div style="font-size:13px;font-weight:700">'+cliNome+'</div>'
    +   (cliObj ? '<div style="font-size:10px;color:#555;margin-top:2px">CNPJ: '+cliObj.cnpj+' &nbsp;|&nbsp; Tel: '+cliObj.tel1+'</div>' : '')
    +   (endCli ? '<div style="font-size:10px;color:#555;margin-top:2px">'+endCli.replace(/\n/g,' | ')+'</div>' : '')
    + '</div>'

    // Tabela de itens
    + '<table style="width:100%;border-collapse:collapse;margin-bottom:10px">'
    + '<thead><tr style="background:#0D6EFD;color:#fff">'
    +   '<th style="padding:6px 8px;text-align:left;font-size:10px">NÂº</th>'
    +   '<th style="padding:6px 8px;text-align:left;font-size:10px">CÃ³d.</th>'
    +   '<th style="padding:6px 8px;text-align:left;font-size:10px">DescriÃ§Ã£o</th>'
    +   '<th style="padding:6px 8px;text-align:center;font-size:10px">NCM</th>'
    +   '<th style="padding:6px 8px;text-align:center;font-size:10px">Qtde</th>'
    +   '<th style="padding:6px 8px;text-align:center;font-size:10px">Un.</th>'
    +   (comVal ? '<th style="padding:6px 8px;text-align:right;font-size:10px">V. Unit.</th>' : '')
    +   (comVal ? '<th style="padding:6px 8px;text-align:right;font-size:10px">V. Total</th>' : '')
    + '</tr></thead><tbody>';

    if(!itens.length){
      HTML += '<tr><td colspan="'+(comVal?8:6)+'" style="padding:12px;text-align:center;color:#888">Nenhum item no pedido atual.</td></tr>';
    } else {
      itens.forEach(function(item, i){
        var bg = i%2===0 ? '#fff' : '#f9f9f9';
        HTML += '<tr style="background:'+bg+'">'
          + '<td style="padding:5px 8px;font-size:10px;text-align:center;color:#0D6EFD;font-weight:700">'+(i+1)+'</td>'
          + '<td style="padding:5px 8px;font-size:10px;font-weight:600">'+item.prod.cod+'</td>'
          + '<td style="padding:5px 8px;font-size:10px">'+item.prod.desc+'</td>'
          + '<td style="padding:5px 8px;font-size:10px;text-align:center">'+item.prod.ncm+'</td>'
          + '<td style="padding:5px 8px;font-size:10px;text-align:center;font-weight:700">'+item.qtd+'</td>'
          + '<td style="padding:5px 8px;font-size:10px;text-align:center">'+item.prod.un+'</td>'
          + (comVal ? '<td style="padding:5px 8px;font-size:10px;text-align:right">R$ '+item.vu.toFixed(2).replace('.',',')+'</td>' : '')
          + (comVal ? '<td style="padding:5px 8px;font-size:10px;text-align:right;font-weight:700">R$ '+item.tot.toFixed(2).replace('.',',')+'</td>' : '')
          + '</tr>';
      });
    }

    HTML += '</tbody></table>';

    if(comVal && itens.length){
      var tot = itens.reduce(function(s,i){ return s+i.tot; }, 0);
      HTML += '<div style="text-align:right;padding:8px;border-top:2px solid #0D6EFD">'
        + '<span style="font-size:14px;font-weight:700">TOTAL DO PEDIDO: <span style="color:#0D6EFD">R$ '+tot.toFixed(2).replace('.',',')+'</span></span>'
        + '</div>';
    }

    // RodapÃ©
    HTML += '<div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:30px;border-top:1px solid #ddd;padding-top:12px">'
      + '<div><div style="font-size:9px;color:#888;margin-bottom:20px">Assinatura do cliente</div><div style="border-top:1px solid #000;padding-top:4px;font-size:9px;color:#888">Data: ___/___/______</div></div>'
      + '<div><div style="font-size:9px;color:#888;margin-bottom:20px">Assinatura do responsÃ¡vel</div><div style="border-top:1px solid #000;padding-top:4px;font-size:9px;color:#888">Henrique Gerenciamento Empresarial</div></div>'
      + '</div>'
      + '<div style="margin-top:8px;text-align:center;font-size:9px;color:#aaa">Gerado por Henrique V2.777 SGE &nbsp;|&nbsp; Impresso em: '+timestampCompleto()+'</div>'
      + '</div>';

  } else if(tipo==='etq'){
    var end1='', end2='';
    if(cliObj){
      if(cliObj.endOpt==='nao'&&cliObj.log2){
        end1=(cliObj.tipoLog2?cliObj.tipoLog2+' ':'')+cliObj.log2+(cliObj.num2?', '+cliObj.num2:'');
        end2=(cliObj.bairro2||'')+' â€” '+(cliObj.cidade2||'')+'/'+( cliObj.estado2||'')+(cliObj.cep2?' â€” CEP: '+cliObj.cep2:'');
      } else {
        end1=(cliObj.tipoLog?cliObj.tipoLog+' ':'')+cliObj.log+(cliObj.num?', '+cliObj.num:'');
        end2=(cliObj.bairro||'')+' â€” '+(cliObj.cidade||'')+'/'+(cliObj.estado||'')+(cliObj.cep?' â€” CEP: '+cliObj.cep:'');
      }
    }
    HTML = '<div style="max-width:400px;margin:0 auto;border:2px solid #000;padding:16px;font-family:Arial,sans-serif">'
      + '<div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#888;margin-bottom:6px;border-bottom:1px dashed #ccc;padding-bottom:4px">DESTINATÃRIO</div>'
      + '<div style="font-size:14px;font-weight:700;margin-bottom:4px">'+cliNome+'</div>'
      + '<div style="font-size:11px">'+( end1||'EndereÃ§o nÃ£o cadastrado' )+'</div>'
      + '<div style="font-size:11px">'+( end2||'' )+'</div>'
      + '<div style="margin:10px 0;border-top:1px solid #000;border-bottom:1px solid #000;padding:6px 0;text-align:center;font-size:10px;font-weight:700">PEDIDO NÂº '+num+'</div>'
      + '<div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#888;margin-bottom:6px">REMETENTE</div>'
      + '<div style="font-size:12px;font-weight:700">HENRIQUE GERENCIAMENTO EMPRESARIAL</div>'
      + '<div style="font-size:10px">SÃ£o Paulo â€” SP &nbsp;|&nbsp; CNPJ: 54.746.625/0001-26</div>'
      + '</div>';

  } else if(tipo==='decl'){
    HTML = '<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;font-size:11px">'
      + '<div style="text-align:center;font-size:14px;font-weight:700;margin-bottom:12px;border-bottom:2px solid #000;padding-bottom:8px">DECLARAÃ‡ÃƒO DE CONTEÃšDO</div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">'
      +   '<div><strong>Remetente:</strong> HENRIQUE GERENCIAMENTO EMPRESARIAL<br>CNPJ: 54.746.625/0001-26 â€” SÃ£o Paulo/SP</div>'
      +   '<div><strong>DestinatÃ¡rio:</strong> '+cliNome+'<br>'+(endCli?endCli.replace(/\n/g,'<br>'):'EndereÃ§o nÃ£o cadastrado')+'</div>'
      + '</div>'
      + '<div style="margin-bottom:8px"><strong>Pedido NÂº:</strong> '+num+' &nbsp;|&nbsp; <strong>Data:</strong> '+data+'</div>'
      + '<table style="width:100%;border-collapse:collapse;margin-bottom:12px">'
      + '<thead><tr style="background:#f0f0f0"><th style="border:1px solid #ccc;padding:5px;text-align:left">Item</th><th style="border:1px solid #ccc;padding:5px">DescriÃ§Ã£o</th><th style="border:1px solid #ccc;padding:5px">Qtde</th><th style="border:1px solid #ccc;padding:5px">Un.</th></tr></thead><tbody>';
    if(itens.length){
      itens.forEach(function(item,i){
        HTML += '<tr><td style="border:1px solid #ccc;padding:5px;text-align:center">'+(i+1)+'</td>'
          + '<td style="border:1px solid #ccc;padding:5px">'+item.prod.desc+'</td>'
          + '<td style="border:1px solid #ccc;padding:5px;text-align:center">'+item.qtd+'</td>'
          + '<td style="border:1px solid #ccc;padding:5px;text-align:center">'+item.prod.un+'</td>'
          + '</tr>';
      });
    } else {
      HTML += '<tr><td colspan="4" style="border:1px solid #ccc;padding:8px;text-align:center;color:#888">Nenhum item</td></tr>';
    }
    HTML += '</tbody></table>'
      + '<div style="margin-top:16px">Declaro que as informaÃ§Ãµes acima sÃ£o verdadeiras.</div>'
      + '<div style="margin-top:24px;display:grid;grid-template-columns:1fr 1fr;gap:20px">'
      +   '<div><div style="border-top:1px solid #000;margin-top:20px;padding-top:4px;font-size:10px">Assinatura / Carimbo</div></div>'
      +   '<div><div style="border-top:1px solid #000;margin-top:20px;padding-top:4px;font-size:10px">Data: ___/___/______</div></div>'
      + '</div></div>';

  } else if(tipo==='com'){
    HTML = '<div style="max-width:400px;margin:0 auto;font-family:Arial,sans-serif;font-size:11px">'
      + '<div style="text-align:center;font-size:15px;font-weight:700;margin-bottom:8px">COMANDA</div>'
      + '<div style="margin-bottom:6px"><strong>Pedido NÂº '+num+'</strong> &nbsp;|&nbsp; '+data+' '+hora+'</div>'
      + '<div style="margin-bottom:8px">Cliente: <strong>'+cliNome+'</strong></div>'
      + '<div style="border-top:1px dashed #000;border-bottom:1px dashed #000;padding:6px 0;margin-bottom:8px">';
    if(itens.length){
      itens.forEach(function(item,i){
        HTML += '<div style="display:flex;justify-content:space-between;margin-bottom:3px">'
          + '<span>'+(i+1)+'. '+item.prod.desc.substring(0,40)+'</span>'
          + '<span style="font-weight:700">'+item.qtd+' '+item.prod.un+'</span>'
          + '</div>';
      });
    } else {
      HTML += '<div style="text-align:center;color:#888">Nenhum item</div>';
    }
    HTML += '</div>'
      + '<div style="margin-top:14px">Assinatura: ____________________________</div>'
      + '<div style="margin-top:6px;font-size:9px;color:#888;text-align:center">Henrique V2.777 SGE</div>'
      + '</div>';
  }

  area.innerHTML = HTML;
}


function abrirPedBusca(btn){
  var num=parseInt(btn.getAttribute('data-num'));
  carregaPed(num); showPg('pedido');
}
function imprimirPedBusca(btn){
  var num=parseInt(btn.getAttribute('data-num'));
  gerarImpressao(num,'ped');
}
function editCliDaBusca(btn){
  var cod=parseInt(btn.getAttribute('data-cod'));
  editarClienteByCod(cod); showPg('clientes');
}
function selCliPedBusca(btn){
  var cod=parseInt(btn.getAttribute('data-cod'));
  selCliDaBusca(cod);
}
function editProdBusca(btn){
  var cod=btn.getAttribute('data-cod');
  editProd(cod); showPg('produtos');
}


function editarClienteByCod(cod){
  // Alias para compatibilidade â€” chama editarClientePorId
  editarClientePorId(cod);
}


function editItem(btn){
  var i=parseInt(btn.getAttribute('data-i'));
  var item=pI[i];if(!item)return;
  var nq=prompt('Quantidade (atual: '+item.qtd+'):',item.qtd);
  if(nq===null)return;
  var nv=prompt('Valor unitÃ¡rio (atual: '+item.vu.toFixed(2).replace('.',',')+'):',item.vu.toFixed(2).replace('.',','));
  if(nv===null)return;
  item.qtd=Math.max(1,parseInt(nq)||item.qtd);
  item.vu=parseFloat(nv.replace(',','.'))||item.vu;
  item.tot=item.qtd*item.vu;
  renderI();
}
function rmItem(btn){
  var i=parseInt(btn.getAttribute('data-i'));
  if(!confirm('Remover este item?'))return;
  pI.splice(i,1);
  pI.forEach(function(x,n){x.n=n+1;});
  renderI();
}


function pickMemoColor(el){
  var col=el.getAttribute('data-col');
  var idx=parseInt(el.getAttribute('data-idx'));
  memos[idx].cor=col;
  // Atualizar visual das cores
  var parent=el.parentNode;
  if(parent) parent.querySelectorAll('div[data-col]').forEach(function(d){
    d.style.borderColor=d.getAttribute('data-col')===col?'rgba(0,0,0,.5)':'transparent';
  });
}

// ===== PAGAMENTO =====
function togglePaymentFields(){
  var forma = gv('pf');
  var ppLabel = document.getElementById('pp-label');
  var ppSelect = document.getElementById('pp');
  var ddlLabel = document.getElementById('ddl-label');
  var ddlContainer = document.getElementById('ddl-container');

  if(forma === 'À Vista' || forma === 'Boleto'){
    // Mostrar DDL, esconder parcelas
    if(ppLabel) ppLabel.style.display = 'none';
    if(ppSelect) ppSelect.style.display = 'none';
    if(ddlLabel) ddlLabel.style.display = 'block';
    if(ddlContainer) ddlContainer.style.display = 'block';
  } else {
    // Mostrar parcelas, esconder DDL
    if(ppLabel) ppLabel.style.display = 'block';
    if(ppSelect) ppSelect.style.display = 'block';
    if(ddlLabel) ddlLabel.style.display = 'none';
    if(ddlContainer) ddlContainer.style.display = 'none';
  }
}

function setDDL(value){
  var ddlInput = document.getElementById('ddl');
  if(ddlInput) ddlInput.value = value;
}

// ===== ENTREGA =====
function setEntregaDias(dias){
  var hoje = new Date();
  var dataEntrega = new Date(hoje);

  // Adicionar dias úteis (segunda a sexta)
  var diasAdicionados = 0;
  while(diasAdicionados < dias){
    dataEntrega.setDate(dataEntrega.getDate() + 1);
    var diaSemana = dataEntrega.getDay();
    // 0 = domingo, 6 = sábado
    if(diaSemana !== 0 && diaSemana !== 6){
      diasAdicionados++;
    }
  }

  // Formatar data
  var dia = String(dataEntrega.getDate()).padStart(2, '0');
  var mes = String(dataEntrega.getMonth() + 1).padStart(2, '0');
  var ano = dataEntrega.getFullYear();
  var dataFormatada = dia + '/' + mes + '/' + ano;

  // Atualizar campo
  var campoEntrega = document.getElementById('m-entrega-data');
  if(campoEntrega) campoEntrega.value = dataFormatada;

  // Atualizar variável global
  _pedEntrega = dataFormatada;
}

// ===== EDITAR CLIENTE =====
function filtrarClientesEdit(){
  var termo = gv('edit-cli-search').toLowerCase();
  var resultados = document.getElementById('edit-cli-results');

  if(!resultados) return;

  var clientesFiltrados;
  if(!termo){
    clientesFiltrados = DB.cli.slice(0, 20);
  } else {
    clientesFiltrados = DB.cli.filter(function(c){
      return String(c.cod).toLowerCase().includes(termo) ||
             c.nome.toLowerCase().includes(termo);
    });
  }

  if(!clientesFiltrados.length){
    resultados.innerHTML = '<div style="padding:12px;text-align:center;color:var(--mt)">' +
      (termo ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.') +
      '</div>';
    return;
  }

  var html = '';
  clientesFiltrados.slice(0, 10).forEach(function(c){
    html += '<div style="padding:8px 12px;border-bottom:1px solid var(--bd);cursor:pointer" onclick="selecionarClienteEdit('+c.cod+')">' +
            '<div style="font-weight:600;color:var(--tx)">'+c.cod+' — '+c.nome+'</div>' +
            '<div style="font-size:10px;color:var(--mt)">'+(c.cnpj||'')+'</div>' +
            '</div>';
  });

  resultados.innerHTML = html;
}

function selecionarClienteEdit(cod){
  var cliente = DB.cli.find(function(c){return c.cod === cod;});
  if(!cliente) return;

  // Atualizar campo no modal de observações
  var obsCli = document.getElementById('obs-cli');
  if(obsCli) obsCli.value = cliente.cod;

  // Atualizar cliente do pedido
  var pcl = document.getElementById('pcl');
  if(pcl) pcl.textContent = cliente.cod + ' — ' + cliente.nome;

  // Fechar modal
  closeM('m-edit-cli');

  logH('Cliente','Alterado para: '+cliente.cod+' — '+cliente.nome);
}

// ===== INICIALIZAÇÃO =====
function initObsModal(){
  // Preencher número do cliente atual
  var pcl = document.getElementById('pcl');
  var obsCli = document.getElementById('obs-cli');

  if(pcl && obsCli){
    var textoCliente = pcl.textContent;
    if(textoCliente !== '—'){
      var codCliente = textoCliente.split(' ')[0];
      obsCli.value = codCliente;
    }
  }

  // Definir data de entrega padrão (7 dias úteis) a partir da criação do pedido
  if(!_pedEntrega){
    setEntregaDias(7);
  }
  var campoEntrega = document.getElementById('m-entrega-data');
  if(campoEntrega){
    campoEntrega.value = _pedEntrega || calcDataEntregaPadrao();
    calInit('m-entrega-data', null);
  }
}




