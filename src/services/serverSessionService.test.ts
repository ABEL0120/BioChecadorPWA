import { describe, it, expect, beforeEach } from "vitest";
import { serverSessionService } from "./serverSessionService";

describe("serverSessionService", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("guarda, recupera y limpia correctamente el token administrativo en sessionStorage", () => {
    const futuro = new Date(Date.now() + 60_000).toISOString();
    serverSessionService.setAdminSession("adm-xyz", futuro);
    expect(serverSessionService.getAdminToken()).toBe("adm-xyz");

    serverSessionService.clearAdminSession();
    expect(serverSessionService.getAdminToken()).toBeNull();
  });

  it("expira automáticamente el token administrativo cuando pasó la fecha", () => {
    const pasado = new Date(Date.now() - 1_000).toISOString();
    serverSessionService.setAdminSession("adm-expired", pasado);
    expect(serverSessionService.getAdminToken()).toBeNull();
  });
});
