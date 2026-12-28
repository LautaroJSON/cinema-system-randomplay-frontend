// El asistente es un servicio aparte (no el backend .NET): se llega por el rewrite /agente.

export type RespuestaAsistente = { conversacion_id: string | null; respuesta: string };

export class AsistenteOcupado extends Error {}

export async function preguntarAlAsistente(
  mensaje: string,
  conversacionId: string | null,
): Promise<RespuestaAsistente> {
  const respuesta = await fetch("/agente/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensaje, conversacion_id: conversacionId }),
  });
  if (respuesta.status === 429) throw new AsistenteOcupado();
  if (!respuesta.ok) throw new Error(`El asistente respondió ${respuesta.status}`);
  return (await respuesta.json()) as RespuestaAsistente;
}
