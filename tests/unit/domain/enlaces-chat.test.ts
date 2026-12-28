import { describe, expect, it } from "vitest";
import { separarEnlaces } from "@/domain/enlaces-chat";

const ID = "0f230376-6c1c-4f0b-8101-7eb1bc6bdcf1";

describe("separarEnlaces", () => {
  it("convierte la URL de una función en una ruta relativa, sin el punto final", () => {
    expect(separarEnlaces(`Elegí acá: https://cine.test/funciones/${ID}.`)).toEqual([
      { tipo: "texto", texto: "Elegí acá: " },
      { tipo: "enlace", href: `/funciones/${ID}`, texto: "Elegir butacas" },
      { tipo: "texto", texto: "." },
    ]);
  });

  it.each(["https://malo.test/premio", "javascript:alert(1)", "https://cine.test/funciones/abc"])(
    "deja como texto %s",
    (url) => {
      expect(separarEnlaces(url)).toEqual([{ tipo: "texto", texto: url }]);
    },
  );
});
