// ═══════════════════════════════════════════════════════════════════
// CONFIGURAÇÃO
// ═══════════════════════════════════════════════════════════════════
var STORAGE_KEY='henrique_sge_v1';
var LS_OK=false;
(function(){
  try{
    var k='__henrique_ls_test__';
    localStorage.setItem(k,'1');
    localStorage.removeItem(k);
    LS_OK=true;
  }catch(e){ LS_OK=false; }
})();

// ═══════════════════════════════════════════════════════════════════
// TRATAMENTO GLOBAL DE ERROS (não interrompe o app)
// ═══════════════════════════════════════════════════════════════════
window.onerror=function(msg,src,line,col,err){
  try{ console.warn('[Henrique]',msg,src+':'+line,err||''); }catch(_){ }
  return true;
};
window.addEventListener('unhandledrejection',function(ev){
  try{ console.warn('[Henrique] Promise rejeitada:',ev.reason); }catch(_){ }
});

