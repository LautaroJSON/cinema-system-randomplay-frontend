"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AsistenteOcupado, preguntarAlAsistente } from "@/api/asistente";
import { separarEnlaces } from "@/domain/enlaces-chat";
import estilos from "./ChatCine.module.css";

type Mensaje = { de: "cliente" | "cine"; texto: string };

// En la compra no se ofrece: taparía el mapa y distrae del pago.
const RUTAS_SIN_CHAT = ["/funciones/", "/carritos/"];

export function ChatCine() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const conversacion = useRef<string | null>(null);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;
    campo.current?.focus();
    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key !== "Escape") return;
      setAbierto(false);
      boton.current?.focus();
    }
    document.addEventListener("keydown", cerrarConEscape);
    return () => document.removeEventListener("keydown", cerrarConEscape);
  }, [abierto]);

  useEffect(() => {
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
  }, [mensajes, esperando, abierto]);

  if (RUTAS_SIN_CHAT.some((prefijo) => ruta.startsWith(prefijo))) return null;

  function agregar(de: Mensaje["de"], contenido: string) {
    setMensajes((previos) => [...previos, { de, texto: contenido }]);
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const pregunta = texto.trim();
    if (!pregunta || esperando) return;
    setTexto("");
    agregar("cliente", pregunta);
    setEsperando(true);
    try {
      const datos = await preguntarAlAsistente(pregunta, conversacion.current);
      conversacion.current = datos.conversacion_id;
      agregar("cine", datos.respuesta);
    } catch (error) {
      agregar(
        "cine",
        error instanceof AsistenteOcupado
          ? "Recibimos muchas consultas. Probá de nuevo en un rato."
          : "No pudimos responder. Probá de nuevo en unos segundos.",
      );
    } finally {
      setEsperando(false);
    }
  }

  // En la ficha, el teléfono tiene una barra al pie: el botón va por encima.
  const clases = [estilos.raiz, ruta.startsWith("/peliculas/") && estilos.sobreBarra];

  return (
    <div className={clases.filter(Boolean).join(" ")}>
      {abierto && (
        <section
          id="chat-cine"
          className={`sombra-dura ${estilos.panel}`}
          aria-labelledby="chat-cine-titulo"
        >
          <h2 id="chat-cine-titulo" className={`label ${estilos.titulo}`}>
            Preguntale al mostrador
          </h2>
          {/* Con foco para poder desplazar la charla con el teclado. */}
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <div ref={lista} className={estilos.mensajes} role="log" tabIndex={0}>
            <p className={estilos.cine}>
              ¿Qué querés ver? Preguntame por películas u horarios de hoy.
            </p>
            {mensajes.map((mensaje, i) => (
              <p key={i} className={estilos[mensaje.de]}>
                <span className="visualmente-oculto">
                  {mensaje.de === "cliente" ? "Vos: " : "RandomPlay: "}
                </span>
                {separarEnlaces(mensaje.texto).map((fragmento, j) =>
                  fragmento.tipo === "texto" ? (
                    fragmento.texto
                  ) : (
                    <Link
                      key={j}
                      href={fragmento.href}
                      className={estilos.enlace}
                      onClick={() => setAbierto(false)}
                    >
                      {fragmento.texto}
                    </Link>
                  ),
                )}
              </p>
            ))}
            {esperando && <p className={estilos.cine}>Buscando en la cartelera…</p>}
          </div>
          <form onSubmit={enviar} className={estilos.formulario}>
            <input
              ref={campo}
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
              maxLength={500}
              aria-label="Tu pregunta"
              autoComplete="off"
            />
            <button type="submit" className="boton-secundario" disabled={esperando}>
              Enviar
            </button>
          </form>
        </section>
      )}
      <button
        ref={boton}
        type="button"
        className={`boton-secundario ${estilos.abrir}`}
        aria-expanded={abierto}
        aria-controls={abierto ? "chat-cine" : undefined}
        onClick={() => setAbierto(!abierto)}
      >
        {abierto ? "Cerrar chat" : "Preguntar"}
      </button>
    </div>
  );
}
