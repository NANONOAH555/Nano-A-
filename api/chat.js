
import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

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

    const result = await ai.models.generateContent({
     model: "gemini-3.5-flash-lite",
      contents,
      config: {
        systemInstruction:
          "Sen Nano AI adlı yardımcı bir yapay zekâsın. Türkçe yazım kurallarına dikkat et. Açık, doğru ve faydalı cevaplar ver.",
      },
    });

    return res.status(200).json({
      message: {
        role: "assistant",
        content: result.text || "Yanıt oluşturulamadı.",
      },
    });
  } catch (error) {
    console.error("Nano AI error:", error);
    return res.status(500).json({
      error: "Nano AI şu anda yanıt veremiyor.",
    });
  }
}
