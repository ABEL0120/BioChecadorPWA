import { useState, useEffect, useRef, useCallback } from "react";
import {
  locationService,
  GpsLocationResult,
} from "../services/locationService";
import { biometricService } from "../services/biometricService";
import { offlineSyncService } from "../services/offlineSyncService";
import { timeService } from "../services/timeService";
import { checadorApi } from "../api/checadorApi";
import { useAuthSession } from "../context/AuthSessionContext";
import {
  useValidacionMarcaje,
  MovimientoPermitido,
} from "./useValidacionMarcaje";
import { formatError } from "../utils/errorHandler";
import {
  esMismoDiaLocal,
  obtenerEstadoMovimientosHoy,
} from "../utils/movimientoEstadoHelper";
import { useNetworkStatus } from "./useNetworkStatus";
import { RegistroChecadaResponseDto } from "../types/api";
import {
  isPushSupported,
  suscribirNotificaciones,
  obtenerConfiguracionLocal,
  guardarConfiguracionLocal,
  limpiarSuscripcionLocal,
  getNotificationPermission,
} from "../services/pushNotificationService";

export const useHome = () => {
  const [rfc, setRfc] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    offlineSyncService
      .obtenerConfiguracion<string>("last_rfc")
      .then((savedRfc) => {
        if (savedRfc) {
          setRfc(savedRfc);
        }
      });
  }, []);

  const [enrolling, setEnrolling] = useState<boolean>(false);
  const [marking, setMarking] = useState<boolean>(false);
  const [showReenrollButton, setShowReenrollButton] = useState<boolean>(false);
  const [fetchingGps, setFetchingGps] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<GpsLocationResult | null>(
    null,
  );

  const {
    user: resultado,
    login,
    logout: authLogout,
    refresh,
    isLoadingSession,
  } = useAuthSession();

  const watchIdRef = useRef<number | null>(null);
  const solicitandoNotificacionesRef = useRef<boolean>(false);

  const solicitarPermisoNotificacionesNativo = async (rfcUsuario: string) => {
    if (!isPushSupported() || solicitandoNotificacionesRef.current) return;
    const config = obtenerConfiguracionLocal();
    const perm = getNotificationPermission();
    if (config.desactivadoManualmente || perm === "denied") return;
    solicitandoNotificacionesRef.current = true;
    try {
      const deviceName = biometricService.getDeviceName();
      const res = await suscribirNotificaciones(rfcUsuario, deviceName);
      if (res.success) {
        login({ tieneSuscripcionPush: true });
      } else {
        const currentPerm = getNotificationPermission();
        if (currentPerm === "denied") {
          guardarConfiguracionLocal({
            desactivadoManualmente: true,
            activo: false,
          });
          await limpiarSuscripcionLocal().catch(() => {});
        }
      }
    } catch {
    } finally {
      solicitandoNotificacionesRef.current = false;
    }
  };

  useEffect(() => {
    if (resultado && resultado.existe) {
      watchIdRef.current = locationService.seguirUbicacionActual(
        (loc) => {
          setUserLocation(loc);
        },
        () => {},
      );
    } else {
      if (watchIdRef.current !== null) {
        locationService.detenerSeguimiento(watchIdRef.current);
        watchIdRef.current = null;
      }
    }
    return () => {
      if (watchIdRef.current !== null) {
        locationService.detenerSeguimiento(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [resultado?.rfc]);

  useEffect(() => {
    if (
      resultado &&
      resultado.rfc &&
      resultado.tieneBiometria &&
      isPushSupported()
    ) {
      const perm = getNotificationPermission();
      const config = obtenerConfiguracionLocal();
      if (resultado.tieneSuscripcionPush === false) {
        limpiarSuscripcionLocal().catch(() => {});
        if (config.desactivadoManualmente || perm === "denied") return;
        if (perm === "default") {
          solicitarPermisoNotificacionesNativo(resultado.rfc);
        }
      } else {
        if (!config.activo) {
          guardarConfiguracionLocal({
            activo: true,
            desactivadoManualmente: false,
          });
        }
      }
    }
  }, [
    resultado?.rfc,
    resultado?.tieneBiometria,
    resultado?.tieneSuscripcionPush,
  ]);

  const {
    isValido,
    motivoBloqueo,
    mensajeAdvertencia,
    siguienteMovimiento,
    distanciaMetros,
    toleranciaDeadline,
  } = useValidacionMarcaje(resultado, userLocation);

  const [registroResult, setRegistroResult] =
    useState<RegistroChecadaResponseDto | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState<boolean>(false);

  const [toastState, setToastState] = useState<{
    show: boolean;
    message: string;
    color: string;
  }>({
    show: false,
    message: "",
    color: "danger",
  });

  const [alertState, setAlertState] = useState<{
    show: boolean;
    message: string;
    title: string;
  }>({
    show: false,
    message: "",
    title: "",
  });

  const [hasPendingOffline, setHasPendingOffline] = useState<boolean>(false);
  const [hasPendingSolicitud, setHasPendingSolicitud] =
    useState<boolean>(false);
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const isOnline = useNetworkStatus();
  const prevIsOnlineRef = useRef<boolean>(isOnline);

  const esResultadoOfflineLocal = (
    res: RegistroChecadaResponseDto | null,
  ): boolean => {
    const mensaje = res?.mensaje?.toLowerCase() || "";
    return (
      mensaje.includes("guardado localmente") ||
      mensaje.includes("modo offline")
    );
  };

  useEffect(() => {
    const wasOnline = prevIsOnlineRef.current;
    prevIsOnlineRef.current = isOnline;
    if (!wasOnline && isOnline) {
      setRegistroResult((prev) =>
        esResultadoOfflineLocal(prev) ? null : prev,
      );
    }
  }, [isOnline]);

  useEffect(() => {
    if (
      registroResult?.fechaHora &&
      !esMismoDiaLocal(registroResult.fechaHora)
    ) {
      setRegistroResult(null);
    }
  }, [resultado?.fechaGuardadoLocal, registroResult?.fechaHora]);

  useEffect(() => {
    if (!resultado?.rfc) {
      setCooldownSeconds(0);
      return;
    }

    const key = `checador_cooldown_${resultado.rfc}`;

    const updateCooldown = () => {
      let storedUntil = sessionStorage.getItem(key);
      if (!storedUntil) {
        storedUntil = localStorage.getItem(key);
        if (storedUntil) {
          sessionStorage.setItem(key, storedUntil);
          localStorage.removeItem(key);
        }
      }

      if (!storedUntil) {
        setCooldownSeconds((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const until = parseInt(storedUntil, 10);
      if (isNaN(until)) {
        sessionStorage.removeItem(key);
        localStorage.removeItem(key);
        setCooldownSeconds((prev) => (prev === 0 ? prev : 0));
        return;
      }

      const remaining = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      if (remaining <= 0) {
        sessionStorage.removeItem(key);
        localStorage.removeItem(key);
        setCooldownSeconds((prev) => (prev === 0 ? prev : 0));
        return;
      }

      setCooldownSeconds(remaining);
    };

    updateCooldown();

    const interval = setInterval(updateCooldown, 1000);

    const handleResume = () => {
      updateCooldown();
    };

    document.addEventListener("visibilitychange", handleResume);
    window.addEventListener("focus", handleResume);
    window.addEventListener("pageshow", handleResume);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleResume);
      window.removeEventListener("focus", handleResume);
      window.removeEventListener("pageshow", handleResume);
    };
  }, [resultado?.rfc]);

  const iniciarCooldownMarcaje = (rfcStr: string) => {
    const totalSegundos = 60;
    const until = Date.now() + totalSegundos * 1000;
    sessionStorage.setItem(`checador_cooldown_${rfcStr}`, until.toString());
    setCooldownSeconds(totalSegundos);
  };

  useEffect(() => {
    const checkPending = async () => {
      if (!resultado?.rfc) {
        setHasPendingOffline(false);
        return;
      }
      try {
        const pending = await offlineSyncService.obtenerChecadasPendientes();
        const has = pending.some((p) => p.rfc === resultado.rfc);
        setHasPendingOffline(has);
      } catch {
        setHasPendingOffline(false);
      }
    };

    checkPending();

    const handleStateChange = () => {
      checkPending();
    };

    const handleSyncCompleted = () => {
      checkPending();
      setRegistroResult((prev) =>
        esResultadoOfflineLocal(prev) ? null : prev,
      );
    };

    window.addEventListener("offline", handleStateChange);
    window.addEventListener("online", handleSyncCompleted);
    window.addEventListener("offline-sync-completed", handleSyncCompleted);
    window.addEventListener("storage", handleStateChange);
    window.addEventListener("focus", handleStateChange);
    document.addEventListener("visibilitychange", handleStateChange);

    return () => {
      window.removeEventListener("offline", handleStateChange);
      window.removeEventListener("online", handleSyncCompleted);
      window.removeEventListener("offline-sync-completed", handleSyncCompleted);
      window.removeEventListener("storage", handleStateChange);
      window.removeEventListener("focus", handleStateChange);
      document.removeEventListener("visibilitychange", handleStateChange);
    };
  }, [resultado?.rfc]);

  useEffect(() => {
    biometricService.isPlatformAvailable().then((available) => {
      setBiometricAvailable(available);
    });
  }, []);

  const handleRefresh = (event: CustomEvent) => {
    biometricService.isPlatformAvailable().then((available) => {
      setBiometricAvailable(available);
      event.detail.complete();
    });
  };

  const handleObtenerGpsMapa = async () => {
    setFetchingGps(true);
    try {
      const loc = await locationService.obtenerUbicacionActual();
      setUserLocation(loc);
      setToastState({
        show: true,
        message: "Ubicación GPS actualizada en el mapa.",
        color: "success",
      });
    } catch (err: any) {
      setAlertState({
        show: true,
        message: formatError(err, "Error al obtener GPS."),
        title: "Error GPS",
      });
    } finally {
      setFetchingGps(false);
    }
  };

  const handleVerificarRfc = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanRfc = rfc.trim().toUpperCase();

    if (!cleanRfc) {
      setAlertState({
        show: true,
        message: "Ingresa un RFC de 12 o 13 caracteres para consultar.",
        title: "Error",
      });
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setRegistroResult(null);

    try {
      const deviceName = biometricService.getDeviceName();
      const response = await checadorApi.verificarRfc(cleanRfc, deviceName);
      if (response.success && response.data && response.data.existe) {
        offlineSyncService.guardarConfiguracion("last_rfc", cleanRfc);

        const pendingKey = `solicitud_pendiente_${cleanRfc}`;
        const savedTimestamp = localStorage.getItem(pendingKey);
        if (!response.data.tieneBiometria) {
          localStorage.removeItem(pendingKey);
          setHasPendingSolicitud(false);
        } else if (savedTimestamp) {
          const timeElapsed = Date.now() - parseInt(savedTimestamp, 10);
          if (timeElapsed < 24 * 60 * 60 * 1000) {
            setHasPendingSolicitud(true);
          } else {
            localStorage.removeItem(pendingKey);
            setHasPendingSolicitud(false);
          }
        } else {
          setHasPendingSolicitud(false);
        }

        login(response.data);
        locationService
          .obtenerUbicacionActual()
          .then((loc) => setUserLocation(loc))
          .catch(() => {});

        if (response.data.tieneBiometria && isPushSupported()) {
          const config = obtenerConfiguracionLocal();
          const perm = getNotificationPermission();
          if (response.data.tieneSuscripcionPush === false) {
            limpiarSuscripcionLocal().catch(() => {});
            if (!config.desactivadoManualmente && perm === "default") {
              solicitarPermisoNotificacionesNativo(cleanRfc);
            }
          }
        }
      } else {
        setErrorMsg(response.message || "RFC no encontrado en el sistema.");
      }
    } catch (err: any) {
      setErrorMsg(
        formatError(err, "Error al conectar con la API de Reloj Nomina."),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnrolarBiometria = async () => {
    if (!resultado || !resultado.rfc) return;
    setEnrolling(true);
    sessionStorage.setItem("enrolling_biometric", "true");
    try {
      const biometricData = await biometricService.enrolarBiometriaNativa(
        resultado.rfc,
        resultado.nombre || "",
      );
      const response = await checadorApi.enrolar({
        rfc: resultado.rfc,
        credentialId: biometricData.credentialId,
        publicKey: biometricData.publicKey,
        dispositivo: biometricData.dispositivo,
        userAgent: biometricData.userAgent,
      });
      if (response.success) {
        login({
          tieneBiometria: true,
          credentialId: biometricData.credentialId,
        });
        setShowReenrollButton(false);
        localStorage.removeItem(`solicitud_pendiente_${resultado.rfc}`);
        setHasPendingSolicitud(false);
        if (isPushSupported()) {
          const config = obtenerConfiguracionLocal();
          const perm = getNotificationPermission();
          if (!config.desactivadoManualmente && perm !== "denied") {
            solicitarPermisoNotificacionesNativo(resultado.rfc);
          }
        }
        setAlertState({
          show: true,
          message: "Biometría registrada correctamente.",
          title: "Éxito",
        });
      } else {
        setAlertState({
          show: true,
          message: response.message || "No se pudo registrar la biometría.",
          title: "Error",
        });
      }
    } catch (err: any) {
      const msg = formatError(err, "Error durante la captura biométrica.");
      setAlertState({
        show: true,
        message: msg,
        title: "Error",
      });
    } finally {
      setTimeout(() => {
        sessionStorage.removeItem("enrolling_biometric");
      }, 2000);
      setEnrolling(false);
    }
  };

  const handleMarcarAsistencia = async (
    movimientoSeleccionado: MovimientoPermitido,
  ) => {
    if (!resultado || !resultado.rfc) return;
    setMarking(true);
    setRegistroResult(null);

    const guardarOffline = async (
      fechaHora: string,
      loc: GpsLocationResult,
      credId: string,
      disp: string,
    ) => {
      await offlineSyncService.guardarChecadaLocal({
        rfc: resultado.rfc!,
        credentialId: credId,
        latitud: loc.latitud,
        longitud: loc.longitud,
        dispositivo: disp,
        tipoMovimiento: movimientoSeleccionado,
        fechaHora,
        FechaHora: fechaHora,
      });

      setRegistroResult({
        dentroDeRango: true,
        distanciaMetros: 0,
        fechaHora,
        mensaje: "Guardado localmente. Se sincronizará al conectarse a red.",
        nombre: resultado.nombre || resultado.rfc || "",
        rfc: resultado.rfc!,
        empresa: resultado.razonSocial || "Tu Empresa",
      });

      setHasPendingOffline(true);
      iniciarCooldownMarcaje(resultado.rfc!);

      const { tieneSalidaHoy: yaTuvoSalidaHoy } =
        obtenerEstadoMovimientosHoy(resultado);
      const huboSalidaOffline =
        yaTuvoSalidaHoy ||
        movimientoSeleccionado === "SALIDA" ||
        movimientoSeleccionado.includes("SALIDA");

      login({
        ultimoMovimientoHoy: movimientoSeleccionado,
        tieneSalidaHoy: huboSalidaOffline,
      });

      setAlertState({
        show: true,
        message: `Asistencia (${movimientoSeleccionado}) guardada localmente (Modo Offline). Se sincronizará automáticamente cuando haya conexión.`,
        title: "Éxito (Modo Offline)",
      });
    };

    try {
      let location: GpsLocationResult =
        userLocation ||
        locationService.getUltimaUbicacionConocida() || {
          latitud: 0,
          longitud: 0,
          accuracy: 0,
        };

      if (!userLocation && !locationService.getUltimaUbicacionConocida()) {
        try {
          const fresh = await locationService.obtenerUbicacionActual();
          if (fresh) {
            location = fresh;
            setUserLocation(fresh);
          }
        } catch {
          location = { latitud: 0, longitud: 0, accuracy: 0 };
        }
      } else {
        locationService
          .obtenerUbicacionActual()
          .then((fresh) => {
            if (fresh) setUserLocation(fresh);
          })
          .catch(() => {});
      }

      setToastState({
        show: true,
        message: "Paso 2/2: Verificando sensor biométrico...",
        color: "primary",
      });

      if (!biometricService.isSupported()) {
        throw new Error(
          "Este navegador no soporta verificación biométrica WebAuthn. Ábrelo desde Safari o Chrome.",
        );
      }

      const authData = await biometricService.autenticarBiometriaNativa(
        resultado.rfc,
        resultado.credentialId,
      );
      const credentialId = authData.credentialId;
      const dispositivo = authData.dispositivo;

      const fechaHoraMarcaje = timeService.nowIsoLocal();

      if (!navigator.onLine) {
        await guardarOffline(
          fechaHoraMarcaje,
          location,
          credentialId,
          dispositivo,
        );
        return;
      }

      try {
        const response = await checadorApi.marcar({
          rfc: resultado.rfc,
          credentialId,
          latitud: location.latitud,
          longitud: location.longitud,
          dispositivo,
          tipoMovimiento: movimientoSeleccionado,
          fechaHora: fechaHoraMarcaje,
          FechaHora: fechaHoraMarcaje,
        });

        if (response.data) {
          iniciarCooldownMarcaje(resultado.rfc);
          setRegistroResult(response.data);
          const { tieneSalidaHoy: yaTuvoSalidaHoy } =
            obtenerEstadoMovimientosHoy(resultado);
          const huboSalidaOnline =
            yaTuvoSalidaHoy ||
            movimientoSeleccionado === "SALIDA" ||
            movimientoSeleccionado.includes("SALIDA");

          login({
            ultimoMovimientoHoy: movimientoSeleccionado,
            tieneSalidaHoy: huboSalidaOnline,
          });
          setAlertState({
            show: true,
            message:
              response.message ||
              `¡Asistencia (${movimientoSeleccionado}) registrada exitosamente!`,
            title:
              response.data.dentroDeRango || resultado.trabajoRemoto === "S"
                ? "Éxito"
                : "Fuera de Rango",
          });
        } else {
          setAlertState({
            show: true,
            message:
              response.message ||
              "No se pudo registrar el marcaje de asistencia.",
            title: "Error",
          });
        }
      } catch (apiErr: any) {
        const isNetworkError =
          !navigator.onLine ||
          Boolean(apiErr?.isAxiosError && !apiErr?.response) ||
          !apiErr?.response ||
          apiErr?.code === "ERR_NETWORK" ||
          apiErr?.code === "ECONNABORTED" ||
          String(apiErr?.message || "")
            .toLowerCase()
            .includes("network error") ||
          String(apiErr?.message || "")
            .toLowerCase()
            .includes("timeout") ||
          (apiErr?.response && apiErr.response.status >= 500);

        if (isNetworkError) {
          await guardarOffline(
            fechaHoraMarcaje,
            location,
            credentialId,
            dispositivo,
          );
          return;
        }

        throw apiErr;
      }
    } catch (err: any) {
      const msg = formatError(err, "Error al registrar la asistencia.");
      const errorString = (
        String(err?.message || "") +
        " " +
        String(err?.name || "") +
        " " +
        String(err)
      ).toLowerCase();

      const msgLower = msg.toLowerCase();
      if (
        msgLower.includes("ya existe") ||
        msgLower.includes("ya hay") ||
        msgLower.includes("ya se registr") ||
        msgLower.includes("ya tienes una") ||
        msgLower.includes("no puedes registrar") ||
        msgLower.includes("ya registraste") ||
        msgLower.includes("tienes una") ||
        msgLower.includes("ya cuentas con") ||
        msgLower.includes("no se permite registrar")
      ) {
        refresh();
        setAlertState({
          show: true,
          message:
            msg +
            " La información de tu estado se ha sincronizado automáticamente.",
          title: "Aviso",
        });
        setMarking(false);
        return;
      }

      if (
        errorString.includes("notallowederror") ||
        errorString.includes("timed out or was not allowed") ||
        errorString.includes("cancel")
      ) {
        setShowReenrollButton(true);
        setAlertState({
          show: true,
          message: "Autenticación biométrica cancelada. Intenta nuevamente.",
          title: "Error",
        });
      } else if (
        errorString.includes("no cuenta con biometr") ||
        errorString.includes("no coincide con el registro")
      ) {
        setShowReenrollButton(true);
        if (errorString.includes("no cuenta con biometr")) {
          login({ tieneBiometria: false, credentialId: null });
        }
        setAlertState({
          show: true,
          message: msg,
          title: "Error",
        });
      } else if (
        !errorString.includes("no soporta") &&
        (errorString.includes("no credential") ||
          errorString.includes("authenticator"))
      ) {
        login({ tieneBiometria: false, credentialId: null });
        setAlertState({
          show: true,
          message:
            "Credencial biométrica no encontrada. Vuelve a registrar tu huella/rostro.",
          title: "Error",
        });
      } else {
        setAlertState({
          show: true,
          message: msg,
          title: "Error",
        });
      }
    } finally {
      setMarking(false);
    }
  };

  const logout = () => {
    if (resultado?.rfc) {
      sessionStorage.removeItem(`checador_cooldown_${resultado.rfc}`);
      localStorage.removeItem(`checador_cooldown_${resultado.rfc}`);
    }
    setCooldownSeconds(0);
    authLogout();
  };

  const limpiarBusqueda = () => {
    if (resultado?.rfc) {
      sessionStorage.removeItem(`checador_cooldown_${resultado.rfc}`);
      localStorage.removeItem(`checador_cooldown_${resultado.rfc}`);
    }
    setCooldownSeconds(0);
    setRfc("");
    authLogout();
    setRegistroResult(null);
    setErrorMsg(null);
    setUserLocation(null);
    setShowReenrollButton(false);
  };

  const [showSolicitudModal, setShowSolicitudModal] = useState<boolean>(false);
  const [motivoSolicitud, setMotivoSolicitud] = useState<string>("");
  const [enviandoSolicitud, setEnviandoSolicitud] = useState<boolean>(false);

  const handleSolicitarReinicio = () => {
    setShowSolicitudModal(true);
  };

  const enviarSolicitudReinicio = async () => {
    if (!motivoSolicitud.trim()) {
      setToastState({
        show: true,
        message: "Por favor, ingresa un motivo válido.",
        color: "warning",
      });
      return;
    }
    if (!resultado || !resultado.rfc) return;

    setEnviandoSolicitud(true);
    try {
      const resp = await checadorApi.enviarSolicitud({
        rfc: resultado.rfc,
        numeroCompania: resultado.numeroCompania || 0,
        motivo: motivoSolicitud.trim(),
        tipoDispositivo: biometricService.getDeviceName(),
      });

      if (resp.success) {
        localStorage.setItem(
          `solicitud_pendiente_${resultado.rfc}`,
          Date.now().toString(),
        );
        setHasPendingSolicitud(true);
        setShowSolicitudModal(false);
        setMotivoSolicitud("");
        setAlertState({
          show: true,
          title: "Solicitud Enviada",
          message:
            "Tu solicitud ha sido enviada al administrador. Una vez aprobada, podrás registrar tu nueva huella.",
        });
      } else {
        if (resp.message?.includes("Ya existe una solicitud pendiente")) {
          localStorage.setItem(
            `solicitud_pendiente_${resultado.rfc}`,
            Date.now().toString(),
          );
          setHasPendingSolicitud(true);
        }
        setAlertState({
          show: true,
          title: "Error",
          message: resp.message || "Ocurrió un error al enviar la solicitud.",
        });
      }
    } catch (err: any) {
      setAlertState({
        show: true,
        title: "Error",
        message: formatError(err, "Error al conectar con el servidor."),
      });
    } finally {
      setEnviandoSolicitud(false);
    }
  };

  return {
    rfc,
    setRfc,
    loading,
    enrolling,
    marking,
    fetchingGps,
    userLocation,
    resultado,
    isLoadingSession,
    isValido,
    motivoBloqueo,
    mensajeAdvertencia,
    siguienteMovimiento,
    distanciaMetros,
    toleranciaDeadline,
    registroResult,
    errorMsg,
    setErrorMsg,
    biometricAvailable,
    toastState,
    setToastState,
    alertState,
    setAlertState,
    hasPendingOffline: hasPendingOffline && !isOnline,
    hasPendingSolicitud,
    showSolicitudModal,
    setShowSolicitudModal,
    motivoSolicitud,
    setMotivoSolicitud,
    enviandoSolicitud,
    handleRefresh,
    handleObtenerGpsMapa,
    handleVerificarRfc,
    handleEnrolarBiometria,
    handleMarcarAsistencia,
    handleSolicitarReinicio,
    enviarSolicitudReinicio,
    limpiarBusqueda,
    cooldownSeconds,
    logout,
  };
};
