import { rotasDeDescadastro } from "@/lib/descadastro";
import { optOutToken } from "@/lib/nurture-emails";

/**
 * Descadastro da sequência de nutrição (link "Sair da lista" dos e-mails).
 * Marca `nurtureOptOut` no lead. Token = HMAC(id+e-mail) — não expõe dados.
 */
export const { GET, POST } = rotasDeDescadastro({
  campo: "nurtureOptOut",
  token: optOutToken,
  pergunta: "Confirme para não receber mais os e-mails de acompanhamento do diagnóstico.",
  confirmacao:
    "Você não receberá mais os e-mails de acompanhamento do diagnóstico. Quando quiser retomar a conversa, é só nos chamar.",
});
