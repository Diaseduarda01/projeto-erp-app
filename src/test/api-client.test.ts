import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const BASE_URL = "http://localhost:3333";

describe("api-client — error handling", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn();
    localStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("lança erro com mensagem do backend em resposta de erro JSON", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ message: "Conflito de horário: sala ou funcionário já ocupados neste período" }),
    } as Response);

    const { request } = await import("@/lib/api-client");
    await expect(request("/agendamentos", { method: "POST" })).rejects.toMatchObject({
      message: "Conflito de horário: sala ou funcionário já ocupados neste período",
      status: 409,
    });
  });

  it("lança erro genérico quando a resposta não é JSON", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => { throw new Error("not json"); },
    } as unknown as Response);

    const { request } = await import("@/lib/api-client");
    await expect(request("/qualquer")).rejects.toMatchObject({ status: 500 });
  });

  it("retorna undefined para resposta 204", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      status: 204,
      text: async () => "",
    } as unknown as Response);

    const { request } = await import("@/lib/api-client");
    const result = await request("/agendamentos/id/cancelar", { method: "PATCH" });
    expect(result).toBeUndefined();
  });

  it("anexa Authorization header quando token está no localStorage", async () => {
    localStorage.setItem("accessToken", "meu-token-jwt");
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ data: [] }),
    } as unknown as Response);

    const { request } = await import("@/lib/api-client");
    await request("/clientes");

    expect(vi.mocked(global.fetch)).toHaveBeenCalledWith(
      expect.stringContaining("/clientes"),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer meu-token-jwt" }),
      })
    );
  });
});
