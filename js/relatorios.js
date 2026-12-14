/* ========================================================= */
/* DOMINUS ERP - RELATORIOS.JS                               */
/* ========================================================= */
/*
    RELATÓRIOS GERENCIAIS

    Este arquivo reúne os relatórios administrativos,
    financeiros, de estoque, orçamentos e DRE.

    PRINCIPAIS RESPONSABILIDADES:
    1. Renderizar o menu de relatórios
    2. Abrir filtros por relatório
    3. Gerar relatórios de fluxo financeiro
    4. Gerar contas a pagar / receber / pagas / recebidas
    5. Gerar relatórios de estoque e tipo de produto
    6. Gerar relatório por tipo de conta
    7. Gerar relatório de orçamentos
    8. Calcular e renderizar a DRE
    9. Comparar períodos
    10. Montar cabeçalhos, KPIs, tabelas e rodapés
    11. Controlar impressão profissional
    12. Aplicar o CSS dos relatórios
    13. Registrar a página "relatorios"

    IMPORTANTE:
    Apenas comentários e organização visual foram alterados.
    Nenhuma classificação da DRE, conta, filtro, valor,
    status, cálculo ou comportamento foi modificado.
*/


/* ========================================================= */
/* 01. TELA PRINCIPAL DE RELATÓRIOS                        */
/* ========================================================= */

/* --------------------------------------------------------- */
/* renderRelatorios */
/* Renderiza o menu com todos os relatórios disponíveis. */
/* --------------------------------------------------------- */

window.renderRelatorios = function () {

    let html = `

<div style="
    display:flex;
    flex-direction:column;
    gap:25px;
">

    <!-- TOPO -->

    <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        flex-wrap:wrap;
        gap:15px;
    ">

        <div>

            <div style="
                font-size:28px;
                font-weight:700;
            ">
                📊 Relatórios Gerenciais
            </div>

            <div style="
                color:#6b7280;
                margin-top:5px;
            ">
                Financeiro • Estoque • DRE
            </div>

        </div>

    </div>

    <!-- GRID -->

    <div style="
        display:grid;
        grid-template-columns:
            repeat(auto-fit,minmax(280px,1fr));
        gap:20px;
    ">

        ${cardRelatorio(
            '💵',
            'Fluxo de Caixa',
            'Entradas e saídas por período',
            'fluxo'
        )}

        ${cardRelatorio(
            '💸',
            'Contas a Pagar',
            'Pendentes, abertas e vencidas',
            'pagar'
        )}

        ${cardRelatorio(
            '💰',
            'Contas a Receber',
            'Pendentes, abertas e vencidas',
            'receber'
        )}

        ${cardRelatorio(
            '✅',
            'Contas Pagas',
            'Pagamentos realizados',
            'pagas'
        )}

        ${cardRelatorio(
            '🏦',
            'Contas Recebidas',
            'Recebimentos realizados',
            'recebidas'
        )}

        ${cardRelatorio(
            '📦',
            'Giro de Estoque',
            'Compras e movimentação',
            'estoque'
        )}

        ${cardRelatorio(
            '📋',
            'Tipo de Conta',
            'Consulta por categoria',
            'tipo'
        )}

        ${cardRelatorio(
            '📊',
            'DRE',
            'Demonstrativo completo',
            'dre'
        )}

            ${cardRelatorio(
    '📄',
    'Orçamentos',
    'Consulta por período, cliente e status',
    'orcamentos'
)}

${cardRelatorio(
    '🏷️',
    'Relatório de Compras',
    'Compras por fornecedor, tipo e período',
    'compras'
)}

        ${cardRelatorio('📅','Relatório de Projeção','Previsão financeira a partir do próximo mês','projecao')}
        ${cardRelatorio('💰','Relatório de Comissões','Comissões por período e comissionado','comissoes')}
        ${cardRelatorio('💳','Formas de Pagamento','Movimentações por forma e período','formasPagamento')}
    </div>

</div>
`;

    return html;
};

/* ========================================================= */
/* 02. CARD DO MENU DE RELATÓRIOS                          */
/* ========================================================= */

/* --------------------------------------------------------- */
/* cardRelatorio */
/* Monta um card clicável do menu de relatórios. */
/* --------------------------------------------------------- */

window.cardRelatorio = function (
    emoji,
    titulo,
    subtitulo,
    tipo
) {

    return `

<div class="content-card" style="
    cursor:pointer;
    transition:.2s;
" onclick="abrirRelatorio('${tipo}')">

    <div style="
        font-size:40px;
        margin-bottom:15px;
    ">
        ${emoji}
    </div>

    <div style="
        font-size:20px;
        font-weight:700;
        margin-bottom:10px;
    ">
        ${titulo}
    </div>

    <div style="
        color:#6b7280;
        line-height:1.5;
    ">
        ${subtitulo}
    </div>

</div>
`;
};

/* ========================================================= */
/* 03. ABRIR E CONFIGURAR RELATÓRIO                        */
/* ========================================================= */

/* --------------------------------------------------------- */
/* abrirRelatorio */
/* Abre os filtros necessários ao relatório selecionado. */
/* --------------------------------------------------------- */

