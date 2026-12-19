import test from "node:test";
import assert from "node:assert/strict";
import { getEventIndex, EVENTS } from "../js/timeline.js";

const local = (day, hour, minute) => new Date(2026, 11, day, hour, minute, 0);
test("antes da janela mantém vigilância de rotina", () => {
  assert.equal(getEventIndex(local(24, 23, 34)), -1);
});
test("a sequência avança pelos pontos de Matosinhos", () => {
  assert.equal(getEventIndex(local(24, 23, 35)), 0);
  assert.equal(getEventIndex(local(24, 23, 45)), 1);
  assert.equal(getEventIndex(local(24, 23, 52)), 2);
  assert.equal(getEventIndex(local(24, 23, 58)), 3);
});
test("a passagem da meia-noite mantém a sequência", () => {
  assert.equal(getEventIndex(local(25, 0, 2)), 4);
  assert.equal(getEventIndex(local(25, 0, 8)), 5);
});
test("a tabela de eventos tem seis marcos ordenados", () => {
  assert.equal(EVENTS.length, 6);
  assert.deepEqual(EVENTS.map(e => e.id), ["horizon", "port", "beach", "approach", "arrival", "departure"]);
});

test("não activa a operação noutras datas", () => {
  assert.equal(getEventIndex(local(19, 23, 45)), -1);
  assert.equal(getEventIndex(new Date(2027, 0, 1, 0, 2)), -1);
});
