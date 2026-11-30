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
