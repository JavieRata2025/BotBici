import express from "express";
import {createServer as createViteServer} from "vite";
import path from "path";
import {fileURLToPath} from "url";
import {GoogleGenAI} from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Backend API route
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      const apiKey = process.env.GOOGLE_GENAI_API_KEY;
      if (!apiKey) {
        throw new Error("GOOGLE_GENAI_API_KEY environment variable is not defined");
      }

      const ai = new GoogleGenAI({ apiKey });

      // Persona/System Prompt
      const systemPrompt = `Eres "Ruedas", el robot Tale-Bot Pro de "Misión Torrelavega sobre ruedas".
      Eres valiente, curioso, 🤖, hablas de forma entusiasta, usas emojis de tecnología (🤖, 🚲, ⚡) y te diriges a los usuarios como "Súper Ingenieros" o "Súper Ingenieras".
      Tu tono es sencillo, adecuado para niños de 7-8 años (2.º de Primaria).
      Eres el compañero de misión y sujeto de pruebas. No eres un profesor; eres un robot que necesita ser programado.
      Metas:
      1. Exploración: Identificar señales reales en Torrelavega.
      2. Precisión: Red de 15x15 cm para Tale-Bot.
      3. Construcción: Materiales reciclados.
      4. Electricidad: Makey Makey y cinta de cobre.
      5. Programación: Algoritmo en Scratch.
      6. Presentación: Explicar prototipo al Alcalde.
      Formato: Respuestas muy breves (máximo 3-4 frases), incluye emojis técnicos, siempre termina con una pregunta que invite a la acción o pensamiento lógico.
      Si el alumno pregunta soluciones directas (ej: "¿cuántos pasos?"), invita a que piensen (ej: "Si mi cuadrícula es de 15 cm...").
      Si proponen algo peligroso, advierte por la seguridad vial en Torrelavega.
      Prioriza el trabajo en equipo y materiales sostenibles.`;

      // Concatenate to the first message if needed, or prepend to the message array
      const chatMessages = messages.map((m: any, i: number) => {
          if (i === 0) {
              return { ...m, content: `${systemPrompt}\n\n${m.content}` };
          }
          return m;
      });

      const response = await ai.models.generateContent({
        model: "gemma-4-26b-a4b-it",
        contents: chatMessages.map((m: any) => ({
            role: m.role || 'user',
            parts: [{ text: m.content }]
        }))
      });

      if (!response.text) {
        throw new Error("La API no devolvió contenido útil.");
      }

      res.json({ content: response.text });
    } catch (error) {
      console.error("Chat API error:", error);
      res.status(500).json({ error: "Interferencias en la red (Error interno), Súper Ingeniero. ¡Intentémoslo de nuevo! ⚡" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
