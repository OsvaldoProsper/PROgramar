# Sistema Reativo de Monitoramento — PRÔgramar

Exemplo completo de **programação reativa** em TypeScript + RxJS, do canal
[PRÔgramar](https://www.youtube.com/@PR%C3%94gramar-d7j), do Prof. Osvaldo Prosper.

Um monitor de cotações (simuladas) que **reage** aos dados quando eles chegam,
em vez de ficar perguntando "e agora? e agora?".

## O que o sistema faz

De **um único fluxo** de ticks (cotações), derivam três comportamentos:

| Fluxo | O que faz | Operadores |
|---|---|---|
| `alertas$` | Alerta quando um ativo varia forte entre ticks | `groupBy`, `pairwise`, `filter`, `throttleTime` |
| `painel$` | Retrato de 1 em 1 segundo, só o último preço de cada ativo | `bufferTime`, `map` |
| `resumo()` | Consolida abertura, fechamento, média, máxima e mínima | `scan`, `groupBy`, `toArray` |

Conceitos demonstrados: Observable, assinatura e cancelamento, `share()`
(uma fonte, vários consumidores), backpressure (`throttleTime`/`bufferTime`)
e composição declarativa de operadores.

## Como rodar

```bash
npm install
npm run build
npm start        # 8 segundos de pregão simulado
npm test         # testes automatizados
```

## Estrutura

```
src/
  modelos.ts           Tick, Alerta, ResumoAtivo
  fonte-de-cotacoes.ts Fonte simulada (troque por WebSocket em produção)
  monitor.ts           O coração reativo: alertas, painel e resumo
  main.ts              Demonstração com três assinantes
test/
  monitor.test.ts      Testes dos alertas e do resumo
```

## Para pensar

A fonte é simulada, mas o desenho é o de produção: se amanhã os ticks
vierem de um WebSocket da corretora, **nenhuma linha do monitor muda**.
É isso que o modelo reativo compra para você: separar *de onde o dado vem*
de *o que você faz quando ele chega*.

Fundamento primeiro, ferramenta depois.

- YouTube: https://www.youtube.com/@PR%C3%94gramar-d7j
- Instagram: https://www.instagram.com/profosvaldoprosper/
- Facebook: https://www.facebook.com/profile.php?id=61597922991926
- LinkedIn: https://www.linkedin.com/in/osvaldoprosper
- X: https://x.com/osvaldoprosper
