const ADMIN_TOKEN_KEY = "biochecador_admin_token";
const ADMIN_TOKEN_EXP_KEY = "biochecador_admin_token_exp";

const isIsoExpired = (expIso: string | null): boolean => {
  if (!expIso) return true;
  const ts = Date.parse(expIso);
  if (Number.isNaN(ts)) return true;
  return ts <= Date.now();
};

export const serverSessionService = {
  getAdminToken: (): string | null => {
    try {
      const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
      const exp = sessionStorage.getItem(ADMIN_TOKEN_EXP_KEY);
      if (!token || isIsoExpired(exp)) {
        if (token || exp) {
          serverSessionService.clearAdminSession();
        }
        return null;
      }
      return token;
    } catch {
      return null;
    }
  },

  setAdminSession: (adminToken: string, expiraUtc: string): void => {
    try {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, adminToken);
      sessionStorage.setItem(ADMIN_TOKEN_EXP_KEY, expiraUtc);
    } catch {}
  },

  clearAdminSession: (): void => {
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      sessionStorage.removeItem(ADMIN_TOKEN_EXP_KEY);
    } catch {}
  },
};
