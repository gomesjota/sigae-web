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
