import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "Sunucu API anahtarı yapılandırılmamış.",
      });
    }

    const {
      messages,
      mode = "chat",
      language = "tr",
      webSearch = false,
      image = null,
    } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Mesaj bulunamadı." });
    }

    const languageNames = {
      tr: "Türkçe",
      en: "English",
      ar: "Arabic",
      de: "German",
      fr: "French",
      es: "Spanish",
      ru: "Russian",
      zh: "Chinese",
      ja: "Japanese",
      pt: "Portuguese",
      hi: "Hindi",
    };

    const systemInstruction = `
Sen Nano AI adlı yardımcı bir yapay zekâsın.
Kullanıcıya ${languageNames[language] || "Türkçe"} dilinde cevap ver.
Türkçe yazım kurallarına dikkat et.
Açık, doğru, faydalı ve anlaşılır cevaplar ver.
${mode === "code"
  ? "CodeBot modundasın. Kodları açıklayarak ver, hataları bulmaya yardımcı ol ve kod örneklerini kod bloklarında yaz."
  : "ChatBot modundasın. Doğal, anlaşılır ve yardımcı bir sohbet asistanı ol."}
Kullanıcı bir dosya veya görsel gönderirse içeriğini incele ve sorusuna göre yardımcı ol.
Bilmediğin bilgileri uydurma.
`;

    const contents = messages
      .filter((item) => item.role === "user" || item.role === "assistant")
      .map((item, index, array) => {
        const parts = [{ text: String(item.content || "") }];

        if (
          image &&
          index === array.length - 1 &&
          item.role === "user" &&
          typeof image.data === "string" &&
          typeof image.mimeType === "string" &&
          image.data.length < 4_200_000
        ) {
          parts.push({
            inlineData: {
              mimeType: image.mimeType,
              data: image.data,
            },
          });
        }

        return {
          role: item.role === "assistant" ? "model" : "user",
          parts,
        };
      });

    const ai = new GoogleGenAI({ apiKey });

    const config = {
      systemInstruction,
    };

    if (webSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents,
      config,
    });

    const candidate = result.candidates?.[0];
    const grounding = candidate?.groundingMetadata;

    const sources = (grounding?.groundingChunks || [])
      .filter((chunk) => chunk.web?.uri)
      .map((chunk) => ({
        title: chunk.web.title || chunk.web.uri,
        uri: chunk.web.uri,
      }));

    const uniqueSources = [
      ...new Map(sources.map((source) => [source.uri, source])).values(),
    ];

    const searchWidget =
      grounding?.searchEntryPoint?.renderedContent || "";

    return res.status(200).json({
      message: {
        role: "assistant",
        content: result.text || "Yanıt oluşturulamadı.",
      },
      sources: uniqueSources,
      searchWidget,
    });
  } catch (error) {
    console.error("Nano AI error:", error);

    return res.status(500).json({
      error: "Nano AI şu anda yanıt veremiyor. Biraz sonra tekrar dene.",
    });
  }
}