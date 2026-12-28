// Las respuestas del asistente son texto plano. Solo se convierten en enlace las rutas propias de
// película y función, y siempre como ruta relativa: un enlace a otro sitio queda como texto.

export type Fragmento =
  { tipo: "texto"; texto: string } | { tipo: "enlace"; href: string; texto: string };

const URL_EN_TEXTO = /https?:\/\/[^\s<>"]+/g;
const RUTA_PROPIA =
  /^\/(funciones|peliculas)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const TEXTOS = { funciones: "Elegir butacas", peliculas: "Ver la película" } as const;

export function separarEnlaces(mensaje: string): Fragmento[] {
  const fragmentos: Fragmento[] = [];
  let desde = 0;

  for (const coincidencia of mensaje.matchAll(URL_EN_TEXTO)) {
    // La puntuación que cierra la frase no es parte de la URL.
    const url = coincidencia[0].replace(/[.,;:!?)\]]+$/, "");
    const ruta = URL.canParse(url) ? new URL(url).pathname : "";
    const propia = RUTA_PROPIA.exec(ruta);
    if (!propia) continue;

    if (coincidencia.index > desde) {
      fragmentos.push({ tipo: "texto", texto: mensaje.slice(desde, coincidencia.index) });
    }
    const seccion = propia[1]!.toLowerCase() as keyof typeof TEXTOS;
    fragmentos.push({ tipo: "enlace", href: ruta, texto: TEXTOS[seccion] });
    desde = coincidencia.index + url.length;
  }

  if (desde < mensaje.length) fragmentos.push({ tipo: "texto", texto: mensaje.slice(desde) });
  return fragmentos;
}
