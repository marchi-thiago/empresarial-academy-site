import type { Payload } from "payload";
import { describe, expect, it, vi } from "vitest";
import { DDD_SEM_NONO, finalDoWhatsapp, normalizarEmail, normalizarHandle, PREFIXO_BR, temReferencia } from "./identificar";
import { encontrarLead } from "./payload-db";

describe("identificação do lead", () => {
  it("normaliza o @ do Instagram", () => {
    expect(normalizarHandle("@JM_Metalurgica")).toBe("jm_metalurgica");
    expect(normalizarHandle("https://www.instagram.com/JM_Metalurgica/?hl=pt")).toBe("jm_metalurgica");
  });
  it("normaliza e-mail e WhatsApp pelo final", () => {
    expect(normalizarEmail("  Fulano@Empresa.com ")).toBe("fulano@empresa.com");
    expect(finalDoWhatsapp("+55 (11) 93340-0264")).toBe("11933400264");
    expect(finalDoWhatsapp("933400264")).toBeNull();
  });
  it("celular sem o nono dígito casa com o mesmo número com o 9, nos dois sentidos", () => {
    for (const v of ["+55 (11) 98765-4321", "11987654321", "551187654321", "(11) 8765-4321", "011 98765-4321"]) {
      expect(finalDoWhatsapp(v)).toBe("11987654321");
    }
    expect(finalDoWhatsapp("55 8765-4321")).toBe("55987654321"); // DDD 55, não DDI
    expect(finalDoWhatsapp("+55 55 98765-4321")).toBe("55987654321");
  });
  it("código de operadora e zero depois do 55 não mudam a chave", () => {
    for (const v of ["015 (11) 98765-4321", "0 41 11 8765-4321", "+55 (0)(11) 98765-4321", "55 015 11 98765-4321", "550118765-4321"]) {
      expect(finalDoWhatsapp(v)).toBe("11987654321");
    }
    expect(finalDoWhatsapp("00 11 98765-4321")).toBe("11987654321");
    expect(finalDoWhatsapp("0 55 98765-4321")).toBe("55987654321");
  });
  it("fixo não ganha o 9 e número de um DDD não vira de outro", () => {
    expect(finalDoWhatsapp("(11) 3340-0264")).toBe("1133400264");
    expect(finalDoWhatsapp("+55 11 3340-0264")).toBe("1133400264");
    expect(finalDoWhatsapp("+55 11 5340-0264")).toBe("1153400264");
    expect(finalDoWhatsapp("55 19 8765-4321")).not.toBe(finalDoWhatsapp("51 98765-4321"));
    expect(finalDoWhatsapp("+351 912 345 678")).toBe("351912345678");
  });
  it("a busca no banco usa a mesma chave e as mesmas expressões", async () => {
    const query = vi.fn().mockResolvedValue({ rows: [{ id: 7 }] });
    const payload = { db: { pool: { query } } } as unknown as Payload;
    expect(await encontrarLead(payload, { whatsapp: "551187654321" })).toBe(7);
    expect(await encontrarLead(payload, { whatsapp: "+55 11 98765-4321" })).toBe(7);
    expect(query.mock.calls[0]).toEqual(query.mock.calls[1]);
    expect(query.mock.calls[0][1]).toEqual(["11987654321", PREFIXO_BR, DDD_SEM_NONO]);
  });
  it("exige ao menos uma referência", () => {
    expect(temReferencia({})).toBe(false);
    expect(temReferencia({ email: "sem-arroba" })).toBe(false);
    expect(temReferencia({ hunterId: 0 })).toBe(true);
    expect(temReferencia({ whatsapp: "11933400264" })).toBe(true);
  });
});
