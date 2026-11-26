import React from "react";
import { IonSpinner } from "@ionic/react";

interface AccesoRestringidoServidoresProps {
  claveAcceso: string;
  setClaveAcceso: (val: string) => void;
  validandoClave: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const AccesoRestringidoServidores: React.FC<
  AccesoRestringidoServidoresProps
> = ({ claveAcceso, setClaveAcceso, validandoClave, onSubmit }) => {
  return (
    <div className="max-w-md mx-auto px-4 pt-12">
      <div className="bg-white rounded-[28px] p-7 shadow-sm border border-slate-100">
        <h2 className="text-lg font-black text-slate-900 text-center mb-4">
          Acceso Restringido
        </h2>

        <form onSubmit={onSubmit} className="flex flex-col gap-3.5">
          <input
            type="password"
            value={claveAcceso}
            onChange={(e) => setClaveAcceso(e.target.value)}
            placeholder="Clave de acceso"
            autoComplete="off"
            className="w-full h-12 rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-mono font-bold text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
          />
          <button
            type="submit"
            disabled={validandoClave || !claveAcceso.trim()}
            className="w-full h-12 rounded-2xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            {validandoClave ? (
              <IonSpinner name="crescent" className="w-5 h-5 text-white" />
            ) : (
              "Entrar"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
