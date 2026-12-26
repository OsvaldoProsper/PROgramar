import { test } from "node:test";
import assert from "node:assert/strict";
import { from, firstValueFrom, toArray } from "rxjs";
import { MonitorReativo } from "../src/monitor.js";
import type { Tick } from "../src/modelos.js";

const tick = (ativo: string, preco: number): Tick => ({ ativo, preco, instante: new Date() });

test("alerta dispara em variação forte entre ticks", async () => {
  const fonte$ = from([tick("HGLG11", 100), tick("HGLG11", 101), tick("HGLG11", 101.1)]);
  const monitor = new MonitorReativo(fonte$, 0.003);
  const alertas = await firstValueFrom(monitor.alertas$.pipe(toArray()));
  assert.equal(alertas.length, 1);
  assert.equal(alertas[0].tipo, "ALTA_FORTE");
});

test("resumo consolida abertura, fechamento e variação", async () => {
  const fonte$ = from([tick("KNRI11", 100), tick("KNRI11", 110), tick("XPML11", 50), tick("XPML11", 45)]);
  const monitor = new MonitorReativo(fonte$);
  const resumos = await firstValueFrom(monitor.resumo(4));
  const knri = resumos.find((r) => r.ativo === "KNRI11")!;
  const xpml = resumos.find((r) => r.ativo === "XPML11")!;
  assert.equal(knri.variacaoPercentual, 10);
  assert.equal(xpml.variacaoPercentual, -10);
  assert.equal(knri.maximo, 110);
  assert.equal(xpml.minimo, 45);
});
