if (typeof require !== 'undefined') {
    Object.assign(globalThis, require('./estruturas.js'));
}

const chegada = (a, b) => a.chegada - b.chegada || a.id - b.id;

const prioridade = (a, b) => a.risco - b.risco || chegada(a, b);

const carga = (a, b) => a.total - b.total || a.ultima - b.ultima || a.id - b.id;


class Sistema {
    constructor(d = {}) {
        this.p = d.p || [];
        this.m = d.m || [];
        this.seq = d.seq || 0;
        this.pid = d.pid || 0;
        this.mid = d.mid || 0;
        this.logs = [];

        this.hash = new HashTable();
        this.medHash = new HashTable();
        this.avl = new ArvoreAVL(chegada);
        this.fila = new MinHeap(prioridade);
        this.medicos = new MinHeap(carga);

        for (let p of this.p) {
            this.hash.inserir(p);
            this.avl.inserir(p);

            if (p.status === 'Aguardando') {
                this.fila.inserir(p);
            }
        }

        for (let m of this.m) {
            this.medHash.inserir(m);

            if (m.status === 'Disponível') {
                this.medicos.inserir(m);
            }
        }

        this.validar();
    }

    dados() {
        return {
            p: this.p,
            m: this.m,
            seq: this.seq,
            pid: this.pid,
            mid: this.mid
        };
    }

    log(estrutura, metodo, custo, t) {
        this.logs.unshift({
            estrutura,
            metodo,
            custo,
            ms: (performance.now() - t).toFixed(3),
            hora: new Date().toLocaleTimeString()
        });

        this.validar();
    }

    paciente(nome, horario, risco) {
        if (
            !nome.trim() ||
            !Number.isFinite(horario) ||
            !Number.isInteger(risco) ||
            risco < 1 ||
            risco > 5
        ) {
            throw Error('Dados de triagem inválidos');
        }

        let t = performance.now(),
            p = {
                id: ++this.pid,
                nome: nome.trim(),
                chegada: horario,
                risco,
                status: 'Aguardando'
            };

        this.p.push(p);
        this.hash.inserir(p);
        this.avl.inserir(p);
        this.fila.inserir(p);

        this.log(
            'Hash / AVL / Heap',
            'Inserção',
            'O(log n) + hash',
            t
        );

        return p;
    }

    medico(nome, crm) {
        if (
            !nome.trim() ||
            !crm.trim() ||
            this.m.some(m => m.crm === crm.trim())
        ) {
            throw Error('Nome ou registro inválido/duplicado');
        }

        let t = performance.now(),
            m = {
                id: ++this.mid,
                nome: nome.trim(),
                crm: crm.trim(),
                total: 0,
                ultima: 0,
                status: 'Disponível'
            };

        this.m.push(m);
        this.medHash.inserir(m);
        this.medicos.inserir(m);

        this.log(
            'Hash / Heap',
            'Inserção',
            'O(m) validação',
            t
        );

        return m;
    }

    buscar(id) {
        let t = performance.now(),
            p = this.hash.buscar(id);

        this.log(
            'Hash',
            'Busca por ID',
            'O(1 + n/101) esperado',
            t
        );

        return p;
    }

    reclassificar(id, risco) {
        let p = this.hash.buscar(id);

        if (
            !p ||
            p.status !== 'Aguardando' ||
            !Number.isInteger(risco) ||
            risco < 1 ||
            risco > 5
        ) {
            throw Error('Reclassificação inválida');
        }

        let t = performance.now();

        this.fila.remover(id);
        p.risco = risco;
        this.fila.inserir(p);

        this.log(
            'Heap',
            'Reclassificar',
            'O(n)',
            t
        );
    }

    disponibilidade(id) {
        let m = this.medHash.buscar(id);

        if (!m || m.status === 'Em atendimento') {
            throw Error('Médico ocupado ou inexistente');
        }

        let t = performance.now();

        if (m.status === 'Disponível') {
            this.medicos.remover(id);
            m.status = 'Indisponível';
        } else {
            m.status = 'Disponível';
            this.medicos.inserir(m);
        }

        this.log(
            'Heap médicos',
            'Disponibilidade',
            'O(m)',
            t
        );
    }

    chamar() {
        if (!this.fila.topo()) {
            throw Error('Fila vazia');
        }

        if (!this.medicos.topo()) {
            throw Error('Nenhum médico disponível; fila preservada');
        }

        let t = performance.now(),
            p = this.fila.extrair(),
            m = this.medicos.extrair();

        p.status = 'Em atendimento';
        p.medico = m.id;
        p.inicio = Date.now();

        m.status = 'Em atendimento';
        m.ultima = ++this.seq;

        this.log(
            'Dois Heaps',
            'Chamada',
            'O(log n + log m)',
            t
        );

        return p;
    }

    encerrar(id, acao) {
        let p = this.hash.buscar(id);

        if (
            !p ||
            !['concluir', 'cancelar', 'desfazer'].includes(acao)
        ) {
            throw Error('Operação inválida');
        }

        let t = performance.now();

        if (p.status === 'Aguardando' && acao === 'cancelar') {
            this.fila.remover(id);
            p.status = 'Cancelado';
            p.fim = Date.now();

        } else if (p.status === 'Em atendimento') {
            let m = this.medHash.buscar(p.medico);

            if (acao === 'concluir') m.total++;

            m.status = 'Disponível';
            this.medicos.inserir(m);

            if (acao === 'desfazer') {
                p.status = 'Aguardando';

                delete p.medico;
                delete p.inicio;

                this.fila.inserir(p);

            } else {
                p.status = acao === 'concluir'
                    ? 'Concluído'
                    : 'Cancelado';

                p.fim = Date.now();
            }

        } else {
            throw Error('Situação incompatível');
        }

        this.log(
            'Heap / Hash',
            acao,
            'O(n) cancelamento em fila; demais O(log n + log m)',
            t
        );
    }
}
