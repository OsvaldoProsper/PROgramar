/**
 * Modelos do domínio.
 * Um "tick" é uma cotação que chega ao longo do tempo — o sistema
 * não pergunta "qual é o preço agora?"; ele REAGE quando o preço chega.
 */
export interface Tick {
  ativo: string;
  preco: number;
  instante: Date;
}

export interface Alerta {
  ativo: string;
  tipo: "ALTA_FORTE" | "QUEDA_FORTE" | "ROMPEU_TETO" | "ROMPEU_PISO";
  mensagem: string;
  preco: number;
  instante: Date;
}

export interface ResumoAtivo {
  ativo: string;
  ticks: number;
  abertura: number;
  ultimo: number;
  variacaoPercentual: number;
  media: number;
  maximo: number;
  minimo: number;
}
