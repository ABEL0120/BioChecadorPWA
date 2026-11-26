import React from "react";
import { IonIcon, IonSpinner } from "@ionic/react";
import {
  serverOutline,
  pulseOutline,
  createOutline,
  trashOutline,
  checkmarkCircleOutline,
  warningOutline,
  radioButtonOnOutline,
} from "ionicons/icons";
import {
  ServidorResumenDto,
  ProbarServidorResponseDto,
} from "../../types/api";

interface TarjetaServidorProps {
  servidor: ServidorResumenDto;
  probando: boolean;
  activando?: boolean;
  prueba?: ProbarServidorResponseDto;
  onProbar: (srv: ServidorResumenDto) => void;
  onActivar: (srv: ServidorResumenDto) => void;
  onEditar: (srv: ServidorResumenDto) => void;
  onEliminar?: (srv: ServidorResumenDto) => void;
}

export const TarjetaServidor: React.FC<TarjetaServidorProps> = ({
  servidor,
  probando,
  activando = false,
  prueba,
  onProbar,
  onActivar,
  onEditar,
  onEliminar,
}) => {
  return (
    <div
      className={`bg-white rounded-3xl p-5 border shadow-xs transition-all ${
        servidor.esActivo
          ? "border-blue-400 ring-2 ring-blue-500/15"
          : "border-slate-100 hover:border-slate-200"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              servidor.esActivo
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <IonIcon icon={serverOutline} className="text-xl" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-black text-slate-900 truncate">
                {servidor.nombre}
              </h3>
              {servidor.esActivo && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                  En uso
                </span>
              )}
              {servidor.esPrincipal && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                  Inicial
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {!servidor.esActivo && (
            <button
              type="button"
              onClick={() => onActivar(servidor)}
              disabled={activando || probando}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              {activando ? (
                <IonSpinner name="crescent" className="w-3.5 h-3.5 text-white" />
              ) : (
                <IonIcon icon={radioButtonOnOutline} className="text-sm" />
              )}
              Usar
            </button>
          )}

          <button
            type="button"
            onClick={() => onProbar(servidor)}
            disabled={probando}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center gap-1.5 transition-colors disabled:opacity-50"
          >
            {probando ? (
              <IonSpinner name="crescent" className="w-3.5 h-3.5" />
            ) : (
              <IonIcon icon={pulseOutline} className="text-sm" />
            )}
            Probar
          </button>

          <button
            type="button"
            onClick={() => onEditar(servidor)}
            className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors"
            aria-label={`Editar ${servidor.nombre}`}
          >
            <IonIcon icon={createOutline} className="text-base" />
          </button>

          {!servidor.esPrincipal && onEliminar && (
            <button
              type="button"
              onClick={() => onEliminar(servidor)}
              className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
              aria-label={`Eliminar ${servidor.nombre}`}
            >
              <IonIcon icon={trashOutline} className="text-base" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 bg-slate-50/90 border border-slate-100 rounded-2xl p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="min-w-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Host
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700 break-all">
            {servidor.host}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Base de Datos
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700 break-all">
            {servidor.baseDatos}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
            Usuario
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700 break-all">
            {servidor.usuario}
          </span>
        </div>
        {servidor.nominaDocApiUrl && (
          <div className="sm:col-span-3 pt-2 border-t border-slate-200/60 min-w-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
              DocNom API
            </span>
            <span className="text-xs font-mono text-slate-600 break-all">
              {servidor.nominaDocApiUrl}
            </span>
          </div>
        )}
      </div>

      {prueba && (
        <div
          className={`mt-3 rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            prueba.conectado && prueba.esquemaValido
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          <IonIcon
            icon={
              prueba.conectado && prueba.esquemaValido
                ? checkmarkCircleOutline
                : warningOutline
            }
            className="text-base shrink-0"
          />
          <span>
            {prueba.mensaje} ({prueba.latenciaMs} ms)
          </span>
        </div>
      )}
    </div>
  );
};
