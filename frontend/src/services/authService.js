import { api } from "./api.js";

export async function loginRequest({ email, password }) {
  const { data } = await api.post("/api/auth/login", { email, password });
  return data;
}

export async function obtenerMiCuenta() {
  const { data } = await api.get("/api/auth/me");
  return data;
}

export async function logoutRequest() {
  const { data } = await api.post("/api/auth/logout");
  return data;
}

export async function cambiarPasswordRequest({
  password_actual,
  password_nueva,
  confirmar_password,
}) {
  const { data } = await api.put("/api/auth/cambiar-password", {
    password_actual,
    password_nueva,
    confirmar_password,
  });
  return data;
}

export async function recuperarPasswordRequest(email) {
  const { data } = await api.post("/api/auth/recuperar-password", { email });
  return data;
}

export async function restablecerPasswordRequest({
  token,
  password_nueva,
  confirmar_password,
}) {
  const { data } = await api.post("/api/auth/restablecer-password", {
    token,
    password_nueva,
    confirmar_password,
  });
  return data;
}

export async function solicitarVerificacionEmailRequest() {
  const { data } = await api.post("/api/auth/verificacion-email/solicitar");
  return data;
}

export async function confirmarVerificacionEmailRequest(token) {
  const { data } = await api.post("/api/auth/verificacion-email/confirmar", {
    token,
  });
  return data;
}