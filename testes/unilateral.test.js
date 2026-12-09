const test=require('node:test');
const assert=require('node:assert/strict');
const U=require('../web/model/util.ts');

test('série unilateral: só o lado direito feito é "meia", não marcada',()=>{
 const o={kg:'20',d:'1'};
 assert.equal(U.meia(o),true);
 assert.equal(U.marcada(o),false);
 assert.equal(U.feita(o),false);
});

test('série unilateral completa (d e f) não é mais "meia"',()=>{
 const o={kg:'20',d:'1',f:'1'};
 assert.equal(U.meia(o),false);
 assert.equal(U.marcada(o),true);
});

test('série de um treino concluído com d antigo volta a ser "meia" (nova rodada)',()=>{
 assert.equal(U.meia({f:'1',c:'1',d:'1'}),true);
 assert.equal(U.meia({f:'1',c:'1'}),false);
});

test('série só com d é guardada (has), senão o registro some ao recarregar',()=>{
 assert.ok(U.has({d:'1'}));
 assert.ok(!U.has({d:''}));
});

test('mins conta o descanso duas vezes em exercício unilateral',()=>{
 const dia=uni=>({ex:[{s:2,p:60,uni}],cardio:[0,0]});
 assert.equal(U.mins(dia(1)),19); // 400 s / 60 + 12 min fixos
 assert.equal(U.mins(dia(0)),15); // 200 s / 60 + 12 min fixos
});
