const assert = require('node:assert/strict');

const { Sistema } = require('./sistema');

const { HashTable, ArvoreAVL } = require('./estruturas');


let n = 0;


function teste(nome, fn) {
    fn();

    console.log('OK — ' + nome);

    n++;
}


let s = new Sistema();


teste('Chegadas fora de ordem, risco e desempate por ID', () => {
    s.paciente('A', 300, 2);
    s.paciente('B', 200, 1);
    s.paciente('C', 100, 1);
    s.paciente('D', 100, 1);

    assert.deepEqual(
        s.avl.ordem().map(p => p.id),
        [3, 4, 2, 1]
    );

    assert.deepEqual(
        s.fila.ordem().map(p => p.id),
        [3, 4, 2, 1]
    );
});


teste('Sem médico preserva fila', () => {
    assert.throws(() => s.chamar());

    assert.equal(s.fila.v.length, 4);
});
