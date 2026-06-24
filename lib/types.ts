export type AppRole = "administrador" | "abogado" | "consultor";

export type QueryKind =
  | "chat"
  | "proyecto_ley"
  | "mejora_redaccion"
  | "comparacion_normas"
  | "exposicion_motivos"
  | "matriz_consistencia"
  | "resumen_ejecutivo";

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  active: boolean;
  created_at: string;
  last_access_at: string | null;
}

export const kindLabels: Record<QueryKind, string> = {
  chat: "Chat legal",
  proyecto_ley: "Proyecto de ley",
  mejora_redaccion: "Mejorar redacción",
  comparacion_normas: "Comparar normas",
  exposicion_motivos: "Exposición de motivos",
  matriz_consistencia: "Matriz de consistencia",
  resumen_ejecutivo: "Resumen ejecutivo",
};
