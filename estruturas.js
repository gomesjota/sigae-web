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
}
