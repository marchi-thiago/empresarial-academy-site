import { getPayloadClient } from "@/lib/payload";
import { crmDb } from "@/lib/crm/payload-db";
import { registrarInteracao } from "@/lib/crm/registrar";

/**
 * Descadastro pelo link "Sair da lista" dos e-mails. Abrir o link (GET) só mostra o botão: filtro de segurança
 * de e-mail abre todo link sozinho. Quem descadastra é o POST, do botão ou do clique único do provedor
 * (RFC 8058, corpo `List-Unsubscribe=One-Click`), na mesma URL, com o lead e o token na query.
 */

type Lista = {
  campo: "marketingOptOut" | "nurtureOptOut";
  token: (leadId: string | number, email: string) => string;
  /** O que a pessoa deixa de receber. */
  pergunta: string;
  confirmacao: string;
};

const page = (title: string, msg: string, extra = "") => `<!doctype html><html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#f6f5f1;font-family:Arial,Helvetica,sans-serif;color:#15191f">
<div style="max-width:480px;margin:80px auto;padding:0 20px;text-align:center">
  <div style="background:#fff;border:1px solid #d9dce1;border-radius:14px;padding:36px 28px">
    <div style="color:#C1A160;font-weight:700;letter-spacing:.5px;font-size:13px">EMPRESARIAL ACADEMY</div>
    <h1 style="font-size:20px;margin:14px 0 10px;color:#1D2B3C">${title}</h1>
    <p style="font-size:15px;line-height:1.6;color:#5b626e;margin:0">${msg}</p>${extra}
    <p style="margin:22px 0 0"><a href="https://empresarialacademy.com" style="color:#8a6a1f;font-weight:600">Voltar ao site</a></p>
  </div>
</div></body></html>`;

const html = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });

const BOTAO = `
    <form method="post" style="margin:22px 0 0"><button type="submit" style="background:#1D2B3C;color:#fff;border:0;border-radius:8px;padding:13px 24px;font-size:15px;font-weight:700;cursor:pointer">Confirmar descadastro</button></form>`;

async function responder(request: Request, lista: Lista, sair: boolean): Promise<Response> {
  const url = new URL(request.url);
  const id = url.searchParams.get("l") || "";
  const token = url.searchParams.get("t") || "";
  if (!id || !token) {
    return html(page("Link inválido", "Este link de descadastro está incompleto."), 400);
  }

  try {
    const payload = await getPayloadClient();
    const lead = await payload.findByID({ collection: "leads", id, depth: 0 });
    if (!lead || lista.token(lead.id, lead.email || "") !== token) {
      return html(page("Link inválido", "Não foi possível validar este link de descadastro."), 400);
    }
    if (!sair) return html(page("Sair da lista", lista.pergunta, BOTAO));

    if (!lead[lista.campo]) {
      await payload.update({
        collection: "leads",
        id: lead.id,
        data: { [lista.campo]: true },
      });
    }
    // CRM: o pedido de saída vira interação e move o lead para "Saiu da lista" (opt-out global).
    try {
      await registrarInteracao(crmDb(payload), {
        leadId: lead.id,
        canal: "email",
        direcao: "entrada",
        tipo: "descadastro",
        metadados: { origem: lista.campo },
        chave: `descadastro:${lead.id}:${lista.campo}`,
      });
    } catch (e) {
      payload.logger.error(`[crm] descadastro não registrado: ${e}`);
    }
    return html(page("Descadastro confirmado", lista.confirmacao));
  } catch {
    return html(page("Link inválido", "Não foi possível validar este link de descadastro."), 400);
  }
}

export const rotasDeDescadastro = (lista: Lista) => ({
  GET: (request: Request) => responder(request, lista, false),
  POST: (request: Request) => responder(request, lista, true),
});
