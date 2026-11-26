import { useState, useCallback } from "react";
import { servidoresApi } from "../api/servidoresApi";
import { serverSessionService } from "../services/serverSessionService";

interface UseAccesoServidoresOptions {
  onAutorizado: () => void;
  onError: (mensaje: string) => void;
}

export const useAccesoServidores = ({
  onAutorizado,
  onError,
}: UseAccesoServidoresOptions) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [clave, setClave] = useState("");
  const [mostrarClave, setMostrarClave] = useState(false);
  const [validando, setValidando] = useState(false);

  const autenticar = useCallback(
    async (claveRaw: string) => {
      const claveLimpia = claveRaw.trim().toUpperCase();
      if (!claveLimpia || validando) return;

      setValidando(true);
      try {
        const res = await servidoresApi.autorizar(claveLimpia);
        if (res.success && res.data) {
          serverSessionService.setAdminSession(
            res.data.adminToken,
            res.data.expiraUtc,
          );
          setClave("");
          setMostrarClave(false);
          setShowAuthModal(false);
          onAutorizado();
        } else {
          onError(res.message || "Clave incorrecta.");
        }
      } finally {
        setValidando(false);
      }
    },
    [onAutorizado, onError, validando],
  );

  const abrirAccesoOculto = useCallback(
    async (claveEnInput?: string) => {
      if (serverSessionService.getAdminToken()) {
        onAutorizado();
        return;
      }

      const previa = (claveEnInput || "").trim();
      if (previa.length > 0) {
        await autenticar(previa);
        return;
      }

      setClave("");
      setMostrarClave(false);
      setShowAuthModal(true);
    },
    [autenticar, onAutorizado],
  );

  const cerrarModal = useCallback(() => {
    if (!validando) {
      setShowAuthModal(false);
    }
  }, [validando]);

  return {
    showAuthModal,
    clave,
    setClave,
    mostrarClave,
    setMostrarClave,
    validando,
    autenticar,
    abrirAccesoOculto,
    cerrarModal,
  };
};
