import React from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonSpinner,
  IonToast,
  IonAlert,
} from "@ionic/react";
import {
  arrowBackOutline,
  addOutline,
  refreshOutline,
  serverOutline,
} from "ionicons/icons";
import { useHistory } from "react-router-dom";
import { useServidoresAdmin } from "../hooks/useServidoresAdmin";
import { AccesoRestringidoServidores } from "../components/servidores/AccesoRestringidoServidores";
import { TarjetaServidor } from "../components/servidores/TarjetaServidor";
import { ModalServidorSql } from "../components/servidores/ModalServidorSql";

export const ServidoresPage: React.FC = () => {
  const history = useHistory();
  const {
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
  } = useServidoresAdmin(() => history.replace("/home"));

  return (
    <IonPage className="bg-slate-50">
      <IonHeader className="ion-no-border border-b border-slate-200 bg-white">
        <IonToolbar style={{ "--background": "#ffffff" }}>
          <IonButtons slot="start" className="pl-1">
            <IonButton onClick={() => history.replace("/home")} color="dark">
              <IonIcon icon={arrowBackOutline} slot="icon-only" />
            </IonButton>
          </IonButtons>
          <IonTitle
            className="font-black tracking-tight text-base sm:text-lg"
            style={{ color: "#0f172a" }}
          >
            Conexiones SQL
          </IonTitle>
          {autorizado && (
            <IonButtons slot="end" className="pr-2">
              <button
                type="button"
                onClick={cerrarAdmin}
                className="text-[11px] font-black tracking-widest uppercase text-red-500 bg-red-50 border border-red-200 px-3.5 py-1.5 rounded-xl hover:bg-red-100 transition-all active:scale-95"
              >
                Salir
              </button>
            </IonButtons>
          )}
        </IonToolbar>
      </IonHeader>

      <IonContent
        scrollY={true}
        className="bg-slate-50"
        style={{ "--background": "#f8fafc" }}
      >
        {!autorizado ? (
          <AccesoRestringidoServidores
            claveAcceso={claveAcceso}
            setClaveAcceso={setClaveAcceso}
            validandoClave={validandoClave}
            onSubmit={desbloquear}
          />
        ) : (
          <div className="max-w-2xl mx-auto px-4 py-6 pb-16 space-y-5">
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <IonIcon icon={serverOutline} className="text-2xl" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Base de Datos Activa
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    La conexión en uso aplica de forma general para todos.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={cargarDatos}
                  disabled={cargando}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  aria-label="Actualizar lista"
                >
                  <IonIcon icon={refreshOutline} className="text-lg block" />
                </button>
                <button
                  type="button"
                  onClick={abrirNuevo}
                  className="px-4 py-2.5 rounded-2xl bg-blue-600 text-white text-xs font-bold tracking-wide hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center gap-1.5 shadow-xs"
                >
                  <IonIcon icon={addOutline} className="text-base" />
                  Agregar Conexión
                </button>
              </div>
            </div>

            {cargando && servidores.length === 0 ? (
              <div className="flex justify-center p-12">
                <IonSpinner name="crescent" className="w-8 h-8 text-blue-600" />
              </div>
            ) : (
              <div className="space-y-3">
                {servidores.map((srv) => (
                  <TarjetaServidor
                    key={srv.id}
                    servidor={srv}
                    probando={probandoId === srv.id}
                    activando={activandoId === srv.id}
                    prueba={pruebasResultado[srv.id]}
                    onProbar={probarServidor}
                    onActivar={activarServidor}
                    onEditar={abrirEditar}
                    onEliminar={
                      !srv.esPrincipal ? setConfirmEliminarTarget : undefined
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <ModalServidorSql
          isOpen={showFormModal}
          formState={formState}
          setFormState={setFormState}
          probandoForm={probandoForm}
          guardandoForm={guardandoForm}
          resultadoPruebaForm={resultadoPruebaForm}
          onProbar={probarDesdeModal}
          onGuardar={guardarFormulario}
          onClose={cerrarFormModal}
        />

        <IonAlert
          isOpen={Boolean(confirmEliminarTarget)}
          onDidDismiss={() => setConfirmEliminarTarget(null)}
          header="Eliminar Conexión"
          message={`¿Seguro que deseas eliminar "${confirmEliminarTarget?.nombre}"?${confirmEliminarTarget?.esActivo ? " Se volverá a usar el servidor inicial." : ""}`}
          buttons={[
            { text: "Cancelar", role: "cancel" },
            {
              text: "Eliminar",
              role: "destructive",
              handler: eliminarServidor,
            },
          ]}
        />

        <IonToast
          isOpen={toast.show}
          onDidDismiss={cerrarToast}
          message={toast.message}
          duration={3500}
          color={toast.color}
          position="top"
        />
      </IonContent>
    </IonPage>
  );
};

export default ServidoresPage;
