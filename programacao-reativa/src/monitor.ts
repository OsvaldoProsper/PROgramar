import {
  Observable, bufferTime, filter, groupBy, map, mergeMap, pairwise,
  scan, share, take, throttleTime, toArray,
} from "rxjs";
import type { Alerta, ResumoAtivo, Tick } from "./modelos.js";

/**
 * O coração reativo do sistema.
 * Recebe UM fluxo de ticks e deriva três fluxos independentes:
 *  1. alertas$  — eventos que merecem atenção imediata;
 *  2. painel$   — retrato periódico (backpressure: 1 emissão/segundo);
 *  3. resumo$   — consolidação final por ativo quando o fluxo termina.
 *
 * Nenhum laço, nenhuma thread manual, nenhum "sleep":
 * cada operador declara O QUE fazer; o RxJS cuida do QUANDO.
 */
export class MonitorReativo {
  readonly alertas$: Observable<Alerta>;
  readonly painel$: Observable<Tick[]>;

  constructor(
    private readonly ticks$: Observable<Tick>,
    private readonly limiarVariacao = 0.003, // 0,3% entre ticks seguidos
  ) {
    // share(): uma única assinatura na fonte alimenta todos os derivados.
    const compartilhado$ = this.ticks$.pipe(share());

    this.alertas$ = compartilhado$.pipe(
      groupBy((t) => t.ativo),
      mergeMap((grupo$) =>
        grupo$.pipe(
          pairwise(), // [anterior, atual]
          filter(([ant, atual]) => Math.abs(atual.preco / ant.preco - 1) >= this.limiarVariacao),
          map(([ant, atual]): Alerta => {
            const variacao = atual.preco / ant.preco - 1;
            return {
              ativo: atual.ativo,
              tipo: variacao > 0 ? "ALTA_FORTE" : "QUEDA_FORTE",
              mensagem: `${atual.ativo} variou ${(variacao * 100).toFixed(2)}% entre ticks (R$ ${ant.preco.toFixed(2)} → R$ ${atual.preco.toFixed(2)})`,
              preco: atual.preco,
              instante: atual.instante,
            };
          }),
          // Backpressure de alertas: no máximo 1 a cada 500 ms por ativo.
          throttleTime(500),
        ),
      ),
    );

    this.painel$ = compartilhado$.pipe(
      bufferTime(1000), // acumula 1 segundo de ticks...
      filter((lote) => lote.length > 0),
      // ...e emite só o último tick de cada ativo (o painel não precisa de todos).
      map((lote) => [...new Map(lote.map((t) => [t.ativo, t])).values()]),
    );
  }

  /** Consolida o fluxo inteiro em um resumo por ativo (scan = reduce reativo). */
  resumo(totalTicks: number): Observable<ResumoAtivo[]> {
    return this.ticks$.pipe(
      take(totalTicks),
      groupBy((t) => t.ativo),
      mergeMap((grupo$) =>
        grupo$.pipe(
          scan(
            (acc, t) => ({
              ativo: t.ativo,
              ticks: acc.ticks + 1,
              abertura: acc.ticks === 0 ? t.preco : acc.abertura,
              ultimo: t.preco,
              soma: acc.soma + t.preco,
              maximo: Math.max(acc.maximo, t.preco),
              minimo: Math.min(acc.minimo, t.preco),
            }),
            { ativo: grupo$.key, ticks: 0, abertura: 0, ultimo: 0, soma: 0, maximo: -Infinity, minimo: Infinity },
          ),
          // Emite só o estado final de cada ativo.
          toArray(),
          map((estados) => estados[estados.length - 1]),
        ),
      ),
      toArray(),
      map((finais) =>
        finais
          .map((f): ResumoAtivo => ({
            ativo: f.ativo,
            ticks: f.ticks,
            abertura: f.abertura,
            ultimo: f.ultimo,
            variacaoPercentual: Number(((f.ultimo / f.abertura - 1) * 100).toFixed(2)),
            media: Number((f.soma / f.ticks).toFixed(2)),
            maximo: f.maximo,
            minimo: f.minimo,
          }))
          .sort((a, b) => a.ativo.localeCompare(b.ativo)),
      ),
    );
  }
}
