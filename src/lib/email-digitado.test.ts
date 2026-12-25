import { beforeEach, describe, expect, it, vi } from "vitest";

const salvar = vi.fn();
vi.mock("@/lib/leads", () => ({ saveLead: (...a: unknown[]) => salvar(...a) }));
vi.mock("@/lib/email", () => ({ sendLeadEmail: vi.fn(), sendMail: vi.fn() }));
vi.mock("@/lib/rdstation", () => ({ sendRdConversion: vi.fn() }));
vi.mock("@/lib/ea-flow-bridge", () => ({ enviarWhatsappDoSite: vi.fn(), notifyEaFlowLead: vi.fn() }));
vi.mock("@/lib/payload", () => ({ getPayloadClient: vi.fn() }));

import { POST as contato } from "@/app/api/contato/route";
import { POST as newsletter } from "@/app/api/newsletter/route";
import { avisoDoEmail, sugerirEmail } from "./email-digitado";

describe("domínio de e-mail digitado errado", () => {
  it.each([
    ["gmial.com", "gmail.com"],
    ["gmail.con", "gmail.com"],
    ["gmail.co", "gmail.com"],
    ["gmail.com.br", "gmail.com"],
    ["GMAI.com", "gmail.com"],
    ["hotmial.com", "hotmail.com"],
    ["outlok.com", "outlook.com"],
    ["yaho.com.br", "yahoo.com.br"],
  ])("%s sugere %s", (errado, certo) => expect(sugerirEmail(`Ana@${errado}`)).toBe(`Ana@${certo}`));

  it.each(["gmail.com", "hotmail.com.br", "outlook.com.br", "yahoo.com.br", "ymail.com", "mail.com", "email.com", "uol.com.br", "bol.com.br", "gmx.com", "empresa.com.br", "gmaq.com.br"])(
    "%s não gera sugestão",
    (d) => expect(sugerirEmail(`ana@${d}`)).toBeNull(),
  );

  it("sem sugestão, avisa só quando o domínio não recebe e-mail", async () => {
    expect(await avisoDoEmail("ana@empresa.com.br", async () => true)).toBeNull();
    expect(await avisoDoEmail("ana@empresa.con", async () => false)).toContain("empresa.con");
  });
});

describe.each([
  ["/api/contato", contato],
  ["/api/newsletter", newsletter],
])("%s", (_nome, POST) => {
  const enviar = (extra: object) =>
    POST(
      new Request("https://site.test/api", {
        method: "POST",
        body: JSON.stringify({ nome: "Ana", email: "ana@gmial.com", telefone: "11987654321", mensagem: "Quero conversar.", consentimento: true, ...extra }),
      }),
    );
  beforeEach(() => salvar.mockReset().mockResolvedValue(null));

  it("avisa com a sugestão e não grava; reenviar o mesmo endereço passa", async () => {
    const r = await enviar({ conferirEmail: true });
    expect(r.status).toBe(422);
    expect((await r.json()).errors.email).toContain("ana@gmail.com");
    expect(salvar).not.toHaveBeenCalled();

    expect((await enviar({ conferirEmail: false })).status).toBe(200);
    expect(salvar).toHaveBeenCalledOnce();
  });

  it("quem não sabe mostrar o aviso (página em cache) não é barrado", async () => {
    expect((await enviar({})).status).toBe(200);
  });
});
