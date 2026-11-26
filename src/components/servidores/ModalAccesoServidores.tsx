import React from "react";
import { createPortal } from "react-dom";
import { IonIcon, IonSpinner } from "@ionic/react";
import { closeOutline, eyeOutline, eyeOffOutline } from "ionicons/icons";

interface ModalAccesoServidoresProps {
  isOpen: boolean;
  clave: string;
  setClave: (val: string) => void;
  mostrarClave: boolean;
  setMostrarClave: React.Dispatch<React.SetStateAction<boolean>>;
  validando: boolean;
  onSubmit: (clave: string) => void;
  onClose: () => void;
}

export const ModalAccesoServidores: React.FC<ModalAccesoServidoresProps> = ({
  isOpen,
  clave,
  setClave,
  mostrarClave,
  setMostrarClave,
  validando,
  onSubmit,
  onClose,
}) => {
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
        className="w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-[28px] shadow-2xl border border-slate-200/80 overflow-hidden"
      >
        <div className="px-6 pt-5 pb-1 flex items-center justify-between gap-3">
          <h2 className="text-base font-black text-slate-900 tracking-tight">
            Administración de Servidores
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={validando}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700 flex items-center justify-center shrink-0 transition-colors disabled:opacity-40"
          >
            <IonIcon icon={closeOutline} className="text-lg" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (clave.trim()) {
              onSubmit(clave.trim());
            }
          }}
          className="px-6 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-4"
        >
          <div className="h-12 rounded-2xl border border-slate-200 bg-slate-50/80 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all flex items-center px-3.5 gap-2">
            <input
              type={mostrarClave ? "text" : "password"}
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              placeholder="Clave de acceso"
              autoComplete="off"
              autoFocus
              className="w-full flex-1 bg-transparent border-none outline-none text-sm font-mono font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-sans placeholder:font-medium"
            />
            <button
              type="button"
              onClick={() => setMostrarClave((prev) => !prev)}
              className="text-slate-400 hover:text-slate-600 p-1 shrink-0"
              aria-label="Mostrar u ocultar clave"
            >
              <IonIcon
                icon={mostrarClave ? eyeOffOutline : eyeOutline}
                className="text-lg block"
              />
            </button>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={validando}
              className="flex-1 h-11 rounded-2xl border border-slate-200 bg-slate-50 text-slate-600 font-bold text-sm hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={validando || !clave.trim()}
              className="flex-1 h-11 rounded-2xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed shadow-xs"
            >
              {validando ? (
                <IonSpinner name="crescent" className="w-4 h-4 text-white" />
              ) : (
                "Entrar"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};
