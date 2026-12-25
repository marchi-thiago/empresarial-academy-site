import { rotasDeDescadastro } from "@/lib/descadastro";
import { marketingOptOutToken } from "@/lib/email-marketing";

/**
 * Descadastro das campanhas manuais (link "Sair da lista" das campanhas).
 * Marca `marketingOptOut` no lead — independente da nutrição pós-diagnóstico
 * (`nurtureOptOut`, em /api/nutricao/sair), que segue seu próprio controle.
 */
export const { GET, POST } = rotasDeDescadastro({
  campo: "marketingOptOut",
  token: marketingOptOutToken,
  pergunta: "Confirme para não receber mais e-mails de campanha da Empresarial Academy.",
  confirmacao:
    "Você não receberá mais e-mails de campanha da Empresarial Academy. Isso não afeta o e-mail do resultado do diagnóstico, caso ainda esteja em andamento.",
});
