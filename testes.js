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


teste('Três médicos empatados e chamadas simultâneas', () => {
    for (let i = 1; i <= 3; i++) {
        s.medico('M' + i, 'FICT' + i);
    }

    assert.equal(s.chamar().medico, 1);

    assert.equal(s.chamar().medico, 2);

    assert.equal(s.chamar().medico, 3);

    assert.throws(() => s.chamar());

    assert.throws(() => s.disponibilidade(1));
});


teste('Conclusão, desfazer e menor carga', () => {
    s.encerrar(3, 'concluir');

    s.encerrar(4, 'desfazer');

    s.encerrar(2, 'cancelar');

    assert.equal(s.medHash.buscar(1).total, 1);

    assert.equal(s.medHash.buscar(2).total, 0);

    assert.equal(s.chamar().medico, 2);

    s.encerrar(4, 'desfazer');

    assert.equal(s.chamar().medico, 3);
});


teste('Indisponibilidade, reclassificação e cancelamento', () => {
    s.disponibilidade(2);

    s.reclassificar(1, 1);

    assert.equal(s.buscar(1).risco, 1);

    s.reclassificar(1, 5);

    s.encerrar(1, 'cancelar');

    assert.equal(s.fila.v.length, 0);

    assert.equal(s.validar(), true);
});


teste('Reconstrução de índices após persistência', () => {
    let r = new Sistema(
        JSON.parse(JSON.stringify(s.dados()))
    );

    assert.equal(r.validar(), true);

    assert.equal(r.buscar(3).status, 'Concluído');
});
