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


function formPaciente() {
    let d = $('modal'),
        now = new Date(
            Date.now() - new Date().getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

    d.innerHTML = `
        <h3>Novo atendimento · Etapa 1 de 3</h3>

        <form id="fp">
            <div id="etapa1">
                <label>
                    Nome fictício
                    <input id="pn" required>
                </label>
            </div>

            <div id="etapa2" hidden>
                <label>
                    Horário de chegada
                    <input id="ph" type="datetime-local" value="${now}" required>
                </label>
            </div>

            <div id="etapa3" hidden>
                <label>
                    Classificação de risco

                    <select id="pr">
                        ${riscos.slice(1).map((r, i) =>
                            `<option value="${i + 1}">${i + 1} — ${r}</option>`
                        ).join('')}
                    </select>
                </label>
            </div>

            <div class="toolbar">
                <button type="button" class="secondary" id="voltar">
                    Cancelar
                </button>

                <button id="avancar">
                    Avançar
                </button>
            </div>
        </form>
    `;

    d.showModal();

    let etapa = 1;

    function atualizar() {
        for (let i = 1; i <= 3; i++) {
            $('etapa' + i).hidden = i !== etapa;
        }

        d.querySelector('h3').textContent =
            `Novo atendimento · Etapa ${etapa} de 3`;

        $('avancar').textContent =
            etapa === 3 ? 'Cadastrar' : 'Avançar';

        $('voltar').textContent =
            etapa === 1 ? 'Cancelar' : 'Voltar';
    }

    $('voltar').onclick = () => {
        if (etapa === 1) {
            d.close();
        } else {
            etapa--;
            atualizar();
        }
    };

    $('fp').onsubmit = e => {
        e.preventDefault();

        if (etapa < 3) {
            etapa++;
            atualizar();
            return;
        }

        let n = $('pn').value,
            h = new Date($('ph').value).getTime(),
            r = +$('pr').value;

        d.close();

        agir(() => s.paciente(n, h, r));
    };
}


function formMedico() {
    let d = $('modal');

    d.innerHTML = `
        <h3>Novo médico clínico</h3>

        <form id="fm">
            <label>
                Nome fictício
                <input id="mn" required>
            </label>

            <label>
                Registro profissional fictício
                <input id="mc" required placeholder="CRM-FICT-001">
            </label>

            <div class="toolbar">
                <button type="button" class="secondary" onclick="modal.close()">
                    Cancelar
                </button>

                <button>Cadastrar</button>
            </div>
        </form>
    `;

    d.showModal();

    $('fm').onsubmit = e => {
        e.preventDefault();

        let n = $('mn').value,
            c = $('mc').value;

        d.close();

        agir(() => s.medico(n, c));
    };
}


function reclass(id) {
    let d = $('modal');

    d.innerHTML = `
        <h3>Reclassificar atendimento #${id}</h3>

        <label>
            Novo risco

            <select id="nr">
                ${riscos.slice(1).map((r, i) =>
                    `<option value="${i + 1}">${i + 1} — ${r}</option>`
                ).join('')}
            </select>
        </label>

        <div class="toolbar">
            <button class="secondary" onclick="modal.close()">
                Voltar
            </button>

            <button id="ok">
                Confirmar
            </button>
        </div>
    `;

    d.showModal();

    $('ok').onclick = () => {
        let r = +$('nr').value;

        d.close();

        agir(() => s.reclassificar(id, r));
    };
}


function enc(id, a) {
    confirmar(
        `${a === 'desfazer'
            ? 'Desfazer chamada'
            : a === 'concluir'
                ? 'Concluir atendimento'
                : 'Cancelar atendimento'} #${id}?`,
        () => s.encerrar(id, a)
    );
}


function demo() {
    confirmar('Carregar registros fictícios adicionais?', () => {
        let k = s.mid;

        for (let i = 1; i <= 3; i++) {
            s.medico(
                'Dr(a). ' + ['Lima', 'Costa', 'Souza'][i - 1],
                `FICT-${k + i}`
            );
        }

        let t = Date.now();

        [3, 1, 2, 1, 5, 4].forEach((r, i) =>
            s.paciente(
                'Paciente fictício ' + (s.pid + 1),
                t - (i + 1) * 60000,
                r
            )
        );
    });
}


function filtros() {
    return `
        <div class="toolbar">
            <input
                id="busca"
                placeholder="Buscar nome ou ID"
                value="${esc(busca)}"
            >

            <select id="filtro">
                <option value="">Todos</option>

                ${(pagina === 'Médicos'
                    ? ['Disponível', 'Em atendimento', 'Indisponível']
                    : ['Aguardando', 'Em atendimento', 'Concluído', 'Cancelado']
                ).map(x =>
                    `<option ${filtro === x ? 'selected' : ''}>${x}</option>`
                ).join('')}
            </select>

            <button onclick="aplicar()">Filtrar</button>
        </div>
    `;
}


function aplicar() {
    busca = $('busca').value;
    filtro = $('filtro').value;

    render();
}


function filtrar(a) {
    let b = busca.trim().toLowerCase();

    if (/^\d+$/.test(b)) {
        let x = pagina === 'Médicos'
            ? s.medHash.buscar(+b)
            : s.buscar(+b);

        a = x && a.includes(x) ? [x] : [];
    }

    return a.filter(x =>
        (!filtro || x.status === filtro) &&
        (!b || /^\d+$/.test(b) || x.nome.toLowerCase().includes(b))
    );
}


function listaFila(a = s.fila.ordem()) {
    return tabela(
        ['Posição', 'ID', 'Paciente', 'Risco', 'Chegada', 'Espera', 'Ações'],

        a.map(p => [
            s.fila.ordem().indexOf(p) + 1,
            p.id,
            esc(p.nome),
            risco(p),
            data(p.chegada),
            `<span data-tempo="${p.chegada}"></span>`,

            btn('Reclassificar', `reclass(${p.id})`) +
            btn('Cancelar', `enc(${p.id},'cancelar')`)
        ])
    );
}


function metric(t, v) {
    return `
        <div class="card">
            <small>${t}</small>
            <div class="metric">${v}</div>
        </div>
    `;
}


function render() {
    $('nav').innerHTML = paginas.map((p, i) => `
        <button
            class="${p === pagina ? 'active' : ''}"
            onclick="ir(paginas[${i}])"
        >
            ${['▦', '＋', '☷', '♙', '◷', '▤', '⌘', '⚙'][i]}
            &nbsp; ${p}
        </button>
    `).join('');

    let h = `
        <h1>${pagina}</h1>
        <p>SIGAE WEB · Gestão de atendimentos · Dados fictícios</p>
    `,
        p = s.p,
        m = s.m,
        ativos = p.filter(x => x.status === 'Em atendimento');

    switch (pagina) {

        case 'Visão geral':

            h += `
                <div class="grid">
                    ${metric('AGUARDANDO', s.fila.v.length)}
                    ${metric('EM ATENDIMENTO', ativos.length)}
                    ${metric('CONCLUÍDOS', p.filter(x => x.status === 'Concluído').length)}
                    ${metric('CANCELADOS', p.filter(x => x.status === 'Cancelado').length)}
                    ${metric('MÉDICOS DISPONÍVEIS', s.medicos.v.length)}
                    ${metric('MÉDICOS OCUPADOS', m.filter(x => x.status === 'Em atendimento').length)}
                </div>

                <div class="toolbar">
                    ${btn('Novo paciente', 'formPaciente()')}
                    ${btn('Novo médico', 'formMedico()')}
                    ${btn('Chamar próximo', "confirmar('Chamar paciente prioritário?',()=>s.chamar())", '')}
                    ${btn('Dados de demonstração', 'demo()')}
                </div>

                <div class="card">
                    <h3>Distribuição de risco na espera</h3>

                    ${riscos.slice(1).map((r, i) => {
                        let n = s.fila.v.filter(
                            x => x.risco === i + 1
                        ).length;

                        return `
                            ${r} · ${n}

                            <div class="bar">
                                <i style="width:${100 * n / Math.max(1, s.fila.v.length)}%"></i>
                            </div>
                        `;
                    }).join('')}
                </div>

                <h3>Próximos pacientes</h3>

                ${listaFila(s.fila.ordem().slice(0, 5))}

                <h3>Atendimentos ativos</h3>

                ${tabela(
                    ['Paciente', 'Médico'],
                    ativos.map(x => [
                        esc(x.nome),
                        nomeMed(x.medico)
                    ])
                )}
            `;

            break;


        case 'Pacientes e triagem':

            h += btn('Novo paciente', 'formPaciente()', '') +

                filtros() +

                tabela(
                    ['ID', 'Paciente', 'Chegada', 'Risco', 'Situação'],

                    filtrar(s.avl.ordem()).map(x => [
                        x.id,
                        esc(x.nome),
                        data(x.chegada),
                        risco(x),
                        x.status
                    ])
                );

            break;


        case 'Fila de espera':

            h += btn(
                'Chamar próximo',
                "confirmar('Chamar paciente prioritário?',()=>s.chamar())",
                ''
            ) +

                filtros() +

                listaFila(filtrar(s.fila.ordem()));

            break;


        case 'Médicos':

            h += `
                <div class="grid">
                    ${metric('DISPONÍVEIS', s.medicos.v.length)}
                    ${metric('OCUPADOS', ativos.length)}
                    ${metric('INDISPONÍVEIS', m.filter(x => x.status === 'Indisponível').length)}
                </div>
            ` +

                btn('Novo médico', 'formMedico()', '') +

                filtros() +

                tabela(
                    [
                        'ID',
                        'Nome',
                        'Registro',
                        'Situação',
                        'Concluídas',
                        'Última atribuição',
                        'Ação'
                    ],

                    filtrar(m).map(x => [
                        x.id,
                        esc(x.nome),
                        esc(x.crm),
                        x.status,
                        x.total,
                        x.ultima || 'Nunca',

                        x.status === 'Em atendimento'
                            ? 'Ocupado'
                            : btn(
                                'Alterar disponibilidade',
                                `agir(()=>s.disponibilidade(${x.id}))`
                            )
                    ])
                );

            break;


        case 'Atendimentos':

            h += `
                <div class="grid">

                    ${ativos.map(x => `
                        <div class="card">
                            <h3>${esc(x.nome)}</h3>

                            ${risco(x)}

                            <p>${nomeMed(x.medico)} · #${x.id}</p>

                            <p>Início: ${data(x.inicio)}</p>

                            <div class="metric" data-tempo="${x.inicio}"></div>

                            <div class="toolbar">
                                ${btn('Concluir', `enc(${x.id},'concluir')`, '')}
                                ${btn('Desfazer', `enc(${x.id},'desfazer')`)}
                                ${btn('Cancelar', `enc(${x.id},'cancelar')`, 'danger')}
                            </div>
                        </div>
                    `).join('') || '<p>Nenhum atendimento ativo.</p>'}

                </div>
            `;

            break;


        case 'Histórico':

            h += filtros() +

                tabela(
                    [
                        'ID',
                        'Paciente',
                        'Médico',
                        'Risco',
                        'Situação',
                        'Chegada',
                        'Fim',
                        'Duração'
                    ],

                    filtrar(
                        s.avl.ordem().filter(x =>
                            ['Concluído', 'Cancelado'].includes(x.status)
                        )
                    ).map(x => [
                        x.id,
                        esc(x.nome),
                        nomeMed(x.medico),
                        risco(x),
                        x.status,
                        data(x.chegada),
                        data(x.fim),

                        x.inicio
                            ? Math.floor((x.fim - x.inicio) / 1000) + ' s'
                            : '—'
                    ])
                ) +

                tabela(
                    ['Médico', 'Consultas concluídas'],

                    m.map(x => [
                        esc(x.nome),
                        x.total
                    ])
                );

            break;
    }

    $('content').innerHTML = h;

    tick();
}
