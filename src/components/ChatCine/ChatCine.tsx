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

// La leyenda se muestra una vez por visita: espera a que cargue la página y después se va sola.
const LEYENDA_VISTA = "leyenda-chat-vista";
const LEYENDA_ESPERA_MS = 1500;
const LEYENDA_DURA_MS = 12_000;

function marcarLeyendaVista() {
  try {
    sessionStorage.setItem(LEYENDA_VISTA, "1");
  } catch {
    // Sin almacenamiento (modo privado estricto) la leyenda vuelve a salir: no rompe nada.
  }
}

function leyendaYaVista() {
  try {
    return sessionStorage.getItem(LEYENDA_VISTA) !== null;
  } catch {
    return false;
  }
}

export function ChatCine() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [leyenda, setLeyenda] = useState(false);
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
    if (leyendaYaVista()) return;
    const mostrar = setTimeout(() => setLeyenda(true), LEYENDA_ESPERA_MS);
    const ocultar = setTimeout(() => {
      setLeyenda(false);
      marcarLeyendaVista();
    }, LEYENDA_ESPERA_MS + LEYENDA_DURA_MS);
    return () => {
      clearTimeout(mostrar);
      clearTimeout(ocultar);
    };
  }, []);

  useEffect(() => {
    if (lista.current) lista.current.scrollTop = lista.current.scrollHeight;
  }, [mensajes, esperando, abierto]);

  if (RUTAS_SIN_CHAT.some((prefijo) => ruta.startsWith(prefijo))) return null;

  function descartarLeyenda() {
    setLeyenda(false);
    marcarLeyendaVista();
  }

  function abrir() {
    descartarLeyenda();
    setAbierto(true);
  }

  function cerrar() {
    setAbierto(false);
    boton.current?.focus();
  }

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
  const clases = [
    estilos.raiz,
    ruta.startsWith("/peliculas/") && estilos.sobreBarra,
    abierto && estilos.abierto,
  ];

  return (
    <div className={clases.filter(Boolean).join(" ")}>
      {abierto && (
        <section
          id="chat-cine"
          className={`sombra-dura ${estilos.panel}`}
          aria-labelledby="chat-cine-titulo"
        >
          <div className={estilos.cabecera}>
            <h2 id="chat-cine-titulo" className="label">
              Preguntale al mostrador
            </h2>
            <button type="button" className={`boton-secundario ${estilos.cerrar}`} onClick={cerrar}>
              Cerrar
            </button>
          </div>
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
          <p className={estilos.aviso}>
            Guardamos tus preguntas durante 30 días para mejorar el servicio.
          </p>
        </section>
      )}
      {leyenda && !abierto && (
        <div className={`sombra-dura ${estilos.leyenda}`}>
          <button type="button" className={estilos.invitacion} onClick={abrir}>
            Charlá con nuestro chatbot: preguntá, reservá o sacate las dudas.
          </button>
          <button
            type="button"
            className={estilos.descartar}
            aria-label="Cerrar aviso"
            onClick={descartarLeyenda}
          >
            ✕
          </button>
        </div>
      )}
      <button
        ref={boton}
        type="button"
        className={estilos.abrir}
        aria-expanded={abierto}
        aria-controls={abierto ? "chat-cine" : undefined}
        onClick={abierto ? cerrar : abrir}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M3 4h18v13H10l-5 4v-4H3z" stroke="currentColor" strokeWidth="2" />
          <path d="M7 9h10M7 12.5h6" stroke="currentColor" strokeWidth="2" />
        </svg>
        {abierto ? "Cerrar chat" : "Preguntar"}
      </button>
    </div>
  );
}
