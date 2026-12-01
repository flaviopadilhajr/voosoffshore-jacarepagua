import type { MaritimeUnit, Operator } from "./types";

export interface Aircraft {
  prefix: string;
  model: string;
  operator: Operator;
}

/**
 * Frota base de SBJR. Os seis primeiros prefixos vêm do briefing;
 * os demais são ilustrativos — edite livremente.
 */
export const FLEET: Aircraft[] = [
  { prefix: "PR-JBQ", model: "S-92A", operator: "Líder" },
  { prefix: "PR-JHC", model: "AW139", operator: "Líder" },
  { prefix: "PR-OOP", model: "AW189", operator: "Omni" },
  { prefix: "PR-OHR", model: "H175", operator: "Omni" },
  { prefix: "PR-OTY", model: "S-92A", operator: "Líder" },
  { prefix: "PR-OFC", model: "H160", operator: "Omni" },
  { prefix: "PR-OMA", model: "AW139", operator: "Omni" },
  { prefix: "PR-LDB", model: "AW189", operator: "Líder" },
  { prefix: "PR-OSB", model: "S-92A", operator: "Omni" },
  { prefix: "PR-LDC", model: "H175", operator: "Líder" },
];

export const UNITS: MaritimeUnit[] = [
  { code: "P-70", name: "P-70" },
  { code: "P-69", name: "P-69" },
  { code: "P-66", name: "P-66" },
  { code: "P-71", name: "P-71" },
  { code: "NS55", name: "WEST JUPITER" },
  { code: "NS61", name: "ATLANTIC ZONDA" },
  { code: "FPAR", name: "FPSO Cidade de Angra dos Reis" },
  { code: "FPCR", name: "FPSO Carioca" },
  { code: "PMXL", name: "Plataforma de Mexilhão" },
];

export function unitLabel(u: MaritimeUnit): string {
  return u.code === u.name ? u.code : `${u.code} · ${u.name}`;
}

/** Ciclo médio da rota (ida, operação na unidade e volta): 2h24. */
export const CYCLE_MIN = 144;
/** Tempo de voo SBJR → unidade (min). */
export const OUTBOUND_MIN = 62;
