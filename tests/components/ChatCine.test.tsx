import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatCine } from "@/components/ChatCine/ChatCine";
import { server } from "../msw/setup";

let ruta = "/";
vi.mock("next/navigation", () => ({ usePathname: () => ruta }));

async function preguntar(texto: string) {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByRole("textbox", { name: "Tu pregunta" }), `${texto}{Enter}`);
}

describe("ChatCine", () => {
  beforeEach(() => {
    ruta = "/";
  });

  it("envía la pregunta y conserva el id de la conversación", async () => {
    const cuerpos: unknown[] = [];
    server.use(
      http.post("*/agente/chat", async ({ request }) => {
        cuerpos.push(await request.json());
        return HttpResponse.json({
          conversacion_id: "c1",
          respuesta: `Respuesta ${cuerpos.length}`,
        });
      }),
    );
    render(<ChatCine />);
    await userEvent.click(screen.getByRole("button", { name: "Preguntar" }));

    await preguntar("uno");
    await screen.findByText("Respuesta 1");
    await preguntar("dos");
    await screen.findByText("Respuesta 2");

    expect(cuerpos).toEqual([
      { mensaje: "uno", conversacion_id: null },
      { mensaje: "dos", conversacion_id: "c1" },
    ]);
  });

  it("avisa cuando se superó el límite de consultas", async () => {
    server.use(http.post("*/agente/chat", () => new HttpResponse(null, { status: 429 })));
    render(<ChatCine />);
    await userEvent.click(screen.getByRole("button", { name: "Preguntar" }));

    await preguntar("hola");

    expect(await screen.findByText(/muchas consultas/)).toBeInTheDocument();
  });

  it("no aparece durante la compra", () => {
    ruta = "/carritos/abc";
    render(<ChatCine />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
