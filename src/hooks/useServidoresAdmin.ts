import { useState, useEffect, useCallback } from "react";
import { servidoresApi } from "../api/servidoresApi";
import { serverSessionService } from "../services/serverSessionService";
import {
  ServidorResumenDto,
  ProbarServidorResponseDto,
} from "../types/api";

export interface FormServidorState {
  id: string | null;
  esPrincipal: boolean;
  nombre: string;
  host: string;
  baseDatos: string;
  usuario: string;
  password: string;
  nominaDocApiUrl: string;
  trustServerCertificate: boolean;
  encrypt: boolean;
  probarAntesDeGuardar: boolean;
}

export const INITIAL_FORM_SERVIDOR_STATE: FormServidorState = {
  id: null,
  esPrincipal: false,
  nombre: "",
  host: "",
  baseDatos: "",
  usuario: "",
  password: "",
  nominaDocApiUrl: "",
  trustServerCertificate: true,
  encrypt: false,
  probarAntesDeGuardar: true,
};

export interface ToastServidoresState {
  show: boolean;
  message: string;
  color: "success" | "danger" | "warning";
}

export const useServidoresAdmin = (onSalirAdmin: () => void) => {
  const [autorizado, setAutorizado] = useState<boolean>(() =>
    Boolean(serverSessionService.getAdminToken()),
  );
  const [claveAcceso, setClaveAcceso] = useState("");
  const [validandoClave, setValidandoClave] = useState(false);

  const [servidores, setServidores] = useState<ServidorResumenDto[]>([]);
  const [cargando, setCargando] = useState(false);
  const [probandoId, setProbandoId] = useState<string | null>(null);
  const [activandoId, setActivandoId] = useState<string | null>(null);
  const [pruebasResultado, setPruebasResultado] = useState<
    Record<string, ProbarServidorResponseDto>
  >({});

  const [showFormModal, setShowFormModal] = useState(false);
  const [formState, setFormState] = useState<FormServidorState>(
    INITIAL_FORM_SERVIDOR_STATE,
  );
  const [guardandoForm, setGuardandoForm] = useState(false);
  const [probandoForm, setProbandoForm] = useState(false);
  const [resultadoPruebaForm, setResultadoPruebaForm] =
    useState<ProbarServidorResponseDto | null>(null);

  const [confirmEliminarTarget, setConfirmEliminarTarget] =
    useState<ServidorResumenDto | null>(null);

  const [toast, setToast] = useState<ToastServidoresState>({
    show: false,
    message: "",
    color: "success",
  });

  const mostrarToast = useCallback(
    (
      message: string,
      color: "success" | "danger" | "warning" = "success",
    ) => {
      setToast({ show: true, message, color });
    },
    [],
  );

  const cerrarToast = useCallback(() => {
    setToast((prev) => ({ ...prev, show: false }));
  }, []);

  const cargarDatos = useCallback(async () => {
    if (!serverSessionService.getAdminToken()) {
      setAutorizado(false);
      return;
    }

    setCargando(true);
    try {
      const resLista = await servidoresApi.listar();
      if (resLista.success && resLista.data) {
        setServidores(resLista.data);
      } else {
        if (!serverSessionService.getAdminToken()) {
          setAutorizado(false);
        }
        mostrarToast(
          resLista.message || "No se pudo cargar el catálogo de conexiones.",
          "danger",
        );
      }
    } finally {
      setCargando(false);
    }
  }, [mostrarToast]);

  useEffect(() => {
    if (autorizado) {
      cargarDatos();
    }
  }, [autorizado, cargarDatos]);

  const desbloquear = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const clave = claveAcceso.trim().toUpperCase();
      if (!clave || validandoClave) return;

      setValidandoClave(true);
      try {
        const res = await servidoresApi.autorizar(clave);
        if (res.success && res.data) {
          serverSessionService.setAdminSession(
            res.data.adminToken,
            res.data.expiraUtc,
          );
          setClaveAcceso("");
          setServidores(res.data.servidores || []);
          setAutorizado(true);
        } else {
          mostrarToast(res.message || "Clave de acceso incorrecta.", "danger");
        }
      } finally {
        setValidandoClave(false);
      }
    },
    [claveAcceso, mostrarToast, validandoClave],
  );

  const cerrarAdmin = useCallback(() => {
    serverSessionService.clearAdminSession();
    onSalirAdmin();
  }, [onSalirAdmin]);

  const probarServidor = useCallback(
    async (srv: ServidorResumenDto) => {
      setProbandoId(srv.id);
      try {
        const res = await servidoresApi.probar({ id: srv.id });
        if (res.data) {
          setPruebasResultado((prev) => ({ ...prev, [srv.id]: res.data! }));
        }
        mostrarToast(
          res.message ||
            (res.success ? "Conexión exitosa." : "Falló la prueba."),
          res.success ? "success" : "danger",
        );
      } finally {
        setProbandoId(null);
      }
    },
    [mostrarToast],
  );

  const activarServidor = useCallback(
    async (srv: ServidorResumenDto) => {
      if (srv.esActivo || activandoId) return;
      setActivandoId(srv.id);
      try {
        const res = await servidoresApi.activar(srv.id);
        if (!res.success) {
          if (!serverSessionService.getAdminToken()) {
            setAutorizado(false);
          }
          mostrarToast(
            res.message || "No se pudo cambiar la conexión activa.",
            "danger",
          );
          return;
        }
        await cargarDatos();
        window.dispatchEvent(new Event("server-selection-changed"));
        mostrarToast(
          res.message || `Ahora usando '${srv.nombre}' para todos.`,
          "success",
        );
      } finally {
        setActivandoId(null);
      }
    },
    [activandoId, cargarDatos, mostrarToast],
  );

  const abrirNuevo = useCallback(() => {
    setFormState(INITIAL_FORM_SERVIDOR_STATE);
    setResultadoPruebaForm(null);
    setShowFormModal(true);
  }, []);

  const abrirEditar = useCallback((srv: ServidorResumenDto) => {
    setFormState({
      id: srv.id,
      esPrincipal: srv.esPrincipal,
      nombre: srv.nombre,
      host: srv.host,
      baseDatos: srv.baseDatos,
      usuario: srv.usuario,
      password: "",
      nominaDocApiUrl: srv.nominaDocApiUrl || "",
      trustServerCertificate: srv.trustServerCertificate,
      encrypt: srv.encrypt,
      probarAntesDeGuardar: true,
    });
    setResultadoPruebaForm(null);
    setShowFormModal(true);
  }, []);

  const cerrarFormModal = useCallback(() => {
    if (!guardandoForm && !probandoForm) {
      setShowFormModal(false);
    }
  }, [guardandoForm, probandoForm]);

  const probarDesdeModal = useCallback(async () => {
    const isEditSinPassword = Boolean(formState.id && !formState.password);
    if (
      !formState.host.trim() ||
      !formState.baseDatos.trim() ||
      !formState.usuario.trim() ||
      (!formState.password && !isEditSinPassword)
    ) {
      mostrarToast(
        "Completa Host, Base de Datos, Usuario y Contraseña para probar.",
        "warning",
      );
      return;
    }

    setProbandoForm(true);
    setResultadoPruebaForm(null);
    try {
      const payload = isEditSinPassword
        ? { id: formState.id! }
        : {
            host: formState.host.trim(),
            baseDatos: formState.baseDatos.trim(),
            usuario: formState.usuario.trim(),
            password: formState.password,
            trustServerCertificate: formState.trustServerCertificate,
            encrypt: formState.encrypt,
          };

      const res = await servidoresApi.probar(payload);
      if (res.data) {
        setResultadoPruebaForm(res.data);
      }
      mostrarToast(
        res.message ||
          (res.success ? "Conexión verificada." : "Error de conexión."),
        res.success ? "success" : "danger",
      );
    } finally {
      setProbandoForm(false);
    }
  }, [formState, mostrarToast]);

  const guardarFormulario = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (guardandoForm) return;

      const esEdicion = Boolean(formState.id);
      if (
        !formState.nombre.trim() ||
        !formState.host.trim() ||
        !formState.baseDatos.trim() ||
        !formState.usuario.trim() ||
        (!esEdicion && !formState.password)
      ) {
        mostrarToast("Completa todos los campos obligatorios.", "warning");
        return;
      }

      setGuardandoForm(true);
      try {
        const basePayload = {
          nombre: formState.nombre.trim(),
          host: formState.host.trim(),
          baseDatos: formState.baseDatos.trim(),
          usuario: formState.usuario.trim(),
          nominaDocApiUrl: formState.nominaDocApiUrl.trim() || null,
          trustServerCertificate: formState.trustServerCertificate,
          encrypt: formState.encrypt,
          probarAntesDeGuardar: formState.probarAntesDeGuardar,
        };

        const res = esEdicion
          ? await servidoresApi.actualizar(formState.id!, {
              ...basePayload,
              password: formState.password || null,
            })
          : await servidoresApi.crear({
              ...basePayload,
              password: formState.password,
            });

        if (!res.success) {
          if (!serverSessionService.getAdminToken()) {
            setAutorizado(false);
          }
          mostrarToast(
            res.message || "No se pudo guardar la conexión.",
            "danger",
          );
          return;
        }

        setShowFormModal(false);
        await cargarDatos();
        window.dispatchEvent(new Event("server-selection-changed"));
        mostrarToast(
          res.message || "Conexión guardada correctamente.",
          "success",
        );
      } finally {
        setGuardandoForm(false);
      }
    },
    [cargarDatos, formState, guardandoForm, mostrarToast],
  );

  const eliminarServidor = useCallback(async () => {
    if (!confirmEliminarTarget) return;
    try {
      const res = await servidoresApi.eliminar(confirmEliminarTarget.id);
      if (!res.success) {
        mostrarToast(
          res.message || "No se pudo eliminar la conexión.",
          "danger",
        );
        return;
      }
      await cargarDatos();
      window.dispatchEvent(new Event("server-selection-changed"));
      mostrarToast(res.message || "Conexión eliminada.", "success");
    } finally {
      setConfirmEliminarTarget(null);
    }
  }, [cargarDatos, confirmEliminarTarget, mostrarToast]);

  return {
    autorizado,
    claveAcceso,
    setClaveAcceso,
    validandoClave,
    desbloquear,
    cerrarAdmin,
    servidores,
    cargando,
    cargarDatos,
    probandoId,
    activandoId,
    pruebasResultado,
    probarServidor,
    activarServidor,
    showFormModal,
    abrirNuevo,
    abrirEditar,
    cerrarFormModal,
    formState,
    setFormState,
    probandoForm,
    guardandoForm,
    resultadoPruebaForm,
    probarDesdeModal,
    guardarFormulario,
    confirmEliminarTarget,
    setConfirmEliminarTarget,
    eliminarServidor,
    toast,
    cerrarToast,
  };
};
