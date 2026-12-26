import { take, timer } from "rxjs";
import { fonteDeCotacoes } from "./fonte-de-cotacoes.js";
import { MonitorReativo } from "./monitor.js";

/**
 * Demonstração: 8 segundos de pregão simulado.
 * Três assinantes reagem ao mesmo fluxo, cada um no seu ritmo.
 */
const DURACAO_MS = 8000;
const fonte$ = fonteDeCotacoes(250).pipe(take(200));
const monitor = new MonitorReativo(fonte$);

console.log("=== PRÔgramar — Sistema Reativo de Monitoramento ===\n");

const assinaturaAlertas = monitor.alertas$.subscribe({
  next: (a) => console.log(`🚨 [${a.tipo}] ${a.mensagem}`),
  error: (e) => console.error("Erro nos alertas:", e),
});

const assinaturaPainel = monitor.painel$.subscribe((lote) => {
  const linha = lote.map((t) => `${t.ativo} R$ ${t.preco.toFixed(2)}`).join(" | ");
  console.log(`📊 Painel: ${linha}`);
});

// Encerramento gracioso: depois da duração, cancela as assinaturas
// (cancelar = dizer ao fluxo "não preciso mais"; a fonte para sozinha).
timer(DURACAO_MS).subscribe(() => {
  assinaturaAlertas.unsubscribe();
  assinaturaPainel.unsubscribe();
  console.log("\n--- Resumo do pregão simulado ---");
  new MonitorReativo(fonteDeCotacoes(10)).resumo(400).subscribe((resumos) => {
    for (const r of resumos) {
      console.log(
        `${r.ativo}: abertura R$ ${r.abertura.toFixed(2)} → fechamento R$ ${r.ultimo.toFixed(2)} ` +
        `(${r.variacaoPercentual >= 0 ? "+" : ""}${r.variacaoPercentual}%) | média R$ ${r.media.toFixed(2)} | ` +
        `máx R$ ${r.maximo.toFixed(2)} | mín R$ ${r.minimo.toFixed(2)} | ${r.ticks} ticks`,
      );
    }
    console.log("\nFundamento primeiro, ferramenta depois. — PRÔgramar");
  });
});
