/* ========================================================= */
/* DOMINUS ERP - RECADOS / OCORRÊNCIAS                      */
/* ========================================================= */

(function(){
'use strict';

let salvandoRecadoOcorrencia = false;
// A aba selecionada permanece ativa durante as atualizações do mural.
let abaRecados = "ativas";
let avisosRecados = [];
let consultaRecadosEmCurso = false;
let geracaoRecados = 0;

// A central consulta o banco sem substituir dados locais de outras telas.
function podeVerRecados(){
    return !!usuario() && typeof window.usuarioPodeAcessarPagina==='function'
        && window.usuarioPodeAcessarPagina('recados-ocorrencias');
}
window.podeVerNotificacoesRecados = podeVerRecados;
// Destinatários individuais usam o ID permanente, não o nome do login.
function criador(x){
    const u=usuario();
    return u?.id != null && x?.criadoPorId != null && String(u.id)===String(x.criadoPorId);
}
function destinatario(x){
    const u=usuario(), v=String(x?.visibilidade||'Todos');
    return u?.id != null && v.startsWith('Login:') && v.slice(6)===String(u.id);
}
function visivelParaUsuarioAtual(x){
    const v=String(x?.visibilidade||'Todos');
    if(v==='Todos') return true;
    if(v==='Administradores') return admin();
    return criador(x) || destinatario(x);
}
function loginsCadastrados(banco){
    return (Array.isArray(banco?.usuariosSistema)?banco.usuariosSistema:[])
        .filter(u=>u?.id!=null && u.usuario)
        .map(u=>({valor:'Login:'+String(u.id),nome:String(u.usuario)}))
        .sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
}
function nomeVisibilidade(x){
    const v=x?.visibilidade||'Todos';
    if(v==='Administradores')return 'Somente administradores';
    if(v==='Todos')return v;
    return loginsCadastrados(window.db).find(u=>u.valor===v)?.nome || x.destinatarioLogin || 'Login não cadastrado';
}
function pertenceAoLogin(x){
    const u=usuario();
    return u?.id != null && x.criadoPorId != null
        && String(u.id)===String(x.criadoPorId)
        && visivelParaUsuarioAtual(x);
}
window.listarNotificacoesRecados = function(){
    if(!podeVerRecados()) return [];

    const ativos = avisosRecados
        .filter(x=>visivelParaUsuarioAtual(x) && x.status!=='Concluído')
        .map(x=>({tipo:'recado-ativo',id:x.id,item:x}));

    const concluidos = avisosRecados
        .filter(x=>pertenceAoLogin(x) && x.status==='Concluído'
            && x.avisoConclusaoId && !x.avisoConclusaoLidoEm)
        .map(x=>({tipo:'recado-concluido',id:x.id,item:x}));

    return [...ativos, ...concluidos];
};
async function consultarBancoRecados(){
    const r=await fetch(`${window.API_URL}/db`,{cache:'no-store'});
    if(!r.ok) throw new Error('Não foi possível consultar o banco central.');
    const banco=await r.json();
    if(!banco || typeof banco!=='object' || Array.isArray(banco)) throw new Error('Banco inválido.');
    return banco;
}
async function sincronizarAvisosRecados(){
    if(consultaRecadosEmCurso || salvandoRecadoOcorrencia) return;
    if(!podeVerRecados()){avisosRecados=[];return;}
    const login=String(usuario()?.id), geracao=geracaoRecados;
    consultaRecadosEmCurso=true;
    try{
        const banco=await consultarBancoRecados();
        if(geracao!==geracaoRecados || salvandoRecadoOcorrencia || String(usuario()?.id)!==login || !podeVerRecados()) return;
        avisosRecados=Array.isArray(banco.recadosOcorrencias)?banco.recadosOcorrencias:[];
        window.atualizarCentralNotificacoesAgenda?.(false);
    }catch(e){console.error('Avisos de recados:',e);}
    finally{consultaRecadosEmCurso=false;}
}
// Usa a versão atual do banco e confirma o POST antes de atualizar a interface.
async function gravarRecadoCentral(mutacao){
    const banco=await consultarBancoRecados();
    if(!Array.isArray(banco.recadosOcorrencias)) banco.recadosOcorrencias=[];
    mutacao(banco.recadosOcorrencias,banco);
    const r=await fetch(`${window.API_URL}/db`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(banco)});
    if(!r.ok || (await r.json()).ok!==true) throw new Error('O servidor não confirmou a gravação.');
    garantir();
    window.db.recadosOcorrencias=banco.recadosOcorrencias;
    geracaoRecados++;
    avisosRecados=banco.recadosOcorrencias;
    window.atualizarCentralNotificacoesAgenda?.(false);
}


function garantir(){
    window.db = window.db || {};
    if(!Array.isArray(window.db.recadosOcorrencias)) window.db.recadosOcorrencias=[];
}
function usuario(){
    return typeof window.usuarioAtualSistema==='function' ? window.usuarioAtualSistema() : null;
}
function admin(){
    return typeof window.usuarioEhAdministrador==='function' ? window.usuarioEhAdministrador() : false;
}
function esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');}
function fmt(v){if(!v)return '-'; const d=new Date(v); return isNaN(d)?esc(v):d.toLocaleString('pt-BR');}
function podeGerenciar(x){
    const u=usuario();
    return !!u && visivelParaUsuarioAtual(x) && (admin() || criador(x));
}
function podeConcluir(x){
    return podeGerenciar(x) || (visivelParaUsuarioAtual(x) && destinatario(x));
}
function visiveis(){
    garantir();
    return window.db.recadosOcorrencias
        .filter(x => abaRecados === 'concluidas' ? x.status === 'Concluído' : x.status !== 'Concluído')
        .filter(visivelParaUsuarioAtual)
        .sort((a,b)=>String(b.criadoEm).localeCompare(String(a.criadoEm)));
}
// Alterna apenas a listagem; as permissões e os registros permanecem os mesmos.
window.alternarAbaRecados = function(aba){
    if(!['ativas','concluidas'].includes(aba) || salvandoRecadoOcorrencia) return;
    abaRecados = aba;
    return navigate('recados-ocorrencias',false);
};
function estiloBotao(cor='#111827'){
    return `border:0;background:${cor};color:#fff;padding:9px 13px;border-radius:10px;font-size:10px;font-weight:850;cursor:pointer;box-shadow:0 5px 12px rgba(15,23,42,.12);`;
}

window.renderRecadosOcorrencias=function(){
    const lista=visiveis();
    return `
    <style>
    .ro-top{display:flex;justify-content:space-between;gap:15px;align-items:center;flex-wrap:wrap;margin-bottom:18px}
    .ro-tabs{display:flex;gap:8px;margin:0 0 20px;padding-bottom:12px;border-bottom:1px solid #e2e8f0}
    .ro-tab{border:0;border-radius:8px;padding:10px 18px;font-size:12px;font-weight:700;cursor:pointer;background:#e2e8f0;color:#334155}
    .ro-tab.active{background:var(--primary,#dc2626);color:#fff}
    .ro-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:18px;align-items:start}
    .ro-note{position:relative;min-height:205px;padding:20px 18px 16px;border-radius:5px 5px 15px 5px;box-shadow:0 10px 24px rgba(15,23,42,.14);transform:rotate(-.25deg);overflow:hidden}
    .ro-note:nth-child(even){transform:rotate(.25deg)}
    .ro-recado{background:#dcfce7;border-top:7px solid #16a34a}.ro-ocorrencia{background:#fee2e2;border-top:7px solid #dc2626}
    .ro-pin{position:absolute;top:8px;right:12px;font-size:18px}.ro-tipo{font-size:10px;font-weight:950;text-transform:uppercase;letter-spacing:.08em}
    .ro-ac{margin-top:12px;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.48);font-size:10px;color:#475569}.ro-ac strong{color:#111827}
    .ro-texto{font-size:14px;line-height:1.55;color:#1f2937;white-space:pre-wrap;margin:14px 0 18px}.ro-meta{font-size:9px;color:#64748b;border-top:1px solid rgba(100,116,139,.18);padding-top:10px}
    .ro-actions{margin-top:12px;display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap}
    .ro-btn-main{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:0;border-radius:10px;padding:11px 16px;background:var(--primary,#dc2626);color:#fff;font-size:11px;font-weight:850;cursor:pointer;box-shadow:0 6px 16px rgba(220,38,38,.22);transition:.18s}.ro-btn-main:hover{transform:translateY(-1px);filter:brightness(1.04)}
    </style>
    <div class="content-card">
      <div class="ro-top">
        <div><h2 style="margin:0">🗒️ Recados / Ocorrências</h2><div style="color:#64748b;font-size:11px;margin-top:5px">Mural interno da empresa</div></div>
        ${abaRecados==='ativas'?'<button type="button" class="ro-btn-main" onclick="novoRecadoOcorrencia()">＋ Novo Recado / Ocorrência</button>':''}
      </div>
      <div class="ro-tabs">
        <button type="button" class="ro-tab ${abaRecados==='ativas'?'active':''}" onclick="alternarAbaRecados('ativas')" aria-pressed="${abaRecados==='ativas'}">Ativas</button>
        <button type="button" class="ro-tab ${abaRecados==='concluidas'?'active':''}" onclick="alternarAbaRecados('concluidas')" aria-pressed="${abaRecados==='concluidas'}">Concluídas</button>
      </div>
      <div class="ro-grid">${lista.length?lista.map(x=>`
        <article data-ro-id="${esc(x.id)}" class="ro-note ${x.tipo==='Ocorrência'?'ro-ocorrencia':'ro-recado'}">
          <div class="ro-pin">📌</div>
          <div class="ro-tipo" style="color:${x.tipo==='Ocorrência'?'#b91c1c':'#15803d'}">${x.tipo==='Ocorrência'?'🚨 Ocorrência':'💬 Recado'}</div>
          <div class="ro-ac"><strong>A/C:</strong> ${esc(x.atencao||'Todos')}</div>
          <div class="ro-texto">${esc(x.texto)}</div>
          ${x.status==='Concluído' && x.respostaConclusao?`<div style="background:rgba(255,255,255,.65);border-left:3px solid #16a34a;border-radius:6px;padding:10px;margin-bottom:12px;overflow-wrap:anywhere"><strong style="font-size:11px;color:#166534">Resposta da conclusão</strong><div style="white-space:pre-wrap;margin-top:5px;font-size:13px">${esc(x.respostaConclusao)}</div></div>`:''}
          <div class="ro-meta"><strong>Criado por ${esc(x.criadoPorLogin||'-')}</strong> · ${fmt(x.criadoEm)}<br>Visível para: ${esc(nomeVisibilidade(x))}${x.atualizadoEm?`<br>Editado em: ${fmt(x.atualizadoEm)}`:''}${x.status==='Concluído'&&x.concluidoEm?`<br>Concluído em: ${fmt(x.concluidoEm)}${x.concluidoPor?' · '+esc(x.concluidoPor):''}`:''}</div>
          ${(podeGerenciar(x)||(x.status!=='Concluído'&&podeConcluir(x)))?`<div class="ro-actions">
            ${x.status==='Concluído'?`
            <button type="button" onclick="reabrirRecadoOcorrencia('${esc(x.id)}')" style="${estiloBotao('#2563eb')}">↶ Reabrir</button>`:`
            <button type="button" onclick="concluirRecadoOcorrencia('${esc(x.id)}')" style="${estiloBotao('#16a34a')}">✓ Concluir</button>
            ${podeGerenciar(x)?`<button type="button" onclick="editarRecadoOcorrencia('${esc(x.id)}')" style="${estiloBotao('#2563eb')}">✎ Editar</button>`:''}`}
            ${podeGerenciar(x)?`<button type="button" onclick="excluirRecadoOcorrencia('${esc(x.id)}')" style="${estiloBotao('#dc2626')}">Excluir</button>`:''}
          </div>`:''}
        </article>`).join(''):`<div style="color:#94a3b8;padding:30px">${abaRecados==='concluidas'?'Nenhum recado ou ocorrência concluída.':'Nenhum recado ou ocorrência pendente.'}</div>`}</div>
    </div>`;
};

async function abrirFormulario(x=null){
    if(!podeVerRecados())return;
    const login=String(usuario()?.id);
    let banco;
    try{banco=await consultarBancoRecados();}
    catch(e){alert(e.message);return;}
    if(!podeVerRecados() || String(usuario()?.id)!==login)return;
    const opcoes=[{valor:'Todos',nome:'Todos'},{valor:'Administradores',nome:'Somente administradores'},...loginsCadastrados(banco)];
    const selecionado=x?.visibilidade||'Todos';
    if(!opcoes.some(o=>o.valor===selecionado))opcoes.push({valor:selecionado,nome:x?.destinatarioLogin||'Login não cadastrado'});
    const editando=!!x;
    configModal({title:editando?'Editar Recado / Ocorrência':'Novo Recado / Ocorrência',size:'medium',confirmText:editando?'Salvar Alterações':'Publicar',body:`
      <div style="display:grid;gap:14px">
        <label>Tipo<select id="ro-tipo"><option value="Recado" ${x?.tipo==='Recado'?'selected':''}>💬 Recado</option><option value="Ocorrência" ${x?.tipo==='Ocorrência'?'selected':''}>🚨 Ocorrência</option></select></label>
        <label>A/C<input id="ro-ac" value="${esc(x?.atencao||'')}" placeholder="Ex.: Produção, Luana, Alexandre, Administrativo..."></label>
        <label>Informação<textarea id="ro-texto" rows="6" placeholder="Digite a informação...">${esc(x?.texto||'')}</textarea></label>
        <label>Quem pode ver?<select id="ro-vis">${opcoes.map(o=>`<option value="${esc(o.valor)}" ${selecionado===o.valor?'selected':''}>${esc(o.nome)}</option>`).join('')}</select></label>
      </div>`,onConfirm:()=>salvarRecadoOcorrencia(x?.id||null)});
}
window.novoRecadoOcorrencia=()=>abrirFormulario(null);
window.editarRecadoOcorrencia=function(id){
    garantir(); const x=window.db.recadosOcorrencias.find(i=>String(i.id)===String(id));
    if(!x||x.status==='Concluído'||!podeGerenciar(x))return; abrirFormulario(x);
};
window.salvarRecadoOcorrencia=async function(id=null){
    if(salvandoRecadoOcorrencia)return;
    garantir();
    const texto=document.getElementById('ro-texto')?.value.trim();
    if(!texto){alert('Informe o conteúdo.');return;}
    salvandoRecadoOcorrencia=true;
    try{
        const u=usuario();
        const visibilidade=document.getElementById('ro-vis').value;
        const dados={tipo:document.getElementById('ro-tipo').value,atencao:document.getElementById('ro-ac')?.value.trim()||'Todos',texto,visibilidade};
        await gravarRecadoCentral((registros,banco)=>{
            if(!podeVerRecados() || String(usuario()?.id)!==String(u?.id))throw new Error('Sessão alterada.');
            const atual=id?registros.find(i=>String(i.id)===String(id)):null;
            if(id && (!atual || atual.status==='Concluído' || !podeGerenciar(atual)))throw new Error('Publicação indisponível.');
            const alvo=loginsCadastrados(banco).find(o=>o.valor===visibilidade);
            if(!['Todos','Administradores'].includes(visibilidade) && !alvo && atual?.visibilidade!==visibilidade)throw new Error('O login selecionado não está mais cadastrado.');
            dados.destinatarioLogin=alvo?.nome || (atual?.visibilidade===visibilidade?atual.destinatarioLogin:'') || '';
            if(atual)Object.assign(atual,dados,{atualizadoEm:new Date().toISOString()});
            else registros.push({...dados,id:'RO-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),status:'Pendente',criadoEm:new Date().toISOString(),criadoPorId:u?.id??null,criadoPorLogin:u?.usuario||'admin'});
        });
        closeModal(); await navigate('recados-ocorrencias',false);
    }catch(e){alert(e.message||'Erro ao salvar.');}
    finally{
        setTimeout(()=>{salvandoRecadoOcorrencia=false;},250);
    }
};
window.concluirRecadoOcorrencia=function(id){
    garantir();
    const x=window.db.recadosOcorrencias.find(i=>String(i.id)===String(id));
    if(!podeVerRecados() || !x || !podeConcluir(x) || salvandoRecadoOcorrencia || x.status==='Concluído') return;
    configModal({title:'Concluir Recado / Ocorrência',size:'medium',confirmText:'Concluir',body:`
        <div style="display:grid;gap:12px">
            <div style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f1f5f9;padding:12px;border-radius:8px">${esc(x.texto)}</div>
            <label>Resposta da conclusão (opcional)<textarea id="ro-resposta" rows="5" placeholder="Informe como foi resolvido..."></textarea></label>
            <div style="font-size:12px;color:#64748b">A publicação irá para Concluídas e o login que a criou receberá um aviso no sininho.</div>
        </div>`,onConfirm:async()=>{
        if(salvandoRecadoOcorrencia)return;
        const resposta=document.getElementById('ro-resposta')?.value.trim()||'';
        salvandoRecadoOcorrencia=true;
        try{
            await gravarRecadoCentral(registros=>{
                const atual=registros.find(i=>String(i.id)===String(id));
                if(!podeVerRecados() || !atual || !podeConcluir(atual) || atual.status==='Concluído') throw new Error('A publicação foi alterada ou não está disponível.');
                atual.status='Concluído';
                atual.concluidoEm=new Date().toISOString();
                atual.concluidoPor=usuario()?.usuario||'admin';
                atual.respostaConclusao=resposta;
                atual.avisoConclusaoId=globalThis.crypto?.randomUUID?.() || ('RO-'+Date.now()+'-'+Math.random());
                delete atual.avisoConclusaoLidoEm;
            });
            closeModal(); await navigate('recados-ocorrencias',false);
        }catch(e){alert(e.message||'Erro ao concluir.');}
        finally{salvandoRecadoOcorrencia=false;}
    }});
};
// Abre um recado ou ocorrência ainda pendente. O aviso só sai do sininho quando for concluído.
window.abrirRecadoAtivo=async function(id){
    if(salvandoRecadoOcorrencia || !podeVerRecados())return;
    salvandoRecadoOcorrencia=true;
    try{
        const banco=await consultarBancoRecados();
        const x=(banco.recadosOcorrencias||[]).find(i=>String(i.id)===String(id));
        if(!x || x.status==='Concluído' || !visivelParaUsuarioAtual(x)) throw new Error('Esta publicação não está mais ativa.');
        garantir();window.db.recadosOcorrencias=banco.recadosOcorrencias;
        abaRecados='ativas';
        window.fecharCentralNotificacoesAgenda?.();
        await navigate('recados-ocorrencias',false);
        const card=Array.from(document.querySelectorAll('[data-ro-id]')).find(e=>e.dataset.roId===String(id));
        if(card){
            card.scrollIntoView({block:'center',behavior:'smooth'});
            card.style.outline='3px solid #2563eb';
            setTimeout(()=>{card.style.outline='';},4000);
        }
    }catch(e){alert(e.message||'Erro ao abrir publicação.');}
    finally{salvandoRecadoOcorrencia=false;sincronizarAvisosRecados();}
};
// O clique abre a aba correta e a publicação específica; só então confirma a leitura.
window.abrirNotificacaoRecado=async function(id,avisoId){
    if(salvandoRecadoOcorrencia || !podeVerRecados())return;
    salvandoRecadoOcorrencia=true;
    try{
        const banco=await consultarBancoRecados();
        const x=(banco.recadosOcorrencias||[]).find(i=>String(i.id)===String(id));
        if(!x || !pertenceAoLogin(x) || x.status!=='Concluído' || x.avisoConclusaoId!==avisoId) throw new Error('Esta conclusão não está mais disponível.');
        garantir();window.db.recadosOcorrencias=banco.recadosOcorrencias;
        abaRecados='concluidas';
        window.fecharCentralNotificacoesAgenda?.();
        await navigate('recados-ocorrencias',false);
        const card=Array.from(document.querySelectorAll('[data-ro-id]')).find(e=>e.dataset.roId===String(id));
        if(!card)throw new Error('Não foi possível abrir a publicação.');
        card.scrollIntoView({block:'center',behavior:'smooth'});
        card.style.outline='3px solid #2563eb';
        setTimeout(()=>{card.style.outline='';},4000);
        await gravarRecadoCentral(registros=>{
            const atual=registros.find(i=>String(i.id)===String(id));
            if(!atual || !pertenceAoLogin(atual) || atual.status!=='Concluído' || atual.avisoConclusaoId!==avisoId) throw new Error('Esta conclusão foi alterada.');
            atual.avisoConclusaoLidoEm=new Date().toISOString();
        });
    }catch(e){alert(e.message||'Erro ao abrir aviso.');}
    finally{salvandoRecadoOcorrencia=false;sincronizarAvisosRecados();}
};
// Reabre a mesma publicação, sem duplicar ou apagar o conteúdo original.
window.reabrirRecadoOcorrencia=async function(id){
    if(salvandoRecadoOcorrencia)return;
    garantir();
    const x=window.db.recadosOcorrencias.find(i=>String(i.id)===String(id));
    if(!x||x.status!=='Concluído'||!podeGerenciar(x))return;
    if(!confirm('Reabrir esta publicação e retornar para Ativas?'))return;
    salvandoRecadoOcorrencia=true;
    try{
        await gravarRecadoCentral(registros=>{
            const atual=registros.find(i=>String(i.id)===String(id));
            if(!atual || !podeGerenciar(atual) || atual.status!=='Concluído') throw new Error('A publicação foi alterada.');
            // Guarda respostas anteriores ao reabrir; a próxima conclusão terá seu próprio aviso.
            if(atual.concluidoEm){
                if(!Array.isArray(atual.historicoConclusoes)) atual.historicoConclusoes=[];
                atual.historicoConclusoes.push({data:atual.concluidoEm,por:atual.concluidoPor,resposta:atual.respostaConclusao||''});
            }
            atual.status='Pendente';
            delete atual.concluidoEm;
            delete atual.concluidoPor;
            delete atual.respostaConclusao;
            delete atual.avisoConclusaoId;
            delete atual.avisoConclusaoLidoEm;
        });
        await navigate('recados-ocorrencias',false);
    }catch(e){alert(e.message||'Erro ao reabrir.');}finally{salvandoRecadoOcorrencia=false;}
};
window.excluirRecadoOcorrencia=async function(id){
    garantir(); const x=window.db.recadosOcorrencias.find(i=>String(i.id)===String(id)); if(!x||!podeGerenciar(x))return;
    if(!confirm('Excluir esta publicação definitivamente?'))return;
    if(salvandoRecadoOcorrencia)return;
    salvandoRecadoOcorrencia=true;
    try{
        await gravarRecadoCentral(registros=>{
            const i=registros.findIndex(r=>String(r.id)===String(id));
            if(i<0 || !podeGerenciar(registros[i])) throw new Error('Publicação indisponível.');
            registros.splice(i,1);
        });
        await navigate('recados-ocorrencias',false);
    }catch(e){alert(e.message||'Erro ao excluir.');}
    finally{salvandoRecadoOcorrencia=false;}
};
// Atualiza avisos mesmo quando o mural não estiver aberto.
setInterval(sincronizarAvisosRecados,5000);
sincronizarAvisosRecados();
if(typeof window.registerPage==='function')window.registerPage('recados-ocorrencias',window.renderRecadosOcorrencias);else{window.pages=window.pages||{};window.pages['recados-ocorrencias']=window.renderRecadosOcorrencias;}
})();
