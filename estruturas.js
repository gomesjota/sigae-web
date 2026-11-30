class HashTable {
    constructor(n = 101) {
        this.buckets = Array.from({ length: n }, () => []);
    }

    indice(id) {
        return id % this.buckets.length;
    }

    buscar(id) {
        return this.buckets[this.indice(id)].find(x => x.id === id);
    }

    inserir(x) {
        let b = this.buckets[this.indice(x.id)],
            i = b.findIndex(y => y.id === x.id);

        if (i < 0) b.push(x);
        else b[i] = x;
    }

    remover(id) {
        let b = this.buckets[this.indice(id)],
            i = b.findIndex(x => x.id === id);

        if (i >= 0) b.splice(i, 1);
    }
}


class MinHeap {
    constructor(cmp) {
        this.v = [];
        this.cmp = cmp;
        this.comparacoes = 0;
        this.trocas = 0;
    }

    menor(a, b) {
        this.comparacoes++;
        return this.cmp(a, b) < 0;
    }

    trocar(i, j) {
        [this.v[i], this.v[j]] = [this.v[j], this.v[i]];
        this.trocas++;
    }

    subir(i) {
        while (i > 0) {
            let p = (i - 1) >> 1;

            if (!this.menor(this.v[i], this.v[p])) break;

            this.trocar(i, p);
            i = p;
        }
    }

    descer(i) {
        for (;;) {
            let m = i,
                l = 2 * i + 1,
                r = l + 1;

            if (l < this.v.length && this.menor(this.v[l], this.v[m])) m = l;

            if (r < this.v.length && this.menor(this.v[r], this.v[m])) m = r;

            if (m === i) break;

            this.trocar(i, m);
            i = m;
        }
    }

    inserir(x) {
        this.v.push(x);
        this.subir(this.v.length - 1);
    }

    topo() {
        return this.v[0];
    }

    remover(id) {
        let i = this.v.findIndex(x => x.id === id);

        if (i < 0) return;

        let x = this.v[i],
            ultimo = this.v.pop();

        if (i < this.v.length) {
            this.v[i] = ultimo;

            if (i > 0 && this.menor(ultimo, this.v[(i - 1) >> 1])) {
                this.subir(i);
            } else {
                this.descer(i);
            }
        }

        return x;
    }

    extrair() {
        if (!this.v.length) return;

        let x = this.v[0],
            u = this.v.pop();

        if (this.v.length) {
            this.v[0] = u;
            this.descer(0);
        }

        return x;
    }

    ordem() {
        let h = new MinHeap(this.cmp);
        h.v = this.v.slice();

        let r = [];

        while (h.v.length) r.push(h.extrair());

        return r;
    }
}


class ArvoreAVL {
    constructor(cmp) {
        this.raiz = null;
        this.cmp = cmp;
    }

    altura(n) {
        return n ? n.h : 0;
    }

    atualizar(n) {
        n.h = 1 + Math.max(this.altura(n.e), this.altura(n.d));
        return n;
    }

    direita(n) {
        let x = n.e;
        n.e = x.d;
        x.d = this.atualizar(n);

        return this.atualizar(x);
    }

    esquerda(n) {
        let x = n.d;
        n.d = x.e;
        x.e = this.atualizar(n);

        return this.atualizar(x);
    }

    equilibrar(n) {
        this.atualizar(n);

        let b = this.altura(n.e) - this.altura(n.d);

        if (b > 1) {
            if (this.altura(n.e.e) < this.altura(n.e.d)) {
                n.e = this.esquerda(n.e);
            }

            return this.direita(n);
        }

        if (b < -1) {
            if (this.altura(n.d.d) < this.altura(n.d.e)) {
                n.d = this.direita(n.d);
            }

            return this.esquerda(n);
        }

        return n;
    }

    inserir(x) {
        const add = n => {
            if (!n) return { x, h: 1, e: null, d: null };

            let c = this.cmp(x, n.x);

            if (c < 0) n.e = add(n.e);
            else if (c > 0) n.d = add(n.d);
            else n.x = x;

            return this.equilibrar(n);
        };

        this.raiz = add(this.raiz);
    }

    remover(x) {
        const del = (n, k) => {
            if (!n) return null;

            let c = this.cmp(k, n.x);

            if (c < 0) {
                n.e = del(n.e, k);
            } else if (c > 0) {
                n.d = del(n.d, k);
            } else {
                if (!n.e || !n.d) return n.e || n.d;

                let s = n.d;

                while (s.e) s = s.e;

                n.x = s.x;
                n.d = del(n.d, s.x);
            }

            return this.equilibrar(n);
        };

        this.raiz = del(this.raiz, x);
    }

    ordem() {
        let r = [];

        const visita = n => {
            if (n) {
                visita(n.e);
                r.push(n.x);
                visita(n.d);
            }
        };

        visita(this.raiz);

        return r;
    }
}


if (typeof module !== 'undefined') {
    module.exports = {
        HashTable,
        MinHeap,
        ArvoreAVL
    };
}
