import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:2000";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const respuesta = error.response;
    const status = respuesta?.status ?? 0;
    const data = respuesta?.data ?? null;
    const retryAfter =
      respuesta?.headers?.get?.("retry-after") ??
      respuesta?.headers?.["retry-after"] ??
      null;

    let mensaje;
    if (respuesta) {
      mensaje = data?.mensaje || `Error del servidor (HTTP ${status}).`;
    } else if (error.code === "ECONNABORTED") {
      mensaje = "La petición tardó demasiado en responder. Inténtalo de nuevo.";
    } else {
      mensaje = "No se pudo conectar con el servidor. Comprueba que el backend está activo.";
    }

    const errorNormalizado = new Error(mensaje);
    errorNormalizado.status = status;
    errorNormalizado.retryAfter = retryAfter;
    errorNormalizado.data = data;
    errorNormalizado.esErrorRed = !respuesta;

    return Promise.reject(errorNormalizado);
  }
);