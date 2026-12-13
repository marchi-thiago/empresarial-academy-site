import { describe, expect, it } from "vitest";
import { cadenciaVencida, canaisDisponiveis, elegivel, type LeadCadencia } from "./cadencia";

const hoje = new Date("2026-12-14T03:00:00Z");
const lead = (x: Partial<LeadCadencia> = {}): LeadCadencia => ({
  id: 1, etapa: "em_cadencia", temperatura: "frio", pausada: false, optOut: false,
  email: "compras@empresa.com.br", instagram: null, whatsapp: null, canaisEncerrados: [],
  statusEntrega: { email: "nao_enviado", whatsapp: "nao_enviado", dm: "falhou", linkedin: "nao_enviado" },
  primeiroToqueEm: new Date("2026-10-02T12:00:00Z"), linkedinDecisor: false, ...x,
});

describe("cadência vencida e kit sem e-mail", () => {
  it("passou dos 21 dias do 1º toque: vencida e fora da cadência", () => {
    expect(cadenciaVencida(lead(), [], hoje)).toBe(true);
    expect(elegivel(lead(), [], hoje)).toBe(false);
  });
  it("dentro da janela ou pausada: não é vencida", () => {
    expect(cadenciaVencida(lead({ primeiroToqueEm: new Date("2026-12-10T12:00:00Z") }), [], hoje)).toBe(false);
    expect(cadenciaVencida(lead({ pausada: true }), [], hoje)).toBe(false);
  });
  it("kit sem texto de e-mail: e-mail não é canal e o lead não entra só por ele", () => {
    const l = lead({ semTextoDeEmail: true, primeiroToqueEm: null });
    expect(canaisDisponiveis(l).has("email")).toBe(false);
    expect(elegivel(l, [], hoje)).toBe(false);
  });
});
