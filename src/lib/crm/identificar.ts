import type { RefLead } from "./tipos";

/** Instagram é gravado como "@handle" em minúsculas (sync do Hunter). */
export function normalizarHandle(v: string): string {
  return v
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/[/?#].*$/, "")
    .replace(/^@/, "")
    .toLowerCase();
}

export const normalizarEmail = (v: string) => v.trim().toLowerCase();

/** DDI 55, zeros e código de operadora (0 + 2 dígitos) antes de DDD + número. O tamanho do resto separa o DDI do DDD 55. */
export const PREFIXO_BR = "^(0*55)?(0[1-9]\\d|0*)(?=\\d{10,11}$)";
/** DDD de celular sem o nono dígito: 8 dígitos começando em 6 a 9 (fixo começa em 2 a 5). */
export const DDD_SEM_NONO = "^\\d\\d(?=[6-9]\\d{7}$)";

/**
 * DDD + número, com o nono dígito do celular: "+55 (11) 98765-4321", "11987654321" e "551187654321", sem
 * o 9, dão a mesma chave. `encontrarLead` aplica as mesmas duas expressões no banco.
 */
export function finalDoWhatsapp(v: string): string | null {
  const d = v.replace(/\D/g, "");
  return d.length >= 10 ? d.replace(new RegExp(PREFIXO_BR), "").replace(new RegExp(DDD_SEM_NONO), "$&9") : null;
}

/** Ao menos uma referência utilizável? */
export function temReferencia(r: RefLead): boolean {
  return Boolean(
    (r.leadId != null && r.leadId !== "") ||
      (r.hunterId != null && r.hunterId !== "") ||
      (r.instagram && normalizarHandle(r.instagram)) ||
      (r.email && r.email.includes("@")) ||
      (r.whatsapp && finalDoWhatsapp(r.whatsapp)),
  );
}
