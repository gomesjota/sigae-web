const $ = id => document.getElementById(id),
    esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));


let s;

try {
    s = new Sistema(
        JSON.parse(localStorage.getItem('sigae') || '{}')
    );
} catch (e) {
    s = new Sistema();

    setTimeout(() => toast(
        'Dados salvos inválidos; não serão sobrescritos até nova operação.'
    ), 0);
}


let pagina = 'Visão geral',
    filtro = '',
    busca = '';


const paginas = [
    'Visão geral',
    'Pacientes e triagem',
    'Fila de espera',
    'Médicos',
    'Atendimentos',
    'Histórico',
    'Painel técnico',
    'Configurações'
];


const riscos = [
    '',
    'Emergência',
    'Muito urgente',
    'Urgente',
    'Pouco urgente',
    'Não urgente'
];


const data = t => t
    ? new Date(t).toLocaleString('pt-BR')
    : '—',

    risco = p => `<span class="pill r${p.risco}">${p.risco} · ${riscos[p.risco]}</span>`,

    nomeMed = id => esc(s.medHash.buscar(id)?.nome || '—'),

    btn = (txt, js, cl = 'secondary') => `<button class="${cl}" onclick="${js}">${txt}</button>`,

    tabela = (cols, rows) => `<div class="card"><table><thead><tr>${cols.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}">Nenhum registro encontrado.</td></tr>`}</tbody></table></div>`;


function toast(t) {
    $('toast').textContent = t;
    $('toast').style.display = 'block';

    clearTimeout(toast.timer);

    toast.timer = setTimeout(
        () => $('toast').style.display = 'none',
        4500
    );
}


function salvar() {
    localStorage.setItem(
        'sigae',
        JSON.stringify(s.dados())
    );
}


function agir(fn) {
    let antes = JSON.stringify(s.dados());

    try {
        fn();
        salvar();
        render();

        toast('Operação realizada com sucesso.');

    } catch (e) {
        if (JSON.stringify(s.dados()) !== antes) {
            s = new Sistema(JSON.parse(antes));
        }

        render();
        toast(e.message);
    }
}


function ir(p) {
    pagina = p;
    filtro = '';
    busca = '';

    render();
}


function confirmar(t, fn) {
    let d = $('modal');

    d.innerHTML = `
        <h3>${esc(t)}</h3>
        <p>Confirme para continuar.</p>
        <div class="toolbar">
            <button class="secondary" id="nao">Voltar</button>
            <button id="sim">Confirmar</button>
        </div>
    `;

    d.showModal();

    $('nao').onclick = () => d.close();

    $('sim').onclick = () => {
        d.close();
        agir(fn);
    };
}
