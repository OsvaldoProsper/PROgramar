import { Observable, interval, map, merge } from "rxjs";
import type { Tick } from "./modelos.js";

/**
 * Fonte de cotações simulada.
 * Cada ativo emite um tick por intervalo, com passeio aleatório
 * controlado (seed fixa por ativo para o exemplo ser reproduzível).
 * Em produção, troque esta fonte por WebSocket da corretora/B3:
 * o restante do sistema não muda — essa é a força do modelo reativo.
 */
const ATIVOS = [
  { ativo: "HGLG11", precoInicial: 162.4, volatilidade: 0.004 },
  { ativo: "KNRI11", precoInicial: 148.9, volatilidade: 0.003 },
  { ativo: "XPML11", precoInicial: 104.2, volatilidade: 0.005 },
  { ativo: "BBSE3", precoInicial: 35.1, volatilidade: 0.006 },
] as const;

/** Gerador pseudoaleatório determinístico (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function fonteDeCotacoes(intervaloMs = 250, seed = 42): Observable<Tick> {
  const fluxos = ATIVOS.map((cfg, i) => {
    const aleatorio = rng(seed + i * 1000);
    let preco: number = cfg.precoInicial;
    return interval(intervaloMs).pipe(
      map(() => {
        const choque = (aleatorio() - 0.48) * 2 * cfg.volatilidade;
        preco = Math.max(0.01, preco * (1 + choque));
        return { ativo: cfg.ativo, preco: Number(preco.toFixed(2)), instante: new Date() } satisfies Tick;
      }),
    );
  });
  // merge: vários fluxos viram um só — quem consome não sabe quantos são.
  return merge(...fluxos);
}
