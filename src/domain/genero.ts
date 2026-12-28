// Única traducción de `generos` a nombres visibles (Principio V).

const NOMBRES: Record<string, string> = {
  Accion: "Acción",
  Animacion: "Animación",
  Aventura: "Aventura",
  Belico: "Bélico",
  CienciaFiccion: "Ciencia ficción",
  Comedia: "Comedia",
  Crimen: "Crimen",
  Drama: "Drama",
  Familiar: "Familiar",
  Fantasia: "Fantasía",
  Romance: "Romance",
  Suspenso: "Suspenso",
};

/** Un código que el front todavía no conoce se muestra tal cual. */
export function traducirGeneros(codigos: readonly string[] | undefined): string[] {
  return (codigos ?? []).map((codigo) => NOMBRES[codigo] ?? codigo);
}
