
import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
app.use(express.json());

app.post("/api/chat", async (req, res) => {
  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Mesaj bulunamadı." });
    }

    const contents = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: String(m.content || "") }],
      }));

    let result;
    let lastError;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        result = await ai.models.generateContent({
         model: "gemini-3.5-flash-lite",
          contents,
          config: {
            systemInstruction:
              "Sen Nano AI adlı yardımcı bir yapay zekâsın. Türkçe yazım kurallarına dikkat et. Açık, doğru ve faydalı cevaplar ver.",
          },
        });
        break;
      } catch (error) {
        lastError = error;

        if (error.status !== 503 && error.status !== 429) {
          throw error;
        }

        if (attempt < 3) {
          await new Promise((resolve) =>
            setTimeout(resolve, attempt * 2000)
          );
        }
      }
    }

    if (!result) throw lastError;

    return res.status(200).json({
      message: {
        role: "assistant",
        content: result.text || "Yanıt oluşturulamadı.",
      },
    });
  } catch (error) {
    console.error("Nano AI error:", error);
    return res.status(500).json({
      error: error.message || "Bilinmeyen hata oluştu.",
    });
  }
});

const vite = await createViteServer({
  server: { middlewareMode: true },
});

app.use(vite.middlewares);

app.listen(3000, "0.0.0.0", () => {
  console.log("Nano AI hazır: http://localhost:3000");
});
