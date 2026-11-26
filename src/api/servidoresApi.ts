import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";
import { serverSessionService } from "../services/serverSessionService";
import { formatError } from "../utils/errorHandler";
import {
  ApiResponse,
  ServidorAuthResponseDto,
  EstadoServidorPublicoDto,
  ServidorResumenDto,
  CrearServidorRequest,
  ActualizarServidorRequest,
  ProbarServidorRequest,
  ProbarServidorResponseDto,
} from "../types/api";

const getAdminHeaders = () => {
  const token = serverSessionService.getAdminToken();
  return token ? { "X-Admin-Token": token } : {};
};

const extractApiError = <T>(
  error: any,
  defaultMessage: string,
): ApiResponse<T> => {
  if (error?.response?.status === 401) {
    const serverMsg = error?.response?.data?.message;
    if (
      typeof serverMsg === "string" &&
      serverMsg.toLowerCase().includes("administración")
    ) {
      serverSessionService.clearAdminSession();
    }
  }

  const rawMsg = error?.response?.data?.message;
  if (typeof rawMsg === "string" && rawMsg.trim().length > 0) {
    return {
      success: false,
      message: rawMsg,
      data: error?.response?.data?.data ?? null,
    };
  }

  return {
    success: false,
    message: formatError(error, defaultMessage),
    data: null,
  };
};

export const servidoresApi = {
  autorizar: async (
    clave: string,
  ): Promise<ApiResponse<ServidorAuthResponseDto>> => {
    try {
      const response = await apiClient.post<
        ApiResponse<ServidorAuthResponseDto>
      >(API_ENDPOINTS.SERVIDORES.AUTH, { clave });
      return response.data;
    } catch (error) {
      return extractApiError<ServidorAuthResponseDto>(
        error,
        "No se pudo validar la clave de acceso.",
      );
    }
  },

  obtenerActual: async (): Promise<ApiResponse<EstadoServidorPublicoDto>> => {
    try {
      const response = await apiClient.get<ApiResponse<any>>(
        API_ENDPOINTS.SERVIDORES.ACTUAL,
      );
      const rawData = response.data;
      if (rawData?.data) {
        const d = rawData.data;
        rawData.data = {
          id: d.id ?? d.Id ?? "",
          nombre: d.nombre ?? d.Nombre ?? "",
          host: d.host ?? d.Host ?? "",
          baseDatos: d.baseDatos ?? d.BaseDatos ?? "",
          esPrincipal: d.esPrincipal ?? d.EsPrincipal ?? false,
          esActivo: d.esActivo ?? d.EsActivo ?? false,
        };
      }
      return rawData as ApiResponse<EstadoServidorPublicoDto>;
    } catch (error) {
      return extractApiError<EstadoServidorPublicoDto>(
        error,
        "No se pudo consultar el servidor actual.",
      );
    }
  },

  listar: async (): Promise<ApiResponse<ServidorResumenDto[]>> => {
    try {
      const response = await apiClient.get<ApiResponse<ServidorResumenDto[]>>(
        API_ENDPOINTS.SERVIDORES.BASE,
        { headers: getAdminHeaders() },
      );
      return response.data;
    } catch (error) {
      return extractApiError<ServidorResumenDto[]>(
        error,
        "Error al obtener los servidores.",
      );
    }
  },

  probar: async (
    payload: ProbarServidorRequest,
  ): Promise<ApiResponse<ProbarServidorResponseDto>> => {
    try {
      const response = await apiClient.post<
        ApiResponse<ProbarServidorResponseDto>
      >(API_ENDPOINTS.SERVIDORES.PROBAR, payload, {
        headers: getAdminHeaders(),
        timeout: 12000,
      });
      return response.data;
    } catch (error) {
      return extractApiError<ProbarServidorResponseDto>(
        error,
        "Error al probar la conexión SQL.",
      );
    }
  },

  crear: async (
    payload: CrearServidorRequest,
  ): Promise<ApiResponse<ServidorResumenDto>> => {
    try {
      const response = await apiClient.post<ApiResponse<ServidorResumenDto>>(
        API_ENDPOINTS.SERVIDORES.BASE,
        payload,
        { headers: getAdminHeaders(), timeout: 15000 },
      );
      return response.data;
    } catch (error) {
      return extractApiError<ServidorResumenDto>(
        error,
        "Error al registrar la conexión.",
      );
    }
  },

  actualizar: async (
    id: string,
    payload: ActualizarServidorRequest,
  ): Promise<ApiResponse<ServidorResumenDto>> => {
    try {
      const response = await apiClient.put<ApiResponse<ServidorResumenDto>>(
        `${API_ENDPOINTS.SERVIDORES.BASE}/${encodeURIComponent(id)}`,
        payload,
        { headers: getAdminHeaders(), timeout: 15000 },
      );
      return response.data;
    } catch (error) {
      return extractApiError<ServidorResumenDto>(
        error,
        "Error al actualizar la conexión.",
      );
    }
  },

  activar: async (id: string): Promise<ApiResponse<ServidorResumenDto>> => {
    try {
      const response = await apiClient.post<ApiResponse<ServidorResumenDto>>(
        `${API_ENDPOINTS.SERVIDORES.BASE}/${encodeURIComponent(id)}/activar`,
        {},
        { headers: getAdminHeaders() },
      );
      return response.data;
    } catch (error) {
      return extractApiError<ServidorResumenDto>(
        error,
        "Error al activar la conexión.",
      );
    }
  },

  eliminar: async (id: string): Promise<ApiResponse<unknown>> => {
    try {
      const response = await apiClient.delete<ApiResponse<unknown>>(
        `${API_ENDPOINTS.SERVIDORES.BASE}/${encodeURIComponent(id)}`,
        { headers: getAdminHeaders() },
      );
      return response.data;
    } catch (error) {
      return extractApiError<unknown>(error, "Error al eliminar la conexión.");
    }
  },
};
