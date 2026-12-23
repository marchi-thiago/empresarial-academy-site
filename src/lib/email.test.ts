import { afterEach, describe, expect, it, vi } from "vitest";
import { sendLeadEmail } from "./email";

const lead = { subject: "Nova captação — Pop-up", fields: { Nome: "Ana", WhatsApp: "11988887777", Empresa: "" } };

describe("aviso de lead novo", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("avisa o Thiago no WhatsApp com os dados do lead", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("SMTP_HOST", "");
    vi.stubEnv("EA_FLOW_URL", "https://flow.test");
    vi.stubEnv("EA_FLOW_API_KEY", "k");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendLeadEmail(lead);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://flow.test/api/avisos/dono");
    expect(JSON.parse(init.body).texto).toBe("🔔 Nova captação — Pop-up\n\nNome: Ana\nWhatsApp: 11988887777");
  });

  it("EA Flow fora do ar não derruba o formulário", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("SMTP_HOST", "");
    vi.stubEnv("EA_FLOW_URL", "https://flow.test");
    vi.stubEnv("EA_FLOW_API_KEY", "k");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("fora do ar")));
    await expect(sendLeadEmail(lead)).resolves.toEqual({ ok: false, via: "console" });
  });
});
