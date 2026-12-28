import { describe, expect, it } from "vitest";
import { traducirGeneros } from "@/domain/genero";

describe("traducirGeneros", () => {
  it("traduce los códigos conocidos y deja igual los desconocidos", () => {
    expect(traducirGeneros(["CienciaFiccion", "Accion", "Western"])).toEqual([
      "Ciencia ficción",
      "Acción",
      "Western",
    ]);
  });

  it("devuelve una lista vacía si el backend no envía el campo", () => {
    expect(traducirGeneros(undefined)).toEqual([]);
  });
});
