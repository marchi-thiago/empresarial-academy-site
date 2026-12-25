import { dominioRecebeEmail } from "@/lib/outbound/email-mx";

/** Só nomes longos: em "uol", "bol" ou "terra", uma letra de diferença já é domínio de outra empresa. */
const PROVEDORES = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "yahoo.com.br", "icloud.com"];
/** Existem e recebem e-mail, a uma letra de um provedor da lista. */
const LEGITIMOS = new Set([...PROVEDORES, "ymail.com", "mail.com", "email.com", "cloud.com"]);

/** Uma letra a mais, a menos, trocada, ou duas vizinhas invertidas. */
function umErroDeDigitacao(a: string, b: string): boolean {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let f = 0;
  while (f < Math.min(a.length, b.length) - i && a[a.length - 1 - f] === b[b.length - 1 - f]) f++;
  const x = a.slice(i, a.length - f);
  const y = b.slice(i, b.length - f);
  return (x.length <= 1 && y.length <= 1) || (x.length === 2 && y.length === 2 && x === `${y[1]}${y[0]}`);
}

/** "ana@gmial.com" vira "ana@gmail.com"; null quando o domínio não parece erro de digitação. */
export function sugerirEmail(email: string): string | null {
  const arroba = email.lastIndexOf("@");
  const dominio = email.slice(arroba + 1).trim().toLowerCase();
  if (LEGITIMOS.has(dominio)) return null;
  const certo = dominio === "gmail.com.br" ? "gmail.com" : PROVEDORES.find((p) => umErroDeDigitacao(dominio, p));
  return certo ? `${email.slice(0, arroba)}@${certo}` : null;
}

/**
 * Aviso para quem está preenchendo o formulário, ou null. Só avisa: o formulário manda `conferirEmail: false`
 * quando a pessoa reenvia o mesmo endereço, e aí ele passa.
 */
export async function avisoDoEmail(email: string, recebe: (dominio: string) => Promise<boolean> = dominioRecebeEmail): Promise<string | null> {
  const sugestao = sugerirEmail(email);
  if (sugestao) return `Você quis dizer ${sugestao}? Corrija ou, se o seu estiver certo, envie de novo.`;
  const dominio = email.slice(email.lastIndexOf("@") + 1);
  if (await recebe(dominio)) return null;
  return `O domínio ${dominio} parece não receber e-mails. Confira ou, se estiver certo, envie de novo.`;
}
