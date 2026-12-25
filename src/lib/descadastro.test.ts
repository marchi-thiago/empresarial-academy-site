import { beforeEach, describe, expect, it, vi } from "vitest";

const findByID = vi.fn();
const update = vi.fn();
const registrar = vi.fn();

vi.mock("@/lib/payload", () => ({ getPayloadClient: async () => ({ findByID, update, logger: { error: vi.fn() } }) }));
vi.mock("@/lib/crm/payload-db", () => ({ crmDb: () => ({}) }));
vi.mock("@/lib/crm/registrar", () => ({ registrarInteracao: (...a: unknown[]) => registrar(...a) }));

import * as marketing from "@/app/api/marketing/sair/route";
import * as nutricao from "@/app/api/nutricao/sair/route";
import { marketingOptOutUrl } from "./email-marketing";
import { optOutUrl } from "./nurture-emails";

const LEAD = { id: 7, email: "ana@exemplo.com" };

beforeEach(() => {
  findByID.mockReset().mockResolvedValue({ ...LEAD });
  update.mockReset();
  registrar.mockReset().mockResolvedValue({ ok: true });
});

describe.each([
  ["marketing", marketing, marketingOptOutUrl(LEAD.id, LEAD.email), "marketingOptOut"],
  ["nutricao", nutricao, optOutUrl(LEAD.id, LEAD.email), "nurtureOptOut"],
] as const)("/api/%s/sair", (_nome, rota, url, campo) => {
  it("abrir o link não descadastra: mostra o botão que faz POST na mesma URL", async () => {
    const r = await rota.GET(new Request(url));
    const corpo = await r.text();
    expect(r.status).toBe(200);
    expect(update).not.toHaveBeenCalled();
    expect(registrar).not.toHaveBeenCalled();
    expect(corpo).toContain('<form method="post"');
    expect(corpo).not.toContain("action=");
    expect(corpo).toContain("EMPRESARIAL ACADEMY");
  });

  it.each([
    ["botão da página", ""],
    ["clique único do provedor (RFC 8058)", "List-Unsubscribe=One-Click"],
  ])("POST descadastra: %s", async (_origem, body) => {
    const r = await rota.POST(new Request(url, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body }));
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Descadastro confirmado");
    expect(update).toHaveBeenCalledWith({ collection: "leads", id: 7, data: { [campo]: true } });
    expect(registrar.mock.calls[0][1]).toMatchObject({ leadId: 7, tipo: "descadastro", chave: `descadastro:7:${campo}` });
  });

  it("token errado: 400 sem botão e sem gravar", async () => {
    const errado = url.replace(/t=.*/, "t=errado");
    const g = await rota.GET(new Request(errado));
    expect(g.status).toBe(400);
    expect(await g.text()).not.toContain("<form");
    expect((await rota.POST(new Request(errado, { method: "POST" }))).status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });
});
