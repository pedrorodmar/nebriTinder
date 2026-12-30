import { api } from "./api.js";

export async function obtenerMiPerfil(idUsuario) {
  const { data } = await api.get("/api/perfiles");
  return data.find((p) => Number(p.id_usuario) === Number(idUsuario)) ?? null;
}