/* Nome de exibição: fantasia > razão social > cadastro legado. */
function nomeExibicaoRelatorio(cliente) {
    return String(cliente?.nomeFantasia || '').trim()
        || String(cliente?.razaoSocial || '').trim()
        || String(cliente?.nome || '').trim()
        || String(cliente?.nomeCompleto || '').trim();
}
function resolverClienteRelatorio(referencia) {
    const chave = String(referencia ?? '').trim();
    const lista = Array.isArray(window.db?.clientes) ? window.db.clientes : [];
    const encontrado = lista.find(c => [c?.id, c?.codigo, c?.nome, c?.nomeFantasia,
        c?.razaoSocial, c?.nomeCompleto].some(valor => String(valor ?? '').trim() === chave));
    return encontrado ? nomeExibicaoRelatorio(encontrado) : chave;
}
function escaparClienteRelatorio(valor) {
    return String(valor ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')
        .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

window.abrirRelatorio = function(tipo){

    let extraCampo = '';
    if(tipo==='comissoes'){
        const lista=[...(db.comissionados||[])].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR',{sensitivity:'base'}));
        extraCampo=`<div><label>Comissionado</label><select id="relatorio-comissionado"><option value="">Todos</option>${lista.map(c=>`<option value="${relEsc(c.id)}">${relEsc(c.nome)}${c.ativo===false?' (inativo)':''}</option>`).join('')}<option value="__sem_vinculo__">Sem comissionado vinculado</option></select></div>`;
    }

    if(tipo === 'orcamentos'){

    const clientes = [...new Set(
        (db.clientes || []).map(nomeExibicaoRelatorio).filter(Boolean)
    )].sort((a,b) => a.localeCompare(b,'pt-BR',{sensitivity:'base'}));

    /*
        STATUS ATUAIS DOS ORÇAMENTOS

        O fluxo de produção/finalização pertence à OS.
        Na tela de Orçamentos permanecem somente:
        - Aguardando
        - Aprovado
        - Recusado
        - Cancelado
    */

    const status = [

        'Aguardando',

        'Aprovado',

        'Recusado',

        'Cancelado'

    ];

    extraCampo = `

<div>

<label>

Cliente

</label>

<select id="relatorio-cliente">

<option value="">

Todos

</option>

${clientes.map(c=>`

<option value="${escaparClienteRelatorio(c)}">

${escaparClienteRelatorio(c)}

</option>

`).join('')}

</select>

</div>

<div>

<label>

Status

</label>

<select id="relatorio-status">

<option value="">

Todos

</option>

${status.map(s=>`

<option value="${s}">

${s}

</option>

`).join('')}

</select>

</div>

`;
}
if(tipo === 'compras' || tipo === 'tipoProduto'){

    const fornecedores = [

        ...new Set(

            [...(db.xmlImportados || []).map(x=>({fornecedor:x.fornecedor})),...(db.financeiro || []).filter(x=>x.origem==='xml').map(x=>({fornecedor:x.nome})),...(db.produtos || [])]

            .map(p=>p.fornecedor)

            .filter(Boolean)

        )

    ];

    const tipos = [

        ...new Set(

            [...(db.produtos || []),...(db.tiposProduto || []).map(tipo=>({tipo}))]

            .map(p=>p.tipo)

            .filter(Boolean)

        )

    ];

    extraCampo = `

<div>

<label>

Fornecedor

</label>

<select id="relatorio-fornecedor">

<option value="">

Todos

</option>

${fornecedores.map(f=>`

<option value="${f}">

${f}

</option>

`).join('')}

</select>

</div>

<div>

<label>

Tipo de Produto

</label>

<select id="relatorio-tipo-produto">

<option value="">

Todos

</option>

${tipos.map(t=>`

<option value="${t}">

${t}

</option>

`).join('')}

</select>

</div>

`;
}

    if(tipo === 'formasPagamento'){
        extraCampo = `<div><label>Forma de pagamento ou recebimento</label>
        <select id="relatorio-forma"><option value="">Todas</option>
        ${['Dinheiro','Pix','Boleto','Cartão'].map(f=>`<option value="${f}">${f}</option>`).join('')}
        </select></div>`;
    }
    if(tipo === 'projecao'){
        const hoje = new Date();
        hoje.setDate(1); hoje.setMonth(hoje.getMonth()+1);
        const mes = `${hoje.getFullYear()}-${String(hoje.getMonth()+1).padStart(2,'0')}`;
        extraCampo = `<div><label>Mês de projeção</label><input type="month" id="relatorio-mes-projecao" min="${mes}" value="${mes}"></div>`;
    }
    if (tipo === 'tipo') {

        const tiposPadrao = [

            "Advogado",
            "Água e Saneamento",
            "Alarme/Segurança",
            "Aluguel",
            "Bonificação/Gratificação",
            "Cartão",
            "Comissão",
            "Contabilidade",
            "Despesa Veículos",
            "Energia Elétrica",
            "Internet/Telefone",
            "IPTU",
            "IPVA/Licenciamento",
            "Limpeza/Manutenção",
            "Marketing/Anúncios",
            "Matéria Prima/Estoque",
            "Multa Veículos",
            "Outros",
            "Plano de Saúde",
            "Pró-Labore",
            "Salários",
            "Seguros",
            "Simples Nacional/Impostos",
            "Software/ERP"

        ];
        const tipos = [...new Set([...(db.tiposContaFinanceiro || []),...(db.financeiro||[]).map(x=>x.tipoConta).filter(Boolean),...tiposPadrao])].sort((a,b)=>a.localeCompare(b,'pt-BR'));

        extraCampo = `

<div>

    <label>

        Tipo da Conta

    </label>

    <select id="relatorio-tipo-conta">

        <option value="">

            Selecione

        </option>

        ${tipos.map(t => `

            <option value="${t}">

                ${t}

            </option>

        `).join('')}

    </select>

</div>

`;
    }

    const html = `

<div style="
    display:grid;
    grid-template-columns:
        repeat(auto-fit,minmax(220px,1fr));
    gap:18px;
">

    <div>

        <label>

            Data Inicial

        </label>

        <input
            type="date"
            id="relatorio-inicio" ${tipo === 'projecao' ? 'disabled' : ''}>

    </div>

    <div>

        <label>

            Data Final

        </label>

        <input
            type="date"
            id="relatorio-fim" ${tipo === 'projecao' ? 'disabled' : ''}>

    </div>

    ${extraCampo}

</div>

<div
    id="resultado-relatorio"
    style="
        margin-top:30px;
    ">
</div>

`;

    configModal({

        title:'Gerar Relatório',

        body:html,

        size:'large',

        confirmText:'Gerar',

        onConfirm(){

            gerarRelatorio(tipo);

        }

    });

};

/* --------------------------------------------------------- */
/* gerarRelatorioOrcamentos */
/* Gera o relatório de orçamentos. */
/* --------------------------------------------------------- */

window.gerarRelatorioOrcamentos = function(){

    let dados =
        filtrarPeriodoRelatorio(
            db.orcamentos,
            'data'
        );

    const cliente =
        document.getElementById(
            'relatorio-cliente'
        )?.value || '';

    const status =
        document.getElementById(
            'relatorio-status'
        )?.value || '';

    if(cliente){

        dados =
            dados.filter(o=>

                resolverClienteRelatorio(o.cliente) === cliente

            );

    }

    if(status){

        dados =
            dados.filter(o=>

                o.status === status

            );

    }

    let total = 0;

    dados.forEach(o=>{

        total +=
            Number(
                o.total || 0
            );

    });

    let linhas='';

    dados.forEach(o=>{

        linhas += `

<tr>

<td>

${formatarData(
    o.data
)}

</td>

<td>

${escaparClienteRelatorio(resolverClienteRelatorio(o.cliente) || '-')}

</td>

<td>

${o.status||'-'}

</td>

<td>

${formatarMoeda(
    o.total||0
)}

</td>

</tr>

`;

    });

    let html =
        getCabecalhoRelatorio(
            'ORÇAMENTOS'
        );

    html += `

<div style="
display:grid;
grid-template-columns:
repeat(auto-fit,minmax(240px,1fr));
gap:20px;
margin-bottom:30px;
">

${cardIndicadorRelatorio(

'ORÇAMENTOS',

dados.length,

'#111827'

)}

${cardIndicadorRelatorio(

'TOTAL',

formatarMoeda(total),

'#2563eb'

)}

</div>

`;

    html +=
        tabelaProfissionalRelatorio(

            [

                'Data',

                'Cliente',

                'Status',

                'Total'

            ],

            linhas

        );

    document.getElementById(
        'resultado-relatorio'
    ).innerHTML = html;
};

/* --------------------------------------------------------- */
/* gerarRelatorioTipoProduto */
/* Gera o relatório por tipo de produto. */
/* --------------------------------------------------------- */

window.gerarRelatorioTipoProduto = function(){ return gerarRelatorioCompras(); };

/* ========================================================= */
/* RELATÓRIOS ADICIONAIS — DOMINUS ERP                       */
/* ========================================================= */
function relEsc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
/* ========================================================= */
/* BASE FINANCEIRA ÚNICA — datas civis, valores e situação    */
/* O relatório não altera os lançamentos originais.           */
/* Valores são somados em centavos para evitar arredondamento.*/
/* ========================================================= */
function relNorm(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');}
function relNumero(v){
    if(typeof v==='number') return Number.isFinite(v)?v:0;
    let t=String(v??'').replace(/R\$/gi,'').replace(/\s/g,'');
    if(t.includes(','))t=t.replace(/\./g,'').replace(',','.');
    const n=Number(t);return Number.isFinite(n)?n:0;
}
function relCentavos(v){return Math.round(relNumero(v)*100);}
function relSomar(lista){return lista.reduce((t,x)=>t+relCentavos(x.valor),0)/100;}
function relMoeda(v){return relNumero(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
// Datas sem conversão UTC: inclui integralmente o último dia do filtro.
function relData(v){
    const t=String(v??'').trim();
    let m=t.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/);
    if(!m){const b=t.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:$|[T ])/);if(b)m=[b[0],b[3],b[2],b[1]];}
    if(!m)return '';
    const d=new Date(+m[1],+m[2]-1,+m[3],12);
    return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?`${m[1]}-${m[2]}-${m[3]}`:'';
}
function relTipo(x){return relNorm(x?.tipo||x?.tipoFluxo);}
function relBaixado(x){return (relTipo(x)==='pagar'&&relNorm(x.status)==='pago')||(relTipo(x)==='receber'&&relNorm(x.status)==='recebido');}
function relAberto(x){return ['pagar','receber'].includes(relTipo(x))&&['pendente','vencido','aberto','em aberto','a pagar','a receber',''].includes(relNorm(x.status));}
// A baixa do Dominus grava dataPagamento também nos recebimentos.
// Não presume vencimento para baixa sem data: sinaliza a falta no relatório.
function relDataBaixa(x){return relData(x?.dataPagamento)||relData(x?.dataRecebimento)||relData(x?.dataBaixa);}
function relDentro(data,a,b){const d=relData(data);return !!d&&(!a||d>=a)&&(!b||d<=b);}
function relFinanceiro(){return (Array.isArray(db.financeiro)?db.financeiro:[]).filter(x=>!relEhCompraCartao(x));}
function relRealizados(a,b){return relFinanceiro().filter(x=>relBaixado(x)&&relDentro(relDataBaixa(x),a,b));}
function relLimites(){return [document.getElementById('relatorio-inicio')?.value||'',document.getElementById('relatorio-fim')?.value||''];}
function relAvisoBaixas(tipo=''){
    const n=relFinanceiro().filter(x=>relBaixado(x)&&!relDataBaixa(x)&&(!tipo||relTipo(x)===tipo)).length;
    return n?`<p style="color:#92400e;background:#fffbeb;padding:10px">Atenção: ${n} baixa(s) sem data válida no banco inteiro. Não foram atribuídas a nenhum período. Confira as datas no Financeiro.</p>`:'';
}

// Compras cuja FORMA é Cartão não entram nos totais: a fatura é lançada separadamente.
// Tipo de conta Cartão não é a forma de pagamento; fatura paga por boleto/Pix entra normalmente.
// Recebimento de cliente por cartão não é despesa duplicada e continua sendo receita.
function relEhCompraCartao(l){return relTipo(l)==='pagar'&&relNorm(l?.formaPagamento||l?.formaRecebimento)==='cartao';}
function relPeriodo(data){const a=document.getElementById('relatorio-inicio')?.value || '';const b=document.getElementById('relatorio-fim')?.value || '';return relDentro(data,a,b);}
function relExibir(html){const el=document.getElementById('resultado-relatorio');if(el)el.innerHTML=html;}
function relFinalizar(titulo,cards,cabecalhos,linhas){
    relExibir(getCabecalhoRelatorio(titulo)+`<div style="display:flex;gap:16px;flex-wrap:wrap;margin:18px 0">${cards.map(c=>cardIndicadorRelatorio(c[0],c[1],'#2563eb')).join('')}</div>`+
    tabelaProfissionalRelatorio(cabecalhos,linhas||`<tr><td colspan="${cabecalhos.length}" style="text-align:center;padding:24px">Nenhum registro encontrado</td></tr>`)+
    `<div style="text-align:right;margin:24px 0"><button class="btn-action" onclick="imprimirRelatorio()">🖨 Imprimir</button></div>`+getRodapeRelatorio());
}
window.gerarRelatorioCompras=function(){
    const fornecedorFiltro=String(document.getElementById('relatorio-fornecedor')?.value||'').trim();
    const tipoFiltro=String(document.getElementById('relatorio-tipo-produto')?.value||'').trim();
    const normalizar=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
    const numero=v=>{if(typeof v==='number')return Number.isFinite(v)?v:0;const t=String(v??'0').trim();const n=Number(t.includes(',')?t.replace(/\./g,'').replace(',','.'):t);return Number.isFinite(n)?n:0;};
    const dataISO=v=>{
        const texto=String(v||'').trim();
        if(/^\d{4}-\d{2}-\d{2}/.test(texto))return texto.slice(0,10);
        const br=texto.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
        return br?`${br[3]}-${br[2]}-${br[1]}`:'';
    };
    const produtos=Array.isArray(db.produtos)?db.produtos:[];
    const porCodigo=new Map(produtos.map(p=>[String(p.codigo||''),p]));
    const porDescricao=new Map(produtos.map(p=>[normalizar(p.descricao),p]));
    const notas=Array.isArray(db.xmlImportados)?db.xmlImportados:[];
    const financeiro=Array.isArray(db.financeiro)?db.financeiro:[];
    const linhas=[];
    const chavesNotas=new Set();
    const nfsNotas=new Set();
    const incluir=(registro)=>{
        if(fornecedorFiltro && normalizar(registro.fornecedor)!==normalizar(fornecedorFiltro))return;
        if(tipoFiltro && normalizar(registro.categoria)!==normalizar(tipoFiltro))return;
        if(!relPeriodo(registro.data))return;
        linhas.push(registro);
    };
    notas.forEach(nota=>{
        const chave=String(nota.chave||'').trim();
        if(chave)chavesNotas.add(chave);
        nfsNotas.add(`${normalizar(nota.numeroNota)}|${normalizar(nota.fornecedor)}`);
        const data=dataISO(nota.dataEmissao)||dataISO(nota.importadoEm);
        const fornecedor=String(nota.fornecedor||'');
        const numeroNota=String(nota.numeroNota||'');
        const itens=Array.isArray(nota.itens)?nota.itens:[];
        if(itens.length){
            itens.forEach(item=>{
                const produto=porCodigo.get(String(item.codigo||''))||porDescricao.get(normalizar(item.descricao));
                const categoria=String(item.tipo||produto?.tipo||'');
                const quantidade=numero(item.quantidade);
                const unitario=numero(item.valorUnitario??item.valor);
                const total=numero(item.valorTotal??(quantidade*unitario));
                incluir({data,nota:numeroNota,fornecedor,descricao:String(item.descricao||'-'),categoria,quantidade,total,semDetalhe:false});
            });
        }else{
            // Notas importadas em versões antigas guardam total, mas não os itens.
            // Exibe o total da NF sem inventar produtos ou classificações.
            incluir({data,nota:numeroNota,fornecedor,descricao:'Nota antiga — itens não registrados no histórico',categoria:'',quantidade:null,total:numero(nota.valorNota),semDetalhe:true});
        }
    });
    // Recupera compras importadas antes da existência do histórico de XML,
    // quando restaram somente contas financeiras de origem XML.
    const grupos=new Map();
    financeiro.filter(x=>x.origem==='xml' || !!x.chaveXML).forEach(x=>{
        const chave=String(x.chaveXML||'').trim();
        const numeroNota=String(x.numeroNota||'').trim();
        const fornecedor=String(x.nome||'').trim();
        if(chave && chavesNotas.has(chave))return;
        if(nfsNotas.has(`${normalizar(numeroNota)}|${normalizar(fornecedor)}`))return;
        const grupo=chave||`${numeroNota}|${normalizar(fornecedor)}`;
        if(!grupos.has(grupo))grupos.set(grupo,{data:dataISO(x.dataCadastro)||dataISO(x.vencimento),nota:numeroNota,fornecedor,descricao:'Compra XML antiga — detalhes indisponíveis',categoria:'',quantidade:null,total:0,semDetalhe:true});
        grupos.get(grupo).total+=numero(x.valor);
    });
    grupos.forEach(incluir);
    linhas.sort((a,b)=>a.data.localeCompare(b.data)||a.nota.localeCompare(b.nota));
    const total=linhas.reduce((valor,x)=>valor+x.total,0);
    const semDetalhe=linhas.filter(x=>x.semDetalhe).length;
    relFinalizar('RELATÓRIO DE COMPRAS', [['REGISTROS',linhas.length],['TOTAL DE COMPRAS',relMoeda(total)]],
        ['Data','NF','Fornecedor','Produto / Material','Tipo de produto','Quantidade','Valor total'],
        linhas.map(x=>`<tr><td>${relEsc(x.data)}</td><td>${relEsc(x.nota||'-')}</td><td>${relEsc(x.fornecedor||'-')}</td><td>${relEsc(x.descricao)}</td><td>${relEsc(x.categoria||'Não informado')}</td><td>${x.quantidade===null?'-':x.quantidade.toLocaleString('pt-BR')}</td><td>${relMoeda(x.total)}</td></tr>`).join(''));
    if(semDetalhe){
        const resultado=document.getElementById('resultado-relatorio');
        const aviso=document.createElement('div');
        aviso.style.cssText='padding:12px 16px;margin:12px 0;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;color:#92400e;font-size:12px';
        aviso.textContent=`${semDetalhe} registro(s) de notas antigas sem detalhamento dos produtos. Seus totais aparecem, mas tipo e quantidade não podem ser recuperados sem o XML original.`;
        resultado?.querySelector('#print-area')?.appendChild(aviso);
    }
};
window.gerarRelatorioFormasPagamento=function(){
    const forma=document.getElementById('relatorio-forma')?.value||'';
    const lista=relFinanceiro().filter(x=>relPeriodo(relBaixado(x)?relDataBaixa(x):x.vencimento))
        .filter(x=>{const f=x.formaPagamento||x.formaRecebimento||'';return !forma||relNorm(f)===relNorm(forma);});
    const totalPagar=relSomar(lista.filter(x=>relTipo(x)==='pagar'));
    const totalReceber=relSomar(lista.filter(x=>relTipo(x)==='receber'));
    relFinalizar('RELATÓRIO POR FORMA DE PAGAMENTO / RECEBIMENTO', [['PAGAMENTOS (SEM DUPLICIDADE)',relMoeda(totalPagar)],['RECEBIMENTOS',relMoeda(totalReceber)]],
    ['Vencimento','Descrição','Nome','Tipo','Forma','Status','Valor'],lista.map(x=>`<tr><td>${relEsc(x.vencimento||'')}</td><td>${relEsc(x.descricao||'')}</td><td>${relEsc(x.nome||'-')}</td><td>${relEsc(x.tipo)}</td><td>${relEsc(x.formaPagamento||x.formaRecebimento||'Não informada')}</td><td>${relEsc(x.status)}</td><td>${relMoeda(x.valor)}</td></tr>`).join(''));
};
window.gerarRelatorioProjecao=function(){
    const mes=document.getElementById('relatorio-mes-projecao')?.value||'';
    const hoje=new Date();hoje.setDate(1); hoje.setMonth(hoje.getMonth()+1);const minimo=`${hoje.getFullYear()}-${String(hoje.getMonth()+1).padStart(2,'0')}`;
    if(!/^\d{4}-\d{2}$/.test(mes)||mes<minimo){alert('A projeção somente pode ser emitida a partir do próximo mês.');return;}
    const dados=relFinanceiro().filter(x=>relData(x.vencimento).startsWith(mes)).filter(relAberto);
    const entradas=relSomar(dados.filter(x=>relTipo(x)==='receber'));
    const saidas=relSomar(dados.filter(x=>relTipo(x)==='pagar'));
    relFinalizar(`PROJEÇÃO FINANCEIRA — ${mes.slice(5)}/${mes.slice(0,4)}`,[['RECEITAS PREVISTAS',relMoeda(entradas)],['DESPESAS PREVISTAS',relMoeda(saidas)],[entradas>=saidas?'LUCRO PROJETADO':'PREJUÍZO PROJETADO',relMoeda(entradas-saidas)]],
    ['Vencimento','Descrição','Nome','Tipo','Status','Valor'],dados.sort((a,b)=>String(a.vencimento).localeCompare(String(b.vencimento))).map(x=>`<tr><td>${relEsc(x.vencimento)}</td><td>${relEsc(x.descricao)}</td><td>${relEsc(x.nome||'-')}</td><td>${relEsc(x.tipo)}</td><td>${relEsc(x.status)}</td><td>${relMoeda(x.valor)}</td></tr>`).join(''));
};
/* ========================================================= */
/* 04. CABEÇALHO DE IMPRESSÃO                              */
/* ========================================================= */

/* --------------------------------------------------------- */
/* getCabecalhoRelatorio */
/* Monta o cabeçalho utilizado no relatório correspondente. */
/* --------------------------------------------------------- */

window.getCabecalhoRelatorio = function (

    titulo

){

    return `

<div id="print-area">

    <div style="
        text-align:center;
        margin-bottom:35px;
    ">

        <img
            src="logo.png"
            style="
                width:110px;
                height:auto;
                object-fit:contain;
                margin-bottom:15px;
            "
        >

        <div style="
            font-size:34px;
            font-weight:800;
        ">

            DOMINUS ERP

        </div>

        <div style="
            color:#6b7280;
            margin-top:6px;
        ">

            ${titulo}

        </div>

    </div>

`;

};

/* ========================================================= */
/* 05. CARD DE INDICADOR / KPI                             */
/* ========================================================= */

/* --------------------------------------------------------- */
/* cardIndicadorRelatorio */
/* Monta um card de indicador para os relatórios. */
/* --------------------------------------------------------- */

window.cardIndicadorRelatorio =
function(

    titulo,
    valor,
    cor='#111827'

){

    return `

<div class="report-card">

    <div style="
        color:#6b7280;
        font-size:14px;
        margin-bottom:10px;
    ">

        ${titulo}

    </div>

    <div style="
        font-size:30px;
        font-weight:800;
        color:${cor};
    ">

        ${valor}

    </div>

</div>

`;
};

/* ========================================================= */
/* 06. TABELA PADRÃO DOS RELATÓRIOS                        */
/* ========================================================= */

/* --------------------------------------------------------- */
/* tabelaProfissionalRelatorio */
/* Monta a tabela padrão dos relatórios. */
/* --------------------------------------------------------- */

window.tabelaProfissionalRelatorio =
function(

    colunas,
    linhas

){

    return `

<div style="
    border:1px solid #e5e7eb;
    border-radius:20px;
    overflow:hidden;
    background:#fff;
">

<table>

<thead>

<tr>

${colunas.map(c=>

`<th>${c}</th>`

).join('')}

</tr>

</thead>

<tbody>

${linhas}

</tbody>

</table>

</div>

`;
};

/* ========================================================= */
/* 07. ROTEADOR DE GERAÇÃO DE RELATÓRIOS                   */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarRelatorio */
/* Direciona para a função correspondente ao tipo escolhido. */
/* --------------------------------------------------------- */

window.gerarRelatorio = function(tipo){
    // Evita gerar resultado aparentemente vazio para intervalo invertido.
    const [inicio,fim]=relLimites();
    if(tipo!=='projecao'&&inicio&&fim&&inicio>fim){alert('A data inicial deve ser anterior ou igual à data final.');return;}


    switch(tipo){

        case 'fluxo':
            gerarFluxoCaixa();
            break;

        case 'pagar':
            gerarContasPagar();
            break;

        case 'receber':
            gerarContasReceber();
            break;

        case 'pagas':
            gerarContasPagas();
            break;

        case 'recebidas':
            gerarContasRecebidas();
            break;

        case 'estoque':
            gerarGiroEstoque();
            break;

        case 'comissoes':
            gerarRelatorioComissoes();
            break;

        case 'tipo':
            gerarTipoConta();
            break;

        case 'dre':
            gerarDRE();
            break;

        case 'orcamentos':
            gerarRelatorioOrcamentos();
            break;

        case 'tipoProduto':
        case 'compras':
            gerarRelatorioCompras();
            break;
        case 'projecao':
            gerarRelatorioProjecao();
            break;
        case 'formasPagamento':
            gerarRelatorioFormasPagamento();
            break;
    }
};

/* ========================================================= */
/* 08. FILTRO DE PERÍODO                                   */
/* ========================================================= */

/* --------------------------------------------------------- */
/* filtrarPeriodoRelatorio */
/* Filtra uma lista usando o período informado. */
/* --------------------------------------------------------- */

window.filtrarPeriodoRelatorio = function(

    lista,
    campo='vencimento'

){

    const [inicio,fim]=relLimites();
    return (Array.isArray(lista)?lista:[]).filter(item=>relDentro(item[campo],inicio,fim));
};

/* ========================================================= */
/* 09. RELATÓRIO DE FLUXO DE CAIXA                         */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarFluxoCaixa */
/* Gera o relatório de entradas, saídas e saldo. */
/* --------------------------------------------------------- */

window.gerarFluxoCaixa =
function(){

    const dados = relRealizados(...relLimites());


    /* ===================================================== */
    /* 09.1 SEPARAR CONTAS RECEBIDAS E CONTAS PAGAS       */
    /* ===================================================== */
    /*
        Histórico: antes todos os lançamentos eram exibidos juntos em
        uma única tabela, fazendo A Pagar e A Receber se
        misturarem visualmente no histórico.

        Agora somente as baixas efetivas entram no cálculo; mantém dois históricos separados:
        - Contas a Receber
        - Contas a Pagar
    */

    const dadosReceber =
        dados.filter(
            item =>
                relTipo(item) === 'receber'
        );

    const dadosPagar =
        dados.filter(
            item =>
                relTipo(item) === 'pagar'
        );


    /* ===================================================== */
    /* 09.2 TOTAIS                                           */
    /* ===================================================== */

    const entradas =
        dadosReceber.reduce(
            (
                total,
                item
            ) =>
                total
                +
                relCentavos(item.valor),
            0
        ) / 100;

    const saidas =
        dadosPagar.reduce(
            (
                total,
                item
            ) =>
                total
                +
                relCentavos(item.valor),
            0
        ) / 100;

    const saldo =
        entradas
        -
        saidas;


    /* ===================================================== */
    /* 09.3 CABEÇALHO E INDICADORES                          */
    /* ===================================================== */

    let html =
        getCabecalhoRelatorio(
            'FLUXO DE CAIXA'
        ) + '<p style="font-size:11px;color:#64748b">Regime de caixa: somente baixas efetivas, pela data da baixa.</p>' + relAvisoBaixas();

    html += `

<div class="rel-financeiro-kpis rel-kpis-tres" style="
display:grid;
grid-template-columns:
repeat(auto-fit,minmax(240px,1fr));
gap:22px;
margin-bottom:35px;
">

${cardIndicadorRelatorio(

    'ENTRADAS',

    formatarMoeda(
        entradas
    ),

    '#16a34a'

)}

${cardIndicadorRelatorio(

    'SAÍDAS',

    formatarMoeda(
        saidas
    ),

    '#dc2626'

)}

${cardIndicadorRelatorio(

    'SALDO',

    formatarMoeda(
        saldo
    ),

    saldo >=0
        ? '#2563eb'
        : '#dc2626'

)}

</div>
`;


    /* ===================================================== */
    /* 09.4 HISTÓRICO - CONTAS RECEBIDAS                    */
    /* ===================================================== */

    let linhasReceber =
        '';

    if(
        !dadosReceber.length
    ){

        linhasReceber += `

<tr>

<td
colspan="4"
style="
padding:30px;
text-align:center;
color:#6b7280;
">

Nenhuma conta a receber encontrada no período.

</td>

</tr>
`;
    }

    dadosReceber.forEach(
        item => {

            linhasReceber += `

<tr>

<td>

${formatarData(
    relData(item.vencimento)
)}

</td>

<td>

${relEsc(item.descricao || '-')}

</td>

<td>

${relEsc(item.nome || '-')}

</td>

<td>

${formatarMoeda(
    relNumero(item.valor)
)}

</td>

</tr>
`;
        }
    );

    html += `

<div class="rel-subtitulo-compacto" style="
margin-top:10px;
margin-bottom:14px;
padding:14px 18px;
border-radius:14px;
background:#f0fdf4;
border:1px solid #bbf7d0;
display:flex;
align-items:center;
justify-content:space-between;
gap:15px;
flex-wrap:wrap;
">

<div>

<div style="
font-size:18px;
font-weight:900;
color:#166534;
">

💰 HISTÓRICO — CONTAS RECEBIDAS

</div>

<div style="
margin-top:4px;
font-size:11px;
color:#64748b;
">

${dadosReceber.length}
lançamento(s)

</div>

</div>

<div style="
font-size:18px;
font-weight:900;
color:#16a34a;
">

${formatarMoeda(
    entradas
)}

</div>

</div>
`;

    html +=
        tabelaProfissionalRelatorio(

            [

                'Vencimento',

                'Descrição',

                'Nome',

                'Valor'

            ],

            linhasReceber

        );


    /* ===================================================== */
    /* 09.5 HISTÓRICO - CONTAS PAGAS                      */
    /* ===================================================== */

    let linhasPagar =
        '';

    if(
        !dadosPagar.length
    ){

        linhasPagar += `

<tr>

<td
colspan="4"
style="
padding:30px;
text-align:center;
color:#6b7280;
">

Nenhuma conta a pagar encontrada no período.

</td>

</tr>
`;
    }

    dadosPagar.forEach(
        item => {

            linhasPagar += `

<tr>

<td>

${formatarData(
    relData(item.vencimento)
)}

</td>

<td>

${relEsc(item.descricao || '-')}

</td>

<td>

${relEsc(item.nome || '-')}

</td>

<td>

${formatarMoeda(
    relNumero(item.valor)
)}

</td>

</tr>
`;
        }
    );

    html += `

<div class="rel-subtitulo-compacto" style="
margin-top:35px;
margin-bottom:14px;
padding:14px 18px;
border-radius:14px;
background:#fef2f2;
border:1px solid #fecaca;
display:flex;
align-items:center;
justify-content:space-between;
gap:15px;
flex-wrap:wrap;
">

<div>

<div style="
font-size:18px;
font-weight:900;
color:#991b1b;
">

💸 HISTÓRICO — CONTAS PAGAS

</div>

<div style="
margin-top:4px;
font-size:11px;
color:#64748b;
">

${dadosPagar.length}
lançamento(s)

</div>

</div>

<div style="
font-size:18px;
font-weight:900;
color:#dc2626;
">

${formatarMoeda(
    saidas
)}

</div>

</div>
`;

    html +=
        tabelaProfissionalRelatorio(

            [

                'Vencimento',

                'Descrição',

                'Nome',

                'Valor'

            ],

            linhasPagar

        );


    /* ===================================================== */
    /* 09.6 IMPRESSÃO / RODAPÉ                              */
    /* ===================================================== */

    html += `

<div style="
margin-top:35px;
text-align:right;
">

<button
class="btn-action"
onclick="imprimirRelatorio()">

🖨 Imprimir

</button>

</div>

`;

    html +=
        getRodapeRelatorio();

    document.getElementById(
        'resultado-relatorio'
    ).innerHTML =
        html;
};


/* --------------------------------------------------------- */
/* gerarContasPagar */
/* Gera o relatório de contas a pagar. */
/* --------------------------------------------------------- */

window.gerarContasPagar = function(){
    // Em aberto: data de vencimento, incluindo vencidos.
    const dados = filtrarPeriodoRelatorio(relFinanceiro()).filter(relAberto).filter(x=>relTipo(x)==='pagar');
    renderTabelaRelatorioFinanceiro('CONTAS A PAGAR',dados);
};

/* ========================================================= */
/* 10. RELATÓRIO DE CONTAS A RECEBER                       */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarContasReceber */
/* Gera o relatório de contas a receber. */
/* --------------------------------------------------------- */

window.gerarContasReceber = function(){
    // Em aberto: data de vencimento, incluindo vencidos.
    const dados = filtrarPeriodoRelatorio(relFinanceiro()).filter(relAberto).filter(x=>relTipo(x)==='receber');
    renderTabelaRelatorioFinanceiro('CONTAS A RECEBER',dados);
};

/* ========================================================= */
/* 11. TABELA FINANCEIRA PROFISSIONAL                      */
/* ========================================================= */

/* --------------------------------------------------------- */
/* renderTabelaRelatorioFinanceiro */
/* Renderiza a tabela utilizada nos relatórios financeiros. */
/* --------------------------------------------------------- */

window.renderTabelaRelatorioFinanceiro =
function (

    titulo,
    dados

){

    /* ========================= */
    /* ORDENAR POR DATA */
    /* MAIS ATUAL → MAIS LONGE */
    /* ========================= */

    const realizado = titulo === 'CONTAS PAGAS' || titulo === 'CONTAS RECEBIDAS';
    const dataLinha = l => realizado ? relDataBaixa(l) : relData(l.vencimento);
    dados.sort((a,b)=>{

        const dataA =
            dataLinha(a);

        const dataB =
            dataLinha(b);

        return dataA.localeCompare(dataB);

    });

    const selecionar = titulo === 'CONTAS A PAGAR' || titulo === 'CONTAS A RECEBER';
    const total = relSomar(dados);

    /* Ordem visual padronizada. A data da baixa continua sendo usada
       nos filtros e na ordenação das contas realizadas, mas a tabela
       apresenta o vencimento original, descrição, nome e valor.
       A seleção de contas abertas permanece disponível na tela. */
    const colunas = [
        ...(selecionar ? ['Selecionar'] : []),
        'Vencimento',
        'Descrição',
        'Nome',
        'Valor'
    ];

    let html =
        getCabecalhoRelatorio(
            titulo
        ) + (realizado ? relAvisoBaixas(titulo==='CONTAS PAGAS'?'pagar':'receber') : '');

    html += `

<div class="rel-financeiro-kpis" style="
display:grid;
grid-template-columns:
repeat(auto-fit,minmax(260px,1fr));
gap:22px;
margin-bottom:35px;
">

<div id="rel-kpi-total">${cardIndicadorRelatorio(

    'TOTAL GERAL',

    formatarMoeda(total),

    '#2563eb'

)}</div>

<div id="rel-kpi-quantidade">${cardIndicadorRelatorio(

    'LANÇAMENTOS',

    dados.length,

    '#111827'

)}</div>

</div>
`;

    let linhas='';

    if(
        dados.length===0
    ){

        linhas += `

<tr>

<td colspan="${colunas.length}" style="
padding:35px;
text-align:center;
">

Nenhum registro encontrado

</td>

</tr>
`;
    }

    dados.forEach((l,i)=>{

        linhas += `

<tr class="${selecionar ? 'rel-selecionavel' : ''}" data-valor="${relNumero(l.valor)}">
${selecionar ? `<td><input type="checkbox" class="rel-marcar" checked onchange="relAtualizarSelecao()"></td>` : ''}

<td>

${relData(l.vencimento) ? formatarData(relData(l.vencimento)) : '-'}

</td>

<td>

${relEsc(l.descricao || '-')}

</td>

<td>

${relEsc(l.nome || '-')}

</td>

<td>

${formatarMoeda(
    relNumero(l.valor)
)}

</td>

</tr>
`;
    });

    html +=
        tabelaProfissionalRelatorio(

            colunas,

            linhas

        );

    html += `

<div class="rel-financeiro-acoes" style="
margin-top:35px;
text-align:right;
">

${selecionar ? `<button class="btn-action rel-controle-selecao" onclick="relMarcarTodos(true)">Marcar todos</button> <button class="btn-action rel-controle-selecao" onclick="relMarcarTodos(false)">Desmarcar todos</button> <strong id="rel-total-selecionado" class="rel-controle-selecao" style="margin:0 12px">${relMoeda(total)}</strong>` : ''}
<button
class="btn-action"
onclick="imprimirRelatorio()">

🖨 Imprimir

</button>

</div>

`;

    html +=
        getRodapeRelatorio();

    document.getElementById(
        'resultado-relatorio'
    ).innerHTML = html;
};

/* ========================================================= */
/* 12. RELATÓRIO DE CONTAS PAGAS                           */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarContasPagas */
/* Gera o relatório de pagamentos realizados. */
/* --------------------------------------------------------- */

window.gerarContasPagas = function(){
    // Baixas: data efetiva do pagamento/recebimento.
    const dados = relRealizados(...relLimites()).filter(x=>relTipo(x)==='pagar');
    renderTabelaRelatorioFinanceiro('CONTAS PAGAS',dados);
};

/* ========================================================= */
/* 13. RELATÓRIO DE CONTAS RECEBIDAS                       */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarContasRecebidas */
/* Gera o relatório de recebimentos realizados. */
/* --------------------------------------------------------- */

window.gerarContasRecebidas = function(){
    // Baixas: data efetiva do pagamento/recebimento.
    const dados = relRealizados(...relLimites()).filter(x=>relTipo(x)==='receber');
    renderTabelaRelatorioFinanceiro('CONTAS RECEBIDAS',dados);
};

/* ========================================================= */
/* 14. RELATÓRIO DE ESTOQUE                                */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarGiroEstoque */
/* Gera o relatório de estoque. */
/* --------------------------------------------------------- */

window.gerarGiroEstoque = function(){
    /* Entrada manual: fotografia original se disponível. XML: data de importação,
       inclusive quando a NF apenas aumentou a quantidade de um produto existente.
       Notas antigas sem itens não permitem recuperar o detalhe: avisar, não inventar. */
    const dados=[]; let antigas=0; let manuaisLegados=0;
    const incluir=x=>{if(relPeriodo(x.data))dados.push(x);};
    (db.produtos||[]).filter(p=>relNorm(p.origem)!=='xml'&&!p.chaveXML).forEach(p=>{
        const m=p.entradaManualOriginal||p;
        if(!p.entradaManualOriginal&&relPeriodo(m.dataCadastro))manuaisLegados++;
        incluir({data:relData(m.dataCadastro),codigo:m.codigo,descricao:m.descricao,fornecedor:m.fornecedor,quantidade:m.quantidade,valor:relNumero(m.valor),origem:'Manual'});
    });
    (db.xmlImportados||[]).forEach(n=>{
        const data=relData(n.importadoEm);
        if(!relPeriodo(data))return;
        const itens=Array.isArray(n.entradasEstoque)?n.entradasEstoque:n.itens;
        if(!Array.isArray(itens)||!itens.length){antigas++;incluir({data,codigo:n.numeroNota,descricao:'NF antiga — itens não registrados',fornecedor:n.fornecedor,quantidade:null,valor:relNumero(n.valorNota),origem:'XML'});return;}
        itens.forEach(i=>incluir({data,codigo:i.codigo||n.numeroNota,descricao:i.descricao,fornecedor:i.fornecedor||n.fornecedor,quantidade:i.quantidade,valor:relNumero(i.valorTotal??(relNumero(i.quantidade)*relNumero(i.valorUnitario??i.valor))),origem:'XML'}));
    });
    // Produtos XML cujo registro histórico não existe são mostrados separadamente, sem supor novas entradas.
    const chaves=new Set((db.xmlImportados||[]).map(n=>String(n.chave||'')).filter(Boolean));
    const semHistorico=(db.produtos||[]).filter(p=>(relNorm(p.origem)==='xml'||p.chaveXML)&&(!p.chaveXML||!chaves.has(String(p.chaveXML)))&&relPeriodo(p.dataCadastro)).length;
    dados.sort((a,b)=>a.data.localeCompare(b.data));
    relFinalizar('GIRO DE ESTOQUE',[['REGISTROS DE ENTRADA',dados.length],['TOTAL REGISTRADO',relMoeda(relSomar(dados))]],['Entrada','Origem','Código / NF','Produto','Fornecedor','Qtd','Valor'],dados.map(x=>`<tr><td>${relEsc(formatarData(x.data))}</td><td>${x.origem}</td><td>${relEsc(x.codigo||'-')}</td><td>${relEsc(x.descricao||'-')}</td><td>${relEsc(x.fornecedor||'-')}</td><td>${x.quantidade==null?'Não registrada':relEsc(x.quantidade)}</td><td>${relMoeda(x.valor)}</td></tr>`).join(''));
    if(antigas||manuaisLegados||semHistorico){const el=document.createElement('div');el.style.cssText='padding:10px;background:#fffbeb;color:#92400e';el.textContent=`Limitações do histórico: ${antigas} NF(s) sem itens; ${manuaisLegados} cadastro(s) manual(is) antigo(s) com valores atuais, sujeitos a alterações; ${semHistorico} produto(s) XML sem histórico de entrada correspondente (não somados).`;document.querySelector('#resultado-relatorio #print-area')?.appendChild(el);}
};
/* ========================================================= */
/* 15. RELATÓRIO POR TIPO DE CONTA                         */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarTipoConta */
/* Gera o relatório filtrado por tipo de conta. */
/* --------------------------------------------------------- */

window.gerarTipoConta =
function(){

    const tipoConta =

        document.getElementById(
            'relatorio-tipo-conta'
        ).value;

    if(!tipoConta){

        alert(
            'Selecione um tipo.'
        );

        return;
    }

    let dados =
        filtrarPeriodoRelatorio(
            relFinanceiro()
        );

    dados =
        dados.filter(l=>

            relNorm(l.tipoConta) === relNorm(tipoConta)

        );

    const total=relSomar(dados);

    let html =
        getCabecalhoRelatorio(

            tipoConta, true
        );

    html += `

<div style="
display:grid;
grid-template-columns:
repeat(auto-fit,minmax(240px,1fr));
gap:22px;
margin-bottom:35px;
">

${cardIndicadorRelatorio(

    'TIPO CONTA',

    tipoConta,

    '#111827'

)}

${cardIndicadorRelatorio(

    'TOTAL',

    formatarMoeda(
        total
    ),

    '#2563eb'

)}

</div>
`;

    let linhas='';

    dados.forEach(l=>{

        linhas += `

<tr>

<td>

${formatarData(
    l.vencimento
)}

</td>

<td>

${relEsc(l.descricao||'-')}

</td>

<td>

${relEsc(l.nome || '-')}

</td>

<td>

${l.tipo||'-'}

</td>

<td>

${l.status||'-'}

</td>

<td>

${formatarMoeda(
    relNumero(l.valor)
)}

</td>

</tr>
`;
    });

    html +=
        tabelaProfissionalRelatorio(

            [

                'Vencimento',

                'Descrição',

                'Nome',

                'Tipo',

                'Status',

                'Valor'

            ],

            linhas

        );

    html += `

<div style="
margin-top:35px;
text-align:right;
">

<button
class="btn-action"
onclick="imprimirRelatorio()">

🖨 Imprimir

</button>

</div>

`;

    html +=
        getRodapeRelatorio();

    document.getElementById(
        'resultado-relatorio'
    ).innerHTML = html;
};/* ========================================================= */
/* 16. DRE PROFISSIONAL                                    */
/* ========================================================= */

/* --------------------------------------------------------- */
/* gerarDRE */
/* Executa a geração completa da DRE. */
/* --------------------------------------------------------- */

window.gerarDRE = function(){

    const inicio =
        document.getElementById(
            'relatorio-inicio'
        )?.value || '';

    const fim =
        document.getElementById(
            'relatorio-fim'
        )?.value || '';

    /* PERÍODO DO DRE — regime gerencial por caixa.
       A mesma base de baixas é usada em Fluxo, Contas Pagas e Recebidas. */
    const dados = relRealizados(inicio,fim);

    /* ========================================================= */
    /* 16.1 FUNÇÕES AUXILIARES DA DRE                          */
    /* ========================================================= */

    /* --------------------------------------------------------- */
    /* numDRE */
    /* Converte valores numéricos usados nos cálculos da DRE. */
    /* --------------------------------------------------------- */

    function numDRE(valor){

        if(
            typeof valor === 'number'
            &&
            Number.isFinite(valor)
        ){
            return valor;
        }

        let texto =
            String(valor ?? '')
            .trim()
            .replace(/R\$/gi,'')
            .replace(/\s/g,'');

        if(!texto){
            return 0;
        }

        /*
            Aceita tanto:
            12439.65
            quanto:
            12.439,65
        */
        if(texto.includes(',')){
            texto =
                texto
                .replace(/\./g,'')
                .replace(',','.');
        }

        texto =
            texto.replace(
                /[^0-9.-]/g,
                ''
            );

        const numero =
            Number(texto);

        return Number.isFinite(numero)
            ? numero
            : 0;
    }

    /* --------------------------------------------------------- */
    /* escDRE */
    /* Escapa textos exibidos na DRE. */
    /* --------------------------------------------------------- */

    function escDRE(valor){
        return String(valor ?? '')
            .replace(/&/g,'&amp;')
            .replace(/</g,'&lt;')
            .replace(/>/g,'&gt;')
            .replace(/"/g,'&quot;')
            .replace(/'/g,'&#039;');
    }

    /* --------------------------------------------------------- */
    /* percentualDRE */
    /* Calcula percentuais utilizados nos indicadores da DRE. */
    /* --------------------------------------------------------- */

    function percentualDRE(valor, base){
        if(!(base > 0)) return '0,0%';

        return (
            valor / base * 100
        )
        .toLocaleString(
            'pt-BR',
            {
                minimumFractionDigits:1,
                maximumFractionDigits:1
            }
        ) + '%';
    }

    /* --------------------------------------------------------- */
    /* dataBRDRE */
    /* Formata data para exibição na DRE. */
    /* --------------------------------------------------------- */

    function dataBRDRE(data){
        if(!data) return '-';

        const partes =
            String(data).split('-');

        if(partes.length !== 3){
            return data;
        }

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    /* --------------------------------------------------------- */
    /* dataISODRE */
    /* Normaliza uma data para formato ISO. */
    /* --------------------------------------------------------- */

    function dataISODRE(data){
        return new Date(
            `${data}T12:00:00`
        );
    }

    /* --------------------------------------------------------- */
    /* isoDRE */
    /* Converte Date para data ISO usada na DRE. */
    /* --------------------------------------------------------- */

    function isoDRE(data){
        return [
            data.getFullYear(),
            String(data.getMonth()+1).padStart(2,'0'),
            String(data.getDate()).padStart(2,'0')
        ].join('-');
    }

    /* --------------------------------------------------------- */
    /* normalizarTipoContaDRE */
    /* Normaliza o texto do tipo de conta para classificação. */
    /* --------------------------------------------------------- */

    function normalizarTipoContaDRE(valor){
        return String(valor || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g,'')
            .trim()
            .toLowerCase();
    }

    /*
        AGRUPAMENTO DO DRE

        Cada grupo abaixo usa SOMENTE os Tipos de Conta
        definidos para ele. Qualquer Tipo de Conta que não
        estiver em nenhum grupo conhecido cai em
        "Outras despesas".
    */
    const tiposDRE = {
        impostos: new Set(['impostos','simples nacional/impostos','simples nacional']),
        pessoal: new Set(['13º salario','13° salario','13 salario','13o salario','decimo terceiro','decimo terceiro salario','salario','salarios','bonificacao/gratificacao','bonificacao','gratificacao','rescisao','rescisoes','comissao','comissoes']),
        administrativo: new Set(['agua e saneamento','alarme/seguranca','alarme e seguranca','alarme','seguranca','aluguel','cartao','contabilidade','energia','energia eletrica','telefone','internet','internet/telefone','telefone/internet','iptu','limpeza','manutencao','limpeza/manutencao','marketing','anuncios','marketing/anuncios','plano de saude','seguro','seguros','software','software/erp','viagens']),
        materiaPrima: new Set(['materia prima/estoque','materia-prima/estoque','materia prima','materia-prima','estoque']),
        veiculos: new Set(['ipva','multa veiculos','multa de veiculos','multas veiculos','licenciamento','licenciamentos','ipva/licenciamento','despesa veiculos','despesas veiculos','despesas de veiculos','despesa de veiculos'])
    };

    /* --------------------------------------------------------- */
    /* categoriaDespesaDRE */
    /* Classifica o tipo de conta na categoria correspondente da DRE. */
    /* --------------------------------------------------------- */

    function categoriaDespesaDRE(item){

        const tipo = relNorm(item.tipoConta).replace(/\s*\/\s*/g,'/');

        if(
            tiposDRE.impostos.has(tipo)
        ){
            return 'Impostos / Deduções';
        }

        if(
            tiposDRE.pessoal.has(tipo)
        ){
            return 'Pessoal e remunerações';
        }

        if(
            tiposDRE.administrativo.has(tipo)
        ){
            return 'Administrativo e serviços';
        }

        if(
            tiposDRE.materiaPrima.has(tipo)
        ){
            return 'Matéria prima';
        }

        if(
            tiposDRE.veiculos.has(tipo)
        ){
            return 'Veículos';
        }

        return 'Outras despesas';
    }

    /* --------------------------------------------------------- */
    /* somarItensDRE */
    /* Soma valores de um conjunto de itens da DRE. */
    /* --------------------------------------------------------- */

    function somarItensDRE(lista){ return relSomar(lista || []); }

    /* --------------------------------------------------------- */
    /* calcularResumoDRE */
    /* Calcula o resumo financeiro do período da DRE. */
    /* --------------------------------------------------------- */

    function calcularResumoDRE(lista){

        /* A soma usa apenas baixas efetivas e exclui compras no cartão.
           Cada saída entra em exatamente um grupo de despesas. */
        const receitas=(lista||[]).filter(x=>relBaixado(x)&&relTipo(x)==='receber'&&!relEhCompraCartao(x));
        const despesas=(lista||[]).filter(x=>relBaixado(x)&&relTipo(x)==='pagar'&&!relEhCompraCartao(x));

        const receitaBruta =
            somarItensDRE(
                receitas
            );

        const itensImpostos = [];
        const itensPessoal = [];
        const itensAdministrativo = [];
        const itensMateriaPrima = [];
        const itensVeiculos = [];
        const itensOutras = [];

        despesas.forEach(item=>{

            const categoria =
                categoriaDespesaDRE(
                    item
                );

            if(
                categoria ===
                'Impostos / Deduções'
            ){
                itensImpostos.push(
                    item
                );
                return;
            }

            if(
                categoria ===
                'Pessoal e remunerações'
            ){
                itensPessoal.push(
                    item
                );
                return;
            }

            if(
                categoria ===
                'Administrativo e serviços'
            ){
                itensAdministrativo.push(
                    item
                );
                return;
            }

            if(
                categoria ===
                'Matéria prima'
            ){
                itensMateriaPrima.push(
                    item
                );
                return;
            }

            if(
                categoria ===
                'Veículos'
            ){
                itensVeiculos.push(
                    item
                );
                return;
            }

            itensOutras.push(
                item
            );
        });

        const impostos =
            somarItensDRE(
                itensImpostos
            );

        const pessoal =
            somarItensDRE(
                itensPessoal
            );

        const administrativo =
            somarItensDRE(
                itensAdministrativo
            );

        const custos =
            somarItensDRE(
                itensMateriaPrima
            );

        const veiculos =
            somarItensDRE(
                itensVeiculos
            );

        const outrasDespesas =
            somarItensDRE(
                itensOutras
            );

        const itensOperacionais = [
            ...itensPessoal,
            ...itensAdministrativo,
            ...itensVeiculos,
            ...itensOutras
        ];

        const despesasOperacionais =
            pessoal
            +
            administrativo
            +
            veiculos
            +
            outrasDespesas;

        const receitaLiquida =
            receitaBruta - impostos;

        const lucroBruto =
            receitaLiquida - custos;

        const resultadoOperacional =
            lucroBruto - despesasOperacionais;

        const lucroLiquido = (relCentavos(receitaBruta)-despesas.reduce((t,x)=>t+relCentavos(x.valor),0))/100;

        const totalSaidas = relSomar(despesas);

        /*
            Ordem fixa de exibição, conforme solicitado.
            Matéria prima fica na linha de custo direto do DRE,
            mas também aparece na Composição das despesas.
        */
        const gruposOrdenados = [
            {
                nome:
                    'Pessoal e remunerações',
                valor:
                    pessoal
            },
            {
                nome:
                    'Administrativo e serviços',
                valor:
                    administrativo
            },
            {
                nome:
                    'Veículos',
                valor:
                    veiculos
            },
            {
                nome:
                    'Outras despesas',
                valor:
                    outrasDespesas
            }
        ];

        return {
            receitas,
            despesas,
            itensImpostos,
            itensPessoal,
            itensAdministrativo,
            itensMateriaPrima,
            itensVeiculos,
            itensOutras,
            itensOperacionais,
            receitaBruta,
            impostos,
            pessoal,
            administrativo,
            custos,
            veiculos,
            outrasDespesas,
            despesasOperacionais,
            receitaLiquida,
            lucroBruto,
            resultadoOperacional,
            lucroLiquido,
            totalSaidas,
            gruposOrdenados
        };
    }

    const resumo =
        calcularResumoDRE(
            dados
        );

    const {
        receitaBruta,
        impostos,
        pessoal,
        administrativo,
        custos,
        veiculos,
        outrasDespesas,
        despesasOperacionais,
        receitaLiquida,
        lucroBruto,
        lucroLiquido,
        totalSaidas,
        gruposOrdenados
    } = resumo;

    const margemBruta =
        receitaLiquida > 0
        ?
        lucroBruto / receitaLiquida * 100
        :
        0;

    const margemLiquida =
        receitaBruta > 0
        ?
        lucroLiquido / receitaBruta * 100
        :
        0;

    const positivo =
        lucroLiquido >= 0;

    const corResultado =
        positivo
        ? '#16a34a'
        : '#dc2626';

    const fundoResultado =
        positivo
        ? '#f0fdf4'
        : '#fef2f2';

    /* ========================================================= */
    /* 16.2 COMPARATIVO COM PERÍODO ANTERIOR                   */
    /* ========================================================= */

    let comparativo = null;

    if(
        inicio
        &&
        fim
        &&
        fim >= inicio
    ){
        const inicioAtual =
            dataISODRE(inicio);

        const fimAtual =
            dataISODRE(fim);

        const duracaoDias =
            Math.round(
                (
                    fimAtual - inicioAtual
                )
                /
                86400000
            ) + 1;

        const fimAnterior =
            new Date(
                inicioAtual
            );

        fimAnterior.setDate(
            fimAnterior.getDate() - 1
        );

        const inicioAnterior =
            new Date(
                fimAnterior
            );

        inicioAnterior.setDate(
            inicioAnterior.getDate()
            -
            duracaoDias
            +
            1
        );

        const inicioAnteriorISO =
            isoDRE(
                inicioAnterior
            );

        const fimAnteriorISO =
            isoDRE(
                fimAnterior
            );

        // O comparativo usa exatamente o mesmo critério da base atual.
        const dadosAnterior = relRealizados(inicioAnteriorISO,fimAnteriorISO);

        const resumoAnterior =
            calcularResumoDRE(
                dadosAnterior
            );

        comparativo = {
            inicio:
                inicioAnteriorISO,
            fim:
                fimAnteriorISO,
            atual:
                resumo,
            anterior:
                resumoAnterior
        };
    }

    /* --------------------------------------------------------- */
    /* variacaoDRE */
    /* Calcula a variação entre período atual e anterior. */
    /* --------------------------------------------------------- */

    function variacaoDRE(
        atual,
        anterior,
        inverso = false
    ){
        if(!(anterior > 0)){
            return {
                texto:'Sem base anterior',
                cor:'#6b7280',
                simbolo:'•'
            };
        }

        const variacao =
            (
                atual - anterior
            )
            /
            anterior
            *
            100;

        const favoravel =
            inverso
            ? variacao <= 0
            : variacao >= 0;

        return {
            texto:
                `${Math.abs(variacao).toLocaleString(
                    'pt-BR',
                    {
                        minimumFractionDigits:1,
                        maximumFractionDigits:1
                    }
                )}%`,
            cor:
                favoravel
                ? '#16a34a'
                : '#dc2626',
            simbolo:
                variacao > 0
                ? '▲'
                : variacao < 0
                ? '▼'
                : '•'
        };
    }

    /* --------------------------------------------------------- */
    /* cardKPIDRE */
    /* Monta um KPI da DRE. */
    /* --------------------------------------------------------- */

    function cardKPIDRE(
        titulo,
        valor,
        subtitulo,
        cor,
        icone
    ){
        return `
        <div style="
            background:#fff;
            border:1px solid #e5e7eb;
            border-radius:16px;
            padding:18px;
            min-height:118px;
            box-shadow:0 6px 18px rgba(15,23,42,.05);
            page-break-inside:avoid;
        ">
            <div style="
                display:flex;
                align-items:flex-start;
                justify-content:space-between;
                gap:12px;
            ">
                <div>
                    <div style="
                        font-size:11px;
                        font-weight:800;
                        letter-spacing:.08em;
                        text-transform:uppercase;
                        color:#6b7280;
                    ">
                        ${titulo}
                    </div>

                    <div style="
                        margin-top:8px;
                        font-size:24px;
                        font-weight:900;
                        color:${cor};
                        line-height:1.15;
                    ">
                        ${valor}
                    </div>
                </div>

                <div style="
                    width:40px;
                    height:40px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    border-radius:12px;
                    background:#f8fafc;
                    font-size:20px;
                ">
                    ${icone}
                </div>
            </div>

            <div style="
                margin-top:10px;
                color:#94a3b8;
                font-size:11px;
                line-height:1.4;
            ">
                ${subtitulo}
            </div>
        </div>
        `;
    }

    /* --------------------------------------------------------- */
    /* linhaDRE */
    /* Monta uma linha detalhada do demonstrativo. */
    /* --------------------------------------------------------- */

    function linhaDRE(
        titulo,
        valor,
        opcoes = {}
    ){
        const destaque =
            !!opcoes.destaque;

        const principal =
            !!opcoes.principal;

        const negativo =
            !!opcoes.negativo;

        const indent =
            Number(opcoes.indent || 0);

        const cor =
            opcoes.cor
            ||
            (
                negativo
                ? '#b91c1c'
                : '#0f172a'
            );

        return `
        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:15px;
            padding:${principal ? '15px 18px' : '11px 18px'};
            padding-left:${18 + indent}px;
            border-top:${destaque || principal ? '1px solid #dbe2ea' : '1px solid #f1f5f9'};
            background:${principal ? '#f8fafc' : destaque ? '#fbfdff' : '#fff'};
            font-size:${principal ? '14px' : '12.5px'};
            font-weight:${principal ? '900' : destaque ? '800' : '500'};
        ">
            <span style="
                color:${principal ? '#111827' : '#475569'};
            ">
                ${titulo}
            </span>

            <strong style="
                white-space:nowrap;
                color:${cor};
                font-size:${principal ? '15px' : '13px'};
            ">
                ${formatarMoeda(valor)}
            </strong>
        </div>
        `;
    }

    /* --------------------------------------------------------- */
    /* barraIndicadorDRE */
    /* Monta a barra visual de indicador da DRE. */
    /* --------------------------------------------------------- */

    function barraIndicadorDRE(
        titulo,
        valor,
        percentual,
        cor
    ){
        const largura =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(percentual) || 0
                )
            );

        return `
        <div style="margin-bottom:15px;">
            <div style="
                display:flex;
                justify-content:space-between;
                gap:15px;
                margin-bottom:6px;
                font-size:12px;
            ">
                <span style="color:#475569;font-weight:700;">
                    ${titulo}
                </span>

                <strong style="color:#0f172a;">
                    ${formatarMoeda(valor)}
                </strong>
            </div>

            <div style="
                height:8px;
                background:#eef2f7;
                border-radius:999px;
                overflow:hidden;
            ">
                <div style="
                    height:100%;
                    width:${largura}%;
                    background:${cor};
                    border-radius:999px;
                "></div>
            </div>
        </div>
        `;
    }

    /* --------------------------------------------------------- */
    /* cardComparativoDRE */
    /* Monta um card do comparativo de períodos. */
    /* --------------------------------------------------------- */

    function cardComparativoDRE(
        titulo,
        atual,
        anterior,
        inverso = false
    ){
        const v =
            variacaoDRE(
                atual,
                anterior,
                inverso
            );

        return `
        <div style="
            border:1px solid #e5e7eb;
            border-radius:14px;
            padding:14px;
            background:#fff;
        ">
            <div style="
                color:#64748b;
                font-size:11px;
                font-weight:800;
                text-transform:uppercase;
                letter-spacing:.05em;
            ">
                ${titulo}
            </div>

            <div style="
                font-size:19px;
                font-weight:900;
                color:#111827;
                margin-top:6px;
            ">
                ${formatarMoeda(atual)}
            </div>
            <div style="font-size:11px;color:#64748b;margin-top:4px">Anterior: ${formatarMoeda(anterior)}</div>

            <div style="
                margin-top:6px;
                font-size:11px;
                color:${v.cor};
                font-weight:800;
            ">
                ${v.simbolo} ${v.texto}
                <span style="color:#94a3b8;font-weight:500;">
                    vs. período anterior
                </span>
            </div>
        </div>
        `;
    }

    const maiorGrupo =
        [{nome:'Impostos / Deduções',valor:impostos},{nome:'Matéria prima',valor:custos},...gruposOrdenados]
        .slice()
        .sort(
            (a,b)=>
                b.valor - a.valor
        )
        [0]
        ||
        null;

    const consumoReceita =
        receitaBruta > 0
        ? totalSaidas / receitaBruta * 100
        : 0;

    let analise = '';

    if(!(receitaBruta > 0) && !(totalSaidas > 0)){
        analise = `
            Não existem movimentações recebidas ou pagas
            no período selecionado para compor o DRE.
        `;
    }
    else if(positivo){
        analise = `
            O período encerrou com
            <strong style="color:#15803d;">
                resultado positivo de ${formatarMoeda(lucroLiquido)}
            </strong>,
            equivalente a uma margem líquida de
            <strong>${margemLiquida.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})}%</strong>.
            ${
                maiorGrupo
                ?
                `O maior grupo de despesas foi
                <strong>${escDRE(maiorGrupo.nome)}</strong>,
                totalizando
                <strong>${formatarMoeda(maiorGrupo.valor)}</strong>.`
                :
                ''
            }
        `;
    }
    else{
        analise = `
            O período encerrou com
            <strong style="color:#b91c1c;">
                resultado negativo de ${formatarMoeda(Math.abs(lucroLiquido))}
            </strong>.
            As saídas consumiram
            <strong>${consumoReceita.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})}%</strong>
            da receita bruta registrada no período.
            ${
                maiorGrupo
                ?
                `O maior grupo de despesas foi
                <strong>${escDRE(maiorGrupo.nome)}</strong>.`
                :
                ''
            }
        `;
    }

    let html =
        getCabecalhoRelatorio(
            'DRE GERENCIAL'
        ) + relAvisoBaixas();

    html += `

    <div style="
        background:linear-gradient(135deg,#111827 0%,#1f2937 100%);
        color:#fff;
        border-radius:18px;
        padding:20px 22px;
        margin-bottom:18px;
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:18px;
        flex-wrap:wrap;
        box-shadow:0 10px 30px rgba(15,23,42,.14);
        page-break-inside:avoid;
    ">
        <div>
            <div style="
                font-size:11px;
                text-transform:uppercase;
                letter-spacing:.12em;
                color:#cbd5e1;
                font-weight:800;
            ">
                Visão executiva
            </div>

            <div style="
                font-size:22px;
                font-weight:900;
                margin-top:5px;
            ">
                Demonstrativo de Resultado
            </div>

            <div style="
                margin-top:6px;
                font-size:12px;
                color:#cbd5e1;
            ">
                ${
                    inicio || fim
                    ?
                    `Período: ${dataBRDRE(inicio)} até ${dataBRDRE(fim)}`
                    :
                    'Período selecionado no filtro'
                }
                • Regime gerencial por caixa
            </div>
        </div>

        <div style="
            padding:10px 14px;
            border-radius:999px;
            background:${positivo ? 'rgba(22,163,74,.18)' : 'rgba(220,38,38,.18)'};
            color:${positivo ? '#bbf7d0' : '#fecaca'};
            border:1px solid ${positivo ? 'rgba(134,239,172,.3)' : 'rgba(252,165,165,.3)'};
            font-size:12px;
            font-weight:900;
        ">
            ${positivo ? '▲ RESULTADO POSITIVO' : '▼ RESULTADO NEGATIVO'}
        </div>
    </div>

    <div style="
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(210px,1fr));
        gap:12px;
        margin-bottom:18px;
    ">
        ${cardKPIDRE('Total recebido',formatarMoeda(receitaBruta),'Baixas de recebimento','#15803d','💰')}
        ${cardKPIDRE('Total pago',formatarMoeda(totalSaidas),'Baixas de pagamento, sem compras no cartão','#dc2626','💳')}
        ${cardKPIDRE(positivo?'Lucro líquido':'Prejuízo líquido',formatarMoeda(lucroLiquido),'Recebido menos pago',corResultado,positivo?'✅':'⚠️')}
    </div>

    <!-- Estrutura gerencial: composição das despesas, sem duplicar categorias. -->
    <div style="background:#fff;border:1px solid #e5e7eb;border-radius:18px;padding:18px;margin-bottom:18px;">
        <div style="font-size:17px;font-weight:900;margin-bottom:12px;">Composição das despesas — Estrutura do DRE</div>
        ${[
            ['Impostos / Deduções',impostos,resumo.itensImpostos],
            ['Pessoal e remunerações',pessoal,resumo.itensPessoal],
            ['Administrativo e serviços',administrativo,resumo.itensAdministrativo],
            ['Matéria prima',custos,resumo.itensMateriaPrima],
            ['Veículos',veiculos,resumo.itensVeiculos],
            ['Outras despesas',outrasDespesas,resumo.itensOutras]
        ].map(([nome,valor,itens])=>{
            const porTipo=new Map();
            itens.forEach(x=>{const k=String(x.tipoConta||'Sem classificação').trim();porTipo.set(k,(porTipo.get(k)||0)+relCentavos(x.valor));});
            return `<div style="padding:10px 0;border-bottom:1px solid #e5e7eb;break-inside:avoid;">
                <div style="display:flex;justify-content:space-between;gap:12px;font-weight:800;"><span>${escDRE(nome)}</span><span style="color:#dc2626;white-space:nowrap">${formatarMoeda(valor)}</span></div>
                <div style="height:6px;background:#f1f5f9;border-radius:5px;margin:7px 0"><div style="height:6px;background:#dc2626;border-radius:5px;width:${totalSaidas>0?Math.max(0,Math.min(100,valor/totalSaidas*100)):0}%"></div></div>
                <div style="font-size:11px;color:#64748b">${percentualDRE(valor,totalSaidas)} das despesas</div>
                ${[...porTipo.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR')).map(([tipo,centavos])=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;font-size:12px;color:#475569"><span>${escDRE(tipo)}</span><span style="white-space:nowrap">${formatarMoeda(centavos/100)}</span></div>`).join('')}
            </div>`;
        }).join('')}
        <div style="display:flex;justify-content:space-between;gap:12px;font-weight:900;padding-top:12px;color:#dc2626;">TOTAL PAGO <span>${formatarMoeda(totalSaidas)}</span></div>
    </div>

    ${
        comparativo
        ?
        `
        <div style="
            background:#f8fafc;
            border:1px solid #e2e8f0;
            border-radius:18px;
            padding:18px;
            margin-bottom:18px;
            page-break-inside:avoid;
        ">
            <div style="
                display:flex;
                justify-content:space-between;
                align-items:flex-end;
                gap:15px;
                flex-wrap:wrap;
                margin-bottom:14px;
            ">
                <div>
                    <div style="font-size:15px;font-weight:900;color:#111827;">
                        Comparativo com período anterior
                    </div>
                    <div style="font-size:11px;color:#64748b;margin-top:3px;">
                        ${dataBRDRE(comparativo.inicio)} até ${dataBRDRE(comparativo.fim)}
                    </div>
                </div>

                <div style="font-size:10px;color:#94a3b8;">
                    Mesmo número de dias do período selecionado
                </div>
            </div>

            <div style="
                display:grid;
                grid-template-columns:repeat(auto-fit,minmax(190px,1fr));
                gap:10px;
            ">
                ${cardComparativoDRE(
                    'Receita Bruta',
                    comparativo.atual.receitaBruta,
                    comparativo.anterior.receitaBruta
                )}

                ${cardComparativoDRE(
                    'Custos + Despesas',
                    comparativo.atual.totalSaidas,
                    comparativo.anterior.totalSaidas,
                    true
                )}

                ${cardComparativoDRE(
                    'Lucro Líquido',
                    comparativo.atual.lucroLiquido,
                    comparativo.anterior.lucroLiquido
                )}
            </div>
        </div>
        `
        :
        ''
    }

    <div style="
        background:${fundoResultado};
        border:1px solid ${positivo ? '#bbf7d0' : '#fecaca'};
        border-radius:18px;
        padding:18px;
        margin-bottom:18px;
        page-break-inside:avoid;
    ">
        <div style="
            display:flex;
            align-items:center;
            gap:9px;
            margin-bottom:10px;
        ">
            <div style="font-size:20px;">
                ${positivo ? '💡' : '🔎'}
            </div>
            <div style="font-size:14px;font-weight:900;color:#111827;">
                Análise do período
            </div>
        </div>

        <div style="
            font-size:12.5px;
            line-height:1.7;
            color:#475569;
        ">
            ${analise}
        </div>

        <div style="
            margin-top:14px;
            padding-top:12px;
            border-top:1px solid ${positivo ? '#bbf7d0' : '#fecaca'};
            display:grid;
            grid-template-columns:1fr 1fr;
            gap:10px;
        ">
            <div>
                <div style="font-size:9.5px;color:#94a3b8;font-weight:800;">
                    TOTAL DE SAÍDAS
                </div>
                <div style="font-size:14px;font-weight:900;color:#111827;margin-top:3px;">
                    ${formatarMoeda(totalSaidas)}
                </div>
            </div>

            <div>
                <div style="font-size:9.5px;color:#94a3b8;font-weight:800;">
                    SAÍDAS / RECEITA
                </div>
                <div style="font-size:14px;font-weight:900;color:#111827;margin-top:3px;">
                    ${percentualDRE(totalSaidas,receitaBruta)}
                </div>
            </div>
        </div>
    </div>

    <!-- Observação fixa removida conforme solicitado; cálculos preservados. -->


    <div style="
        display:flex;
        justify-content:flex-end;
        margin-top:15px;
        page-break-inside:avoid;
    ">
        <button
            class="btn-action"
            onclick="imprimirRelatorio()"
            style="
                padding:10px 18px;
                font-weight:800;
            "
        >
            🖨 IMPRIMIR DRE
        </button>
    </div>

    <div style="
        margin-top:10px;
        page-break-inside:avoid;
    ">
        ${getRodapeRelatorio()}
    </div>

    `;

    document.getElementById(
        'resultado-relatorio'
    ).innerHTML = html;

};


/* ========================================================= */
/* 17. LOGO DO RELATÓRIO                                   */
/* ========================================================= */

/* --------------------------------------------------------- */
/* logoRelatorio */
/* Retorna o bloco da logo utilizado nos relatórios. */
/* --------------------------------------------------------- */

window.logoRelatorio = function(){

    return `

<img
    src="${window.logoBase64 || 'logo.png'}"
    style="
        width:95px;
        height:auto;
        object-fit:contain;
    "
>

`;

};
/* ========================================================= */
/* 18. CABEÇALHO PROFISSIONAL                              */
/* ========================================================= */

window.getCabecalhoRelatorio =
function(titulo, forcarCompacto = false){

    const mesProjecao=document.getElementById('relatorio-mes-projecao')?.value;
    const inicio=mesProjecao?mesProjecao+'-01':document.getElementById('relatorio-inicio')?.value||'-';
    const fim=mesProjecao?mesProjecao+'-'+new Date(+mesProjecao.slice(0,4),+mesProjecao.slice(5),0).getDate():document.getElementById('relatorio-fim')?.value||'-';

    return `

<div id="print-area">

<div class="report-container${(forcarCompacto || !/^DRE\b/i.test(titulo)) ? ' rel-financeiro-compacto' : ''}${['FLUXO DE CAIXA','CONTAS A PAGAR','CONTAS A RECEBER','CONTAS PAGAS','CONTAS RECEBIDAS'].includes(titulo) ? ' rel-tabela-quatro' : ''}">

    <div class="report-header">

        <div class="report-header-left">

            ${logoRelatorio()}

        </div>

        <div class="report-header-right">

            <div class="report-title">

                ${titulo}

            </div>

            <div class="report-meta">

                <div>

                    <strong>Período:</strong>

                    ${inicio} até ${fim}

                </div>

                <div>

                    <strong>Gerado em:</strong>

                    ${new Date()
                        .toLocaleString(
                            'pt-BR'
                        )}

                </div>

            </div>

        </div>

    </div>

`;
};

/* ========================================================= */
/* 19. RODAPÉ PROFISSIONAL                                 */
/* ========================================================= */

/* --------------------------------------------------------- */
/* getRodapeRelatorio */
/* Monta o rodapé profissional dos relatórios. */
/* --------------------------------------------------------- */

window.getRodapeRelatorio =
function(){

    return `

<div class="report-footer">

    <div class="assinatura-box">

        <div class="assinatura-line"></div>

        <div class="assinatura-text">

            Responsável

        </div>

    </div>

    <div class="assinatura-box">

        <div class="assinatura-line"></div>

        <div class="assinatura-text">

            Diretoria / Gestão

        </div>

    </div>

</div>

</div>

</div>
`;
};
/* ========================================================= */
/* 20. IMPRESSÃO PROFISSIONAL                              */
/* ========================================================= */

/* --------------------------------------------------------- */
/* imprimirRelatorio */
/* Imprime o relatório gerado. */
/* --------------------------------------------------------- */

window.imprimirRelatorio =
async function(){


    try{

        window.logoBase64 =
            await window.api.getLogoPath();

    }

    catch(e){

        console.error(
            'Erro carregando logo:',
            e
        );

    }


    const areaOriginal = document.getElementById('print-area');
    const copiaImpressao = areaOriginal?.cloneNode(true);
    if(copiaImpressao){
        copiaImpressao.querySelectorAll('tr.rel-selecionavel').forEach(tr=>{
            if(!tr.querySelector('input.rel-marcar')?.checked)tr.remove();
            else tr.querySelector('input.rel-marcar')?.closest('td')?.remove();
        });
        if(areaOriginal?.querySelector('input.rel-marcar')){
            copiaImpressao.querySelectorAll('thead tr').forEach(tr=>tr.querySelector('th')?.remove());
        }
        copiaImpressao.querySelectorAll('.rel-controle-selecao').forEach(x=>x.remove());
        const totalArea=copiaImpressao.querySelector('#rel-kpi-total .report-card > div:last-child');
        if(totalArea && areaOriginal?.querySelector('.rel-marcar')){
            const soma=[...areaOriginal.querySelectorAll('tr.rel-selecionavel')].filter(tr=>tr.querySelector('.rel-marcar')?.checked).reduce((n,tr)=>n+relCentavos(tr.dataset.valor),0)/100;
            totalArea.textContent=relMoeda(soma);
            const qtd=copiaImpressao.querySelector('#rel-kpi-quantidade .report-card > div:last-child');
            if(qtd)qtd.textContent=String(copiaImpressao.querySelectorAll('tr.rel-selecionavel').length);
        }
    }
    // Identifica apenas os dois relatórios de contas em aberto na cópia de impressão.
    const tituloImpressao = copiaImpressao?.querySelector('.report-title')?.textContent.trim();
    if (['CONTAS A PAGAR', 'CONTAS A RECEBER'].includes(tituloImpressao)) {
        copiaImpressao.querySelector('.report-container')?.classList.add('rel-contas-abertas');
    }
    const conteudo = copiaImpressao?.innerHTML;

    if(!conteudo) return;

const conteudoCorrigido =
    window.logoBase64
        ? conteudo.replace(
            /src=(["'])logo\.png\1/gi,
            `src="${window.logoBase64}"`
        )
        : conteudo;
    // Margens menores para relatórios compactos; DRE conserva suas margens.
    // A classe permanece na cópia usada para imprimir pelo Chrome.
    const impressaoCompacta = !!copiaImpressao?.querySelector('.rel-financeiro-compacto');

    /* ========================================================= */
    /* 21. FINALIZAÇÃO DO HTML DOS RELATÓRIOS                  */
    /* ========================================================= */

    const html = `

<html>

<head>

<title>

Relatório

</title>

<style>

${document.getElementById(
'css-relatorios'
)?.innerHTML}

body{

    background:#f3f4f6;

    padding:35px;

}

#print-area{

    background:#fff;

    border-radius:22px;

    padding:45px;

    box-shadow:
        0 15px 45px
        rgba(
            0,
            0,
            0,
            .10
        );

}

table{

    width:100%;

    border-collapse:collapse;

}

thead{

    background:#111827;

}

thead th{

    color:#fff;

    padding:16px;

    font-size:13px;

    text-transform:uppercase;

    letter-spacing:.6px;

}

tbody td{

    padding:16px;

    border-bottom:
        1px solid #e5e7eb;

}

tbody tr:nth-child(even){

    background:#f9fafb;

}

@page{

    size:A4;

    margin:${impressaoCompacta ? '9mm' : '15mm'};

}

@media print{

    body{

        background:#fff;

        padding:0;

    }

    #print-area{
        box-shadow:none;
        padding:0;
        width:100% !important;
        min-width:0 !important;
        max-width:100% !important;
    }
    /* Ajuste apenas na impressão: todas as colunas cabem na largura útil do A4. */
    *, *::before, *::after { box-sizing:border-box; }
    .report-container { padding:0 !important; min-width:0 !important; max-width:100% !important; overflow:visible !important; }
    table { table-layout:fixed !important; width:100% !important; min-width:0 !important; max-width:100% !important; }
    th, td { padding:8px 5px !important; font-size:10px !important; white-space:normal !important; overflow-wrap:anywhere; min-width:0 !important; }
    tr { break-inside:avoid; }
    thead { display:table-header-group; }
    .report-header { gap:10px !important; }
    .report-title { font-size:24px !important; }
    button { display:none !important; }
    /* Legibilidade exclusiva de Contas a Pagar e Contas a Receber.
       Mantém margens, espaçamentos e demais relatórios intactos. */
    #print-area .rel-contas-abertas th,
    #print-area .rel-contas-abertas td { font-size:14px !important; }
    #print-area .rel-contas-abertas th { font-size:14px !important; }
    #print-area .rel-contas-abertas .report-title { font-size:23px !important; }
    #print-area .rel-contas-abertas .report-meta { font-size:13px !important; }
    #print-area .rel-contas-abertas .report-card > div:first-child { font-size:14px !important; }
    #print-area .rel-contas-abertas .report-card > div:last-child { font-size:20px !important; }
    #print-area .rel-contas-abertas .assinatura-text { font-size:13px !important; }


}

</style>

</head>

<body>

<div id="print-area">

${conteudoCorrigido}

</div>

<script>

window.onload=()=>{

    setTimeout(()=>{

        window.print();

    },700);

};

</script>

</body>

</html>

`;

    try{

        await window.api
        .imprimirHTML(
            html
        );

    }

    catch(e){

        console.error(

            'Erro impressão:',

            e

        );

    }

};
/* ========================================================= */
/* 22. CSS GLOBAL DOS RELATÓRIOS                           */
/* ========================================================= */

window.addEventListener(
'load',
()=>{

    if(
        document.getElementById(
            'css-relatorios'
        )
    ) return;

    const style =
        document.createElement(
            'style'
        );

    style.id =
        'css-relatorios';

    style.innerHTML = `

/* ========================================================= */
/* 22.1 BASE DO CSS                                        */
/* ========================================================= */

body{

    font-family:
        Inter,
        Arial,
        sans-serif;

    background:#f4f6f9;

    color:#111827;

    -webkit-print-color-adjust:exact !important;

    print-color-adjust:exact !important;
}

/* ========================================================= */
/* 22.2 ÁREA DO RELATÓRIO                                  */
/* ========================================================= */

.report-container{

    background:#ffffff;

    border-radius:22px;

    padding:45px;

    box-shadow:
        0 12px 35px
        rgba(
            0,
            0,
            0,
            .08
        );

    overflow:hidden;
}

/* ========================================================= */
/* 22.3 CABEÇALHO VISUAL                                   */
/* ========================================================= */

.report-header{

    display:flex;

    justify-content:
        space-between;

    align-items:flex-start;

    gap:30px;

    padding-bottom:30px;

    margin-bottom:35px;

    border-bottom:
        2px solid #e5e7eb;
}

.report-title{

    font-size:34px;

    font-weight:800;

    color:#111827;

    margin-bottom:12px;
}

.report-meta{

    display:flex;

    flex-direction:column;

    gap:8px;

    color:#6b7280;

    font-size:14px;
}

/* ========================================================= */
/* 22.4 TARJAS E SEÇÕES                                    */
/* ========================================================= */

.report-section-title{

    background:#111827;

    color:#ffffff;

    padding:18px 24px;

    border-radius:16px;

    font-size:20px;

    font-weight:700;

    margin-bottom:24px;
}

/* ========================================================= */
/* 22.5 TABELAS                                            */
/* ========================================================= */

#print-area table{

    width:100%;

    border-collapse:collapse;

    border-radius:18px;

    overflow:hidden;

    margin-top:25px;

    background:#fff;
}

#print-area thead{

    background:#111827;
}

#print-area th{

    background:#111827 !important;

    color:#ffffff !important;

    padding:16px;

    font-size:14px;

    font-weight:700;

    text-align:left;
}

#print-area td{

    padding:15px;

    border-bottom:
        1px solid #e5e7eb;

    font-size:14px;
}

#print-area tbody tr:nth-child(even){

    background:#f8fafc !important;
}

#print-area tbody tr:hover{

    background:#eef2ff;
}

/* ========================================================= */
/* 22.6 CARDS                                              */
/* ========================================================= */

.report-card{

    background:#ffffff;

    border:
        1px solid #e5e7eb;

    border-radius:20px;

    padding:24px;

    box-shadow:
        0 8px 25px
        rgba(
            0,
            0,
            0,
            .06
        );
}

/* ========================================================= */
/* 22.7 TOTAIS                                             */
/* ========================================================= */

.report-total{

    background:#111827;

    color:#ffffff;

    padding:22px;

    border-radius:18px;

    font-size:22px;

    font-weight:800;

    text-align:right;

    margin-top:30px;
}

/* ========================================================= */
/* 22.8 RODAPÉ                                             */
/* ========================================================= */

.report-footer{

    display:flex;

    justify-content:
        space-between;

    gap:70px;

    margin-top:100px;
}

.assinatura-box{

    flex:1;

    text-align:center;
}

.assinatura-line{

    border-top:
        2px solid #111827;

    margin-bottom:10px;
}

.assinatura-text{

    font-size:14px;

    color:#4b5563;
}

/* ========================================================= */
/* 22.9 BOTÕES                                             */
/* ========================================================= */

.report-print-btn{

    background:#111827;

    color:#fff;

    border:none;

    border-radius:12px;

    padding:12px 22px;

    font-weight:700;

    cursor:pointer;
}

/* ========================================================= */
/* 22.10 REGRAS DE IMPRESSÃO                               */
/* ========================================================= */

@media print{

    *{

        -webkit-print-color-adjust:
            exact !important;

        print-color-adjust:
            exact !important;
    }

    button{

        display:none!important;
    }

    body{

        background:#ffffff!important;
    }

    .report-container{

        box-shadow:none!important;

        padding:0!important;
    }

    .report-section-title{

        background:#111827!important;

        color:#ffffff!important;
    }

    .report-total{

        background:#111827!important;

        color:#ffffff!important;
    }

    table thead{

        background:#111827!important;
    }

    th{

        background:#111827!important;

        color:#ffffff!important;
    }

    tbody tr:nth-child(even){

        background:#f8fafc!important;
    }

}


/* ========================================================= */
/* 22.11 RELATÓRIOS FINANCEIROS COMPACTOS                     */
/* ========================================================= */
/*
    Aplica-se aos relatórios em geral, exceto ao DRE.
    Não altera dados, filtros, ordenação, seleção ou cálculos.
    Relatórios específicos preservam suas colunas próprias.
    A impressão aproveita a largura útil da folha, com linhas
    menores, cabeçalho repetido e sem espaços de botões vazios.
*/

#print-area .rel-financeiro-compacto {
    padding: 18px;
    border-radius: 12px;
}

#print-area .rel-financeiro-compacto .report-header {
    align-items: center;
    gap: 14px;
    padding-bottom: 8px;
    margin-bottom: 10px;
}

#print-area .rel-financeiro-compacto .report-header-left img {
    width: 65px !important;
    max-height: 52px;
    object-fit: contain;
}

#print-area .rel-financeiro-compacto .report-title {
    font-size: 21px;
    margin-bottom: 3px;
}

#print-area .rel-financeiro-compacto .report-meta {
    gap: 2px;
    font-size: 11px;
}

#print-area .rel-financeiro-compacto .rel-financeiro-kpis {
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) !important;
    gap: 8px !important;
    margin-bottom: 10px !important;
}

#print-area .rel-financeiro-compacto .report-card {
    padding: 7px 11px;
    border-radius: 6px;
    box-shadow: none;
}

#print-area .rel-financeiro-compacto .report-card > div:first-child {
    font-size: 10px !important;
    margin-bottom: 2px !important;
}

#print-area .rel-financeiro-compacto .report-card > div:last-child {
    font-size: 20px !important;
    line-height: 1.15;
}

/* O invólucro da tabela não deve recortar linhas entre páginas. */
#print-area .rel-financeiro-compacto > div:has(> table) {
    border-radius: 4px !important;
    overflow: visible !important;
}

#print-area .rel-financeiro-compacto table {
    margin-top: 0;
    border-radius: 0;
    overflow: visible;
    table-layout: fixed;
}

#print-area .rel-financeiro-compacto th,
#print-area .rel-financeiro-compacto td {
    padding: 4px 6px;
    font-size: 12px;
    line-height: 1.2;
    vertical-align: middle;
    overflow-wrap: anywhere;
    white-space: normal;
}

/* Descrição ocupa a maior parte da tabela; datas e valores ficam
   alinhados e legíveis. A coluna de seleção é removida na impressão. */
#print-area .rel-financeiro-compacto th { width: auto; }
/* Distribuição das quatro colunas financeiras. A seleção extra
   aparece somente na tela e é retirada da cópia de impressão. */
#print-area .rel-tabela-quatro th:nth-last-child(4) { width: 17%; }
#print-area .rel-tabela-quatro th:nth-last-child(3) { width: 36%; }
#print-area .rel-tabela-quatro th:nth-last-child(2) { width: 30%; }
#print-area .rel-tabela-quatro th:last-child { width: 17%; }
#print-area .rel-tabela-quatro table:has(.rel-marcar) th:first-child { width: 9%; }
#print-area .rel-tabela-quatro table:has(.rel-marcar) th:nth-last-child(3) { width: 30%; }
#print-area .rel-tabela-quatro table:has(.rel-marcar) th:nth-last-child(2) { width: 27%; }
#print-area .rel-financeiro-compacto .rel-kpis-tres { grid-template-columns: repeat(3,minmax(0,1fr)) !important; }
#print-area .rel-financeiro-compacto .rel-subtitulo-compacto { padding: 6px 10px !important; margin-top: 12px !important; margin-bottom: 5px !important; gap: 5px !important; }
#print-area .rel-financeiro-compacto .rel-subtitulo-compacto div { font-size: 12px !important; }
#print-area .rel-financeiro-compacto > div:has(> .report-card) { gap: 8px !important; margin: 8px 0 !important; }

/* Separação discreta e mais visível entre lançamentos, sem aumentar
   a fonte nem voltar ao espaçamento excessivo da versão original. */
#print-area .rel-financeiro-compacto tbody td {
    border-bottom: 1px solid #94a3b8 !important;
    padding-top: 6px;
    padding-bottom: 6px;
}

#print-area .rel-financeiro-compacto th:last-child,
#print-area .rel-financeiro-compacto td:last-child:not([colspan]) {
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
}

#print-area .rel-financeiro-compacto .rel-financeiro-acoes {
    margin-top: 10px !important;
}

#print-area .rel-financeiro-compacto .report-footer {
    /* Reserva espaco para assinatura manual sem ampliar o cabecalho. */
    margin-top: 48px;
    gap: 30px;
}

@media print {
    /* Mantém o tamanho de letra de impressão anterior (10px).
       A economia de papel vem principalmente do espaçamento. */
    #print-area .rel-financeiro-compacto {
        padding: 0 !important;
        overflow: visible !important;
        box-shadow: none !important;
        border-radius: 0;
    }

    #print-area .rel-financeiro-compacto .report-header {
        gap: 10px !important;
        margin-bottom: 6px;
        padding-bottom: 5px;
        break-inside: avoid;
    }

    #print-area .rel-financeiro-compacto .report-header-left img {
        width: 52px !important;
        max-height: 38px;
    }

    #print-area .rel-financeiro-compacto .report-title {
        font-size: 16px !important;
        margin-bottom: 1px;
    }

    #print-area .rel-financeiro-compacto .report-meta {
        font-size: 10px;
        gap: 1px;
    }

    #print-area .rel-financeiro-compacto .rel-financeiro-kpis {
        gap: 6px !important;
        margin-bottom: 6px !important;
        break-inside: avoid;
    }

    #print-area .rel-financeiro-compacto .report-card {
        padding: 4px 8px;
    }

    #print-area .rel-financeiro-compacto .report-card > div:last-child {
        font-size: 15px !important;
    }

    #print-area .rel-financeiro-compacto th,
    #print-area .rel-financeiro-compacto td {
        padding: 4px 5px !important;
        font-size: 10px !important;
        line-height: 1.15;
    }

    #print-area .rel-financeiro-compacto td[colspan] {
        padding: 6px !important;
    }

    #print-area .rel-financeiro-compacto th {
        letter-spacing: 0;
    }

    #print-area .rel-financeiro-compacto td:last-child:not([colspan]) {
        white-space: nowrap !important;
    }

    #print-area .rel-financeiro-compacto thead {
        display: table-header-group;
    }

    #print-area .rel-financeiro-compacto tr {
        break-inside: avoid;
        page-break-inside: avoid;
    }

    #print-area .rel-financeiro-compacto .rel-financeiro-acoes {
        display: none !important;
    }

    #print-area .rel-financeiro-compacto .report-footer {
        /* Espaco para assinar a mao; mantem as assinaturas juntas. */
        margin-top: 0;
        padding-top: 42px;
        gap: 30px;
        break-inside: avoid;
        page-break-inside: avoid;
    }

    #print-area .rel-financeiro-compacto .assinatura-line {
        margin-bottom: 3px;
    }

    #print-area .rel-financeiro-compacto .assinatura-text {
        font-size: 10px;
    }
}

`;

    document.head.appendChild(
        style
    );

});

/* ========================================================= */
/* 23. MENU / ATALHO DE RELATÓRIOS                         */
/* ========================================================= */

if(

    !window.pages.relatorios

){

    registerPage(

        'relatorios',

        renderRelatorios
    );
}

/* ========================================================= */
/* 24. NAVEGAÇÃO DO MENU                                   */
/* ========================================================= */

/* --------------------------------------------------------- */
/* irRelatorios */
/* Retorna para a tela principal de relatórios. */
/* --------------------------------------------------------- */

window.irRelatorios = function(){

    navigate(
        'relatorios'
    );
};

/* ========================================================= */
/* 25. REGISTRAR PÁGINA NO SISTEMA                         */
/* ========================================================= */

registerPage(
    'relatorios',
    renderRelatorios
);
window.relMarcarTodos=function(marcar){document.querySelectorAll('#resultado-relatorio input.rel-marcar').forEach(x=>x.checked=marcar);relAtualizarSelecao();};
window.relAtualizarSelecao=function(){
    const linhas=[...document.querySelectorAll('#resultado-relatorio tr.rel-selecionavel')];
    const selecionadas=linhas.filter(x=>x.querySelector('input.rel-marcar')?.checked);
    const total=selecionadas.reduce((s,x)=>s+relCentavos(x.dataset.valor),0)/100;
    const quantidade=selecionadas.length;
    const rodape=document.getElementById('rel-total-selecionado');
    if(rodape)rodape.textContent=`Selecionados: ${quantidade} lançamento(s) — ${relMoeda(total)}`;
    const valorTopo=document.querySelector('#rel-kpi-total .report-card > div:last-child');
    if(valorTopo)valorTopo.textContent=relMoeda(total);
    const quantidadeTopo=document.querySelector('#rel-kpi-quantidade .report-card > div:last-child');
    if(quantidadeTopo)quantidadeTopo.textContent=String(quantidade);
};

/* Relatório independente: filtros opcionais, por vencimento, sem alterar outros relatórios. */
window.gerarRelatorioComissoes=function(){
    const [inicio,fim]=relLimites();
    const filtro=document.getElementById('relatorio-comissionado')?.value||'';
    const lista=Array.isArray(db.comissionados)?db.comissionados:[];
    const dados=relFinanceiro().filter(l=>relTipo(l)==='pagar'&&relNorm(l.tipoConta)==='comissao'
        &&(!inicio&&!fim||relDentro(l.vencimento,inicio,fim))
        &&(!filtro||(filtro==='__sem_vinculo__'?!l.comissionadoId:String(l.comissionadoId||'')===filtro)))
        .sort((a,b)=>String(a.vencimento||'').localeCompare(String(b.vencimento||'')));
    const nome=l=>lista.find(c=>String(c.id)===String(l.comissionadoId||''))?.nome||(l.comissionadoId?l.nome||'Cadastro indisponível':(l.nome?l.nome+' (sem vínculo)':'Sem comissionado vinculado'));
    const selecionado=lista.find(c=>String(c.id)===filtro);
    relFinalizar('RELATÓRIO DE COMISSÕES',[
        ['COMISSIONADO',relEsc(selecionado?.nome||(filtro==='__sem_vinculo__'?'Sem vínculo':'Todos'))],
        ['TOTAL',relMoeda(relSomar(dados))]
    ],['Vencimento','Descrição','Comissionado','Status','Valor'],dados.map(l=>`<tr><td>${relEsc(formatarData(l.vencimento))}</td><td>${relEsc(l.descricao||'-')}</td><td>${relEsc(nome(l))}</td><td>${relEsc(l.status||'-')}</td><td>${relMoeda(relNumero(l.valor))}</td></tr>`).join(''));
};
