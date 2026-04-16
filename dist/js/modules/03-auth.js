
// ===== AUTH =====
// ===== RELÓGIO LOGIN =====
var _clockInterval=null;
function tickClock(){
  var el=document.getElementById('lclock');
  if(!el)return;
  var now=new Date();
  var dd=String(now.getDate()).padStart(2,'0');
  var mm=String(now.getMonth()+1).padStart(2,'0');
  var yyyy=now.getFullYear();
  var hh=String(now.getHours()).padStart(2,'0');
  var mi=String(now.getMinutes()).padStart(2,'0');
  var ss=String(now.getSeconds()).padStart(2,'0');
  var dias=['Dom','Seg','Ter','Qua','Qui','Sex','Sab'];
  el.textContent=dias[now.getDay()]+' '+dd+'/'+mm+'/'+yyyy+'  '+hh+':'+mi+':'+ss;
}
function doLogin(){
  var le=document.getElementById('le');
  try{
    var lu=document.getElementById('lu');
    var lp=document.getElementById('lp');
    if(!lu||!lp){ if(le) le.textContent='Erro interno do formulário.'; return; }
    var u=lu.value.trim().toLowerCase();
    var p=lp.value.trim();
    if(!u||!p){
      if(le) le.textContent='Preencha usuário e senha.';
      return;
    }
    var lista=Array.isArray(USERS)?USERS:[];
    if(!lista.length){
      if(le) le.textContent='Nenhum usuário configurado no sistema.';
      return;
    }
    var usr=lista.find(function(x){return x&&x.login&&x.login.toLowerCase()===u&&x.pw===p&&x.ativo;});
    if(usr){
      usuarioAtual=usr;
      try{localStorage.setItem('henrique_auth_user',JSON.stringify(usr));localStorage.setItem('henrique_auth_time',new Date().getTime());}catch(e){}
      try{localStorage.setItem('henrique_auth_user',JSON.stringify(usr));localStorage.setItem('henrique_auth_time',new Date().getTime());}catch(e){}
      var ls=document.getElementById('ls');
      if(ls) ls.style.display='none';
      var a=document.getElementById('app');
      if(a){ a.style.display='flex'; a.style.flexDirection='column'; }
      var av=document.getElementById('tav');
      if(av&&usr.nome) av.textContent=String(usr.nome).substring(0,2).toUpperCase();
      var tnm=document.getElementById('tnm');
      if(tnm) tnm.textContent=usr.nome||'';
      if(typeof logH==='function') logH('Login',(usr.nome||'')+' ('+(usr.perfil||'')+') entrou no sistema');
      var temDados=false;
      if(typeof carregarDados==='function') temDados=carregarDados();
      if(!temDados){
        if(typeof logH==='function') logH('Sistema','Primeira inicialização — dados demo carregados');
        if(typeof salvarDados==='function') salvarDados();
      }
      if(typeof renderMemos==='function') renderMemos();
      if(typeof renderPedSide==='function') renderPedSide();
      if(typeof renderFin==='function') renderFin();
      if(typeof renderCx==='function') renderCx();
      if(typeof renderHist==='function') renderHist();
      if(typeof renderKPIs==='function') renderKPIs();
      if(typeof atualizarBotaoAtraso==='function') atualizarBotaoAtraso();
      if(typeof atualizarDataTopo==='function') atualizarDataTopo();
      if(le) le.textContent='';
    }else{
      var inativo=lista.find(function(x){return x&&x.login&&x.login.toLowerCase()===u&&!x.ativo;});
      if(le) le.textContent=inativo?'Usuário inativo. Contate o administrador.':'Usuário ou senha incorretos.';
      var lpEl=document.getElementById('lp');
      if(lpEl) lpEl.value='';
    }
  }catch(err){
    try{ console.warn('doLogin',err); }catch(_){ }
    if(le) le.textContent='Erro ao entrar. Tente novamente.';
  }
}
function doLogout(){
  try{
    if(usuarioAtual&&typeof logH==='function') logH('Logout',usuarioAtual.nome+' saiu do sistema');
    try{localStorage.removeItem('henrique_auth_user');localStorage.removeItem('henrique_auth_time');}catch(e){}
    var app=document.getElementById('app');
    var ls=document.getElementById('ls');
    if(app) app.style.display='none';
    if(ls) ls.style.display='flex';
    var lu=document.getElementById('lu');
    var lp=document.getElementById('lp');
    var le=document.getElementById('le');
    if(lu) lu.value='';
    if(lp) lp.value='';
    if(le) le.textContent='';
  }catch(e){ console.warn('doLogout',e); }
}
function checkAuthPersistence(){
  try{
    var authUser=localStorage.getItem('henrique_auth_user');
    var authTime=localStorage.getItem('henrique_auth_time');
    if(authUser&&authTime){
      var lastTime=parseInt(authTime);
      var nowTime=new Date().getTime();
      var diffHours=(nowTime-lastTime)/(1000*60*60);
      if(diffHours<1){
        var usr=JSON.parse(authUser);
        usuarioAtual=usr;
        var ls=document.getElementById('ls');
        var a=document.getElementById('app');
        if(ls) ls.style.display='none';
        if(a){ a.style.display='flex'; a.style.flexDirection='column'; }
        var av=document.getElementById('tav');
        if(av&&usr.nome) av.textContent=String(usr.nome).substring(0,2).toUpperCase();
        var tnm=document.getElementById('tnm');
        if(tnm) tnm.textContent=usr.nome||'';
        if(typeof carregarDados==='function') carregarDados();
        if(typeof renderMemos==='function') renderMemos();
        if(typeof renderPedSide==='function') renderPedSide();
        if(typeof renderFin==='function') renderFin();
        if(typeof renderCx==='function') renderCx();
        if(typeof renderHist==='function') renderHist();
        if(typeof renderKPIs==='function') renderKPIs();
        if(typeof atualizarBotaoAtraso==='function') atualizarBotaoAtraso();
        if(typeof atualizarDataTopo==='function') atualizarDataTopo();
      }else{doLogout();}
    }
  }catch(e){ console.warn('checkAuthPersistence',e); }
}
(function trackActivity(){
  try{
    var events=['click','keydown','mousemove','scroll'];
    events.forEach(function(evt){
      document.addEventListener(evt,function(){try{localStorage.setItem('henrique_auth_time',new Date().getTime());}catch(e){}},true);
    });
  }catch(e){ console.warn('trackActivity',e); }
})();
(function bindLoginKeys(){
  try{
    var lp=document.getElementById('lp');
    var lu=document.getElementById('lu');
    if(lp) lp.addEventListener('keydown',function(e){ if(e.key==='Enter'&&typeof doLogin==='function') doLogin(); });
    if(lu) lu.addEventListener('keydown',function(e){ if(e.key==='Enter'){ var p=document.getElementById('lp'); if(p) p.focus(); } });
    if(lu) lu.addEventListener('input',function(){ if(this.value){ var r=document.getElementById('lu-row'); if(r) r.classList.add('focused'); } });
    if(lp) lp.addEventListener('input',function(){ if(this.value){ var r=document.getElementById('lp-row'); if(r) r.classList.add('focused'); } });
  }catch(e){ console.warn('bindLoginKeys',e); }
})();
function togglePw(){
  var inp=document.getElementById('lp');
  var btn=document.getElementById('eye-btn');
  var open=document.getElementById('eye-open');
  var closed=document.getElementById('eye-closed');
  var visible=inp.type==='text';
  if(visible){
    // Ocultar senha
    inp.type='password';
    btn.classList.remove('on');
    open.style.display='block';
    closed.style.display='none';
  }else{
    // Mostrar senha
    inp.type='text';
    btn.classList.add('on');
    open.style.display='none';
    closed.style.display='block';
  }
  inp.focus();
}
