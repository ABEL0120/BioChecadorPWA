export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface VerificarRfcRequest {
  rfc: string;
  dispositivo: string;
}

export interface TurnoDetalleDto {
  diaIndice: number;
  diaNombre: string;
  esLaborable: boolean;
  entrada?: string;
  salida?: string;
  toleranciaEntradaMinutos?: number;
  salidaComida?: string;
  regresoComida?: string;
  toleranciaComidaMinutos?: number;
}

export interface HorarioDto {
  descripcion?: string;
  diasPatron?: string;
  secuenciaDias?: string;
  dias: TurnoDetalleDto[];
}

export interface EstadoEmpleadoDto {
  existe: boolean;
  tieneBiometria: boolean;
  credentialId?: string | null;
  mensaje?: string;
  rfc?: string;
  nombre?: string;
  numeroCompania?: number;
  razonSocial?: string;
  latitudEmpresa?: number;
  longitudEmpresa?: number;
  radioToleranciaMetros?: number;
  ultimoMovimientoHoy?: string;
  tieneSalidaHoy?: boolean;
  fechaGuardadoLocal?: string;
  tieneSuscripcionPush?: boolean;
  horario?: HorarioDto | TurnoDetalleDto[];
  trabajoRemoto?: string;
  numeroEmpleado?: number;
  correoEmpleado?: string;
  jefeInmediato?: number;
  diasMinimoVacaciones?: number;
  minimoVacaciones?: number;
  maximoVacaciones?: number;
  rfcCompania?: string;
  servidorNombre?: string | null;
  servidorHost?: string | null;
}

export interface HistoricoAMNDto {
  rfc: string;
  numeroCompania: number;
}

export interface HistoricoAMNResponse {
  numero: number;
  rfc: string;
  numeroCompania: number;
  fechaHora: string;
  latitud: number;
  longitud: number;
  dispositivoNombre: string;
  tipoMovimiento: string;
}

export type VerificarRfcResponse = EstadoEmpleadoDto;

export interface GenerarDesafioRequest {
  rfc: string;
  tipo: "ENROLAR" | "MARCAR";
}

export interface GenerarDesafioResponse {
  challenge: string;
  rfc: string;
}

export interface EnrolarBiometriaRequest {
  rfc: string;
  credentialId: string;
  publicKey: string;
  dispositivo: string;
  userAgent?: string;
}

export interface MarcarAsistenciaRequest {
  rfc: string;
  credentialId: string;
  latitud: number;
  longitud: number;
  dispositivo: string;
  tipoMovimiento:
    | "ENTRADA"
    | "SALIDA"
    | "RETARDO"
    | "SALIDA_COMIDA"
    | "ENTRADA_COMIDA";
  fechaHora?: string;
  FechaHora?: string;
}

export interface RegistroChecadaResponseDto {
  rfc: string;
  nombre: string;
  empresa: string;
  fechaHora: string;
  distanciaMetros: number;
  dentroDeRango: boolean;
  mensaje: string;
}

export interface SolicitudCreacionDto {
  rfc: string;
  numeroCompania: number;
  motivo: string;
  tipoDispositivo: string;
}

export interface ChecadorFisicoPasskeyResponse {
  authenticatorData: string;
  clientDataJSON: string;
  signature: string;
  userHandle: string | null;
}

export interface ChecadorFisicoPasskeyPayload {
  id: string;
  rawId: string;
  type: string;
  response: ChecadorFisicoPasskeyResponse;
}

export interface ChecadorFisicoRequest {
  passkey: ChecadorFisicoPasskeyPayload;
  tokenChecadorFisico: string;
  tipoMovimientoOpcional?: "SALIDA_COMIDA" | "SALIDA" | null;
  latitud: number;
  longitud: number;
  dispositivoNombre: string;
}

export interface ChecadorFisicoResponseDto {
  requiereSeleccion: boolean;
  rfc?: string;
  opciones?: string[];
  tipoMovimiento?: string;
  fechaHora?: string;
}

export interface ServidorResumenDto {
  id: string;
  ambito?: string;
  nombre: string;
  host: string;
  baseDatos: string;
  usuario: string;
  nominaDocApiUrl?: string | null;
  trustServerCertificate: boolean;
  encrypt: boolean;
  esPrincipal: boolean;
  esActivo: boolean;
  fechaCreacionUtc: string;
}

export interface EstadoServidorPublicoDto {
  id: string;
  ambito?: string;
  nombre: string;
  host?: string;
  baseDatos: string;
  esPrincipal: boolean;
  esActivo: boolean;
}

export interface ServidorAuthResponseDto {
  adminToken: string;
  expiraUtc: string;
  servidores: ServidorResumenDto[];
}

export interface CrearServidorRequest {
  ambito?: string;
  nombre: string;
  host: string;
  baseDatos: string;
  usuario: string;
  password: string;
  trustServerCertificate: boolean;
  encrypt: boolean;
  nominaDocApiUrl?: string | null;
  probarAntesDeGuardar: boolean;
}

export interface ActualizarServidorRequest {
  nombre: string;
  host: string;
  baseDatos: string;
  usuario: string;
  password?: string | null;
  trustServerCertificate: boolean;
  encrypt: boolean;
  nominaDocApiUrl?: string | null;
  probarAntesDeGuardar: boolean;
}

export interface ProbarServidorRequest {
  id?: string;
  host?: string;
  baseDatos?: string;
  usuario?: string;
  password?: string;
  trustServerCertificate?: boolean;
  encrypt?: boolean;
}

export interface ProbarServidorResponseDto {
  conectado: boolean;
  esquemaValido: boolean;
  latenciaMs: number;
  mensaje: string;
  baseDatosDetectada?: string | null;
  servidorVersion?: string | null;
}
