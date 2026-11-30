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
}
