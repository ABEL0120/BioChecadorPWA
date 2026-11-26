import React, { useState } from "react";
import { createPortal } from "react-dom";
import { IonIcon, IonSpinner } from "@ionic/react";
import {
  closeOutline,
  eyeOutline,
  eyeOffOutline,
  pulseOutline,
  checkmarkCircleOutline,
  warningOutline,
} from "ionicons/icons";
import { FormServidorState } from "../../hooks/useServidoresAdmin";
import { ProbarServidorResponseDto } from "../../types/api";

interface SwitchRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const SwitchRow: React.FC<SwitchRowProps> = ({
  label,
  description,
  checked,
  onChange,
}) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="w-full flex items-center justify-between gap-3 py-2 text-left"
  >
    <div className="min-w-0">
      <div className="text-xs font-bold text-slate-700">{label}</div>
      {description && (
        <div className="text-[11px] text-slate-400 mt-0.5">{description}</div>
      )}
    </div>
    <span
      className={`w-10 h-6 rounded-full transition-colors p-0.5 shrink-0 flex items-center ${
        checked ? "bg-blue-600 justify-end" : "bg-slate-300 justify-start"
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-white shadow-xs block" />
    </span>
  </button>
);

interface ModalServidorSqlProps {
  isOpen: boolean;
  formState: FormServidorState;
  setFormState: React.Dispatch<React.SetStateAction<FormServidorState>>;
  probandoForm: boolean;
  guardandoForm: boolean;
  resultadoPruebaForm: ProbarServidorResponseDto | null;
  onProbar: () => void;
  onGuardar: (e: React.FormEvent) => void;
  onClose: () => void;
}

export const ModalServidorSql: React.FC<ModalServidorSqlProps> = ({
  isOpen,
  formState,
  setFormState,
  probandoForm,
  guardandoForm,
  resultadoPruebaForm,
  onProbar,
  onGuardar,
  onClose,
}) => {
  const [mostrarPassword, setMostrarPassword] = useState(false);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] bg-slate-900/45 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 overflow-hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200/80 max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              {formState.id ? "Editar Conexión SQL" : "Nueva Conexión SQL"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Configura los datos de conexión a la base de datos SQL Server.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 flex items-center justify-center shrink-0 transition-colors"
            aria-label="Cerrar"
          >
            <IonIcon icon={closeOutline} className="text-xl" />
          </button>
        </div>

        <form
          onSubmit={onGuardar}
          className="flex flex-col flex-1 min-h-0 overflow-hidden"
        >
          <div
            className="px-6 py-5 space-y-4 overflow-y-auto overscroll-contain touch-pan-y flex-1 min-h-0 max-h-[calc(90dvh-155px)]"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                Nombre / Alias *
              </label>
              <input
                type="text"
                required
                value={formState.nombre}
                onChange={(e) =>
                  setFormState({ ...formState, nombre: e.target.value })
                }
                placeholder="Ej. Servidor Producción"
                className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-semibold text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                  Host *
                </label>
                <input
                  type="text"
                  required
                  value={formState.host}
                  onChange={(e) =>
                    setFormState({ ...formState, host: e.target.value })
                  }
                  placeholder="192.168.1.50"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                  Base de Datos *
                </label>
                <input
                  type="text"
                  required
                  value={formState.baseDatos}
                  onChange={(e) =>
                    setFormState({ ...formState, baseDatos: e.target.value })
                  }
                  placeholder="DB_BASE"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                  Usuario SQL *
                </label>
                <input
                  type="text"
                  required
                  value={formState.usuario}
                  onChange={(e) =>
                    setFormState({ ...formState, usuario: e.target.value })
                  }
                  placeholder="Usuario"
                  autoComplete="off"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
              <div>
                <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                  Contraseña *
                </label>
                <div className="relative flex items-center">
                  <input
                    type={mostrarPassword ? "text" : "password"}
                    required={!formState.id}
                    value={formState.password}
                    onChange={(e) =>
                      setFormState({ ...formState, password: e.target.value })
                    }
                    placeholder={formState.id ? "••••••••" : "Contraseña"}
                    autoComplete="new-password"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 pl-3.5 pr-10 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((p) => !p)}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <IonIcon
                      icon={mostrarPassword ? eyeOffOutline : eyeOutline}
                      className="text-lg block"
                    />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 block mb-1.5">
                URL NominaDocApi (Opcional)
              </label>
              <input
                type="url"
                value={formState.nominaDocApiUrl}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    nominaDocApiUrl: e.target.value,
                  })
                }
                placeholder="http://servidor/DocNom"
                className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm font-mono text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-colors"
              />
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-200/80 px-4 py-2 divide-y divide-slate-200/60">
              <SwitchRow
                label="TrustServerCertificate"
                description="Aceptar certificado autofirmado del SQL Server"
                checked={formState.trustServerCertificate}
                onChange={(val) =>
                  setFormState({ ...formState, trustServerCertificate: val })
                }
              />
              <SwitchRow
                label="Forzar cifrado TLS (Encrypt)"
                checked={formState.encrypt}
                onChange={(val) => setFormState({ ...formState, encrypt: val })}
              />
              <SwitchRow
                label="Validar conexión antes de guardar"
                checked={formState.probarAntesDeGuardar}
                onChange={(val) =>
                  setFormState({ ...formState, probarAntesDeGuardar: val })
                }
              />
            </div>

            {resultadoPruebaForm && (
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-start gap-2 ${
                  resultadoPruebaForm.conectado &&
                  resultadoPruebaForm.esquemaValido
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                <IonIcon
                  icon={
                    resultadoPruebaForm.conectado &&
                    resultadoPruebaForm.esquemaValido
                      ? checkmarkCircleOutline
                      : warningOutline
                  }
                  className="text-base shrink-0 mt-0.5"
                />
                <div>
                  <div>{resultadoPruebaForm.mensaje}</div>
                  {resultadoPruebaForm.conectado && (
                    <div className="font-mono text-[11px] opacity-80 mt-0.5">
                      BD: {resultadoPruebaForm.baseDatosDetectada} ·{" "}
                      {resultadoPruebaForm.latenciaMs} ms
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-slate-50 border-t border-slate-100 flex gap-3 shrink-0">
            <button
              type="button"
              onClick={onProbar}
              disabled={probandoForm || guardandoForm}
              className="flex-1 h-11 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-100 flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
            >
              {probandoForm ? (
                <IonSpinner name="crescent" className="w-4 h-4" />
              ) : (
                <>
                  <IonIcon icon={pulseOutline} className="text-base" />
                  Probar
                </>
              )}
            </button>
            <button
              type="submit"
              disabled={guardandoForm || probandoForm}
              className="flex-1 h-11 rounded-xl bg-blue-600 text-white font-bold text-xs sm:text-sm hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50 transition-colors shadow-xs"
            >
              {guardandoForm ? (
                <IonSpinner name="crescent" className="w-4 h-4 text-white" />
              ) : (
                "Guardar Conexión"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
