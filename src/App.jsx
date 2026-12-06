
import { useEffect, useRef, useState } from "react";
import "./App.css";

const DAILY_LIMIT = 100;

const LANGUAGES = [
  ["tr", "Türkçe"], ["en", "English"], ["ar", "العربية"],
  ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"],
  ["ru", "Русский"], ["zh", "中文"], ["ja", "日本語"],
  ["pt", "Português"], ["hi", "हिन्दी"],
];

const TRANSLATIONS = {
  tr: {
    newChat: "Yeni sohbet",
    chat: "ChatBot",
    code: "CodeBot",
    welcome: "Nasıl yardımcı olabilirim?",
    subtitle: "Fikirlerini keşfet. Sorularını sor. Birlikte üretelim.",
    placeholder: "Nano AI'ye mesaj gönder...",
    send: "Gönder",
    settings: "Ayarlar",
    export: "Sohbeti indir",
    web: "Web arama",
    upload: "Dosya ekle",
    online: "Çevrimiçi",
    thinking: "Yanıt hazırlanıyor...",
    limit: "Günlük kullanım",
    error: "Bir hata oluştu.",
    remaining: "mesaj kaldı",
  },
  en: {
    newChat: "New chat",
    chat: "ChatBot",
    code: "CodeBot",
    welcome: "How can I help you?",
    subtitle: "Explore ideas. Ask questions. Create something together.",
    placeholder: "Message Nano AI...",
    send: "Send",
    settings: "Settings",
    export: "Export chat",
    web: "Web search",
    upload: "Attach file",
    online: "Online",
    thinking: "Thinking...",
    limit: "Daily usage",
    error: "Something went wrong.",
    remaining: "messages left",
  },
};

function getTodayKey() {
  const date = new Date();
  const localDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return `nano_usage_${localDate}`;
}

const SPEECH_LANGUAGES = {
  tr: "tr-TR",
  en: "en-US",
  ar: "ar-SA",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
  ru: "ru-RU",
  zh: "zh-CN",
  ja: "ja-JP",
  pt: "pt-PT",
  hi: "hi-IN",
};

export default function App() {
  const [language, setLanguage] = useState("tr");
  const [mode, setMode] = useState("chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [webSearch, setWebSearch] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [listening, setListening] = useState(false);
  const [used, setUsed] = useState(
    () => Number(localStorage.getItem(getTodayKey()) || 0)
  );

  const inputRef = useRef(null);
  const chatAreaRef = useRef(null);
  const fileRef = useRef(null);
  const recognitionRef = useRef(null);

  const t = TRANSLATIONS[language] || TRANSLATIONS.tr;
  const remaining = Math.max(0, DAILY_LIMIT - used);

  // Yalnızca sohbet alanını kaydırır.
  useEffect(() => {
    const chatArea = chatAreaRef.current;

    if (chatArea) {
      chatArea.scrollTo({
        top: chatArea.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, loading]);

  // Mikrofonla sesli yazma.
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = SPEECH_LANGUAGES[language] || "tr-TR";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;

      setMessage((old) => `${old}${old ? " " : ""}${transcript}`);
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // Mikrofon zaten durmuş olabilir.
      }
    };
  }, [language]);

  function startNewChat() {
    setMessages([]);
    setMessage("");
    setAttachment(null);
    setError("");
    setMode("chat");

    try {
      recognitionRef.current?.stop();
    } catch {
      // Mikrofon zaten durmuş olabilir.
    }

    setListening(false);
  }

  function startVoiceInput() {
    if (!recognitionRef.current) {
      setError("Tarayıcın sesle yazmayı desteklemiyor.");
      return;
    }

    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError("");
    setListening(true);

    try {
      recognitionRef.current.start();
    } catch {
      setListening(false);
      setError("Mikrofon başlatılamadı. Tekrar deneyebilirsin.");
    }
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      setError("Dosya boyutu en fazla 3 MB olabilir.");
      event.target.value = "";
      return;
    }

    const isImage = file.type.startsWith("image/");
    const isText = /\.(txt|md|csv|json)$/i.test(file.name);

    if (!isImage && !isText) {
      setError("TXT, MD, CSV, JSON ve görsel dosyaları destekleniyor.");
      event.target.value = "";
      return;
    }

    try {
      if (isImage) {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        setAttachment({
          name: file.name,
          mimeType: file.type,
          data: String(dataUrl).split(",")[1],
          isImage: true,
        });
      } else {
        const content = await file.text();

        setAttachment({
          name: file.name,
          text: content.slice(0, 30000),
          isImage: false,
        });
      }

      setError("");
    } catch {
      setError("Dosya okunamadı.");
    }

    event.target.value = "";
  }

  function exportChat() {
    if (!messages.length) {
      setError("İndirilecek sohbet bulunamadı.");
      return;
    }

    const content = messages
      .map((item) => {
        const role = item.role === "user" ? "Sen" : "Nano AI";
        return `${role}:\n${item.content}`;
      })
      .join("\n\n----------------------\n\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Nano-AI-Sohbet.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  async function sendMessage(value = message, requestedMode = mode) {
    const prompt = value.trim();

    if ((!prompt && !attachment) || loading) return;

    if (used >= DAILY_LIMIT) {
      setError("Bugünkü mesaj sınırına ulaştın. Yarın tekrar deneyebilirsin.");
      return;
    }

    const file = attachment;

    const userText = [
      prompt,
      file?.text ? `\n\nDosya: ${file.name}\n${file.text}` : "",
      file?.isImage ? `\n\nEkli görsel: ${file.name}` : "",
    ].join("");

    const nextMessages = [
      ...messages,
      { role: "user", content: userText },
    ];

    setMessages(nextMessages);
    setMessage("");
    setAttachment(null);
    setError("");
    setLoading(true);

    const nextUsed = used + 1;
    setUsed(nextUsed);
    localStorage.setItem(getTodayKey(), String(nextUsed));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: requestedMode,
          language,
          webSearch,
          messages: nextMessages,
          image: file?.isImage
            ? {
                mimeType: file.mimeType,
                data: file.data,
              }
            : null,
        }),
      });

      const rawResponse = await response.text();
      let data;

      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error(
          response.status === 404
            ? "API bulunamadı. Vercel bağlantısını kontrol et."
            : "Sunucudan geçerli bir yanıt alınamadı."
        );
      }

      if (!response.ok) {
        throw new Error(data.error || t.error);
      }

      if (!data.message?.content) {
        throw new Error("Yapay zekâ boş yanıt gönderdi.");
      }

      const assistantMessage = {
        role: "assistant",
        content: data.message.content,
        sources: data.sources || [],
      };

      setMessages((old) => [...old, assistantMessage]);
    } catch (err) {
      setError(err.message || t.error);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="nano-app">
      <div className="stars" />
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <img src="/favicon.svg" alt="Nano AI" />
          </div>

          <div className="brand-copy">
            <strong>NANO AI</strong>
            <span>INTELLIGENCE SPACE</span>
          </div>
        </div>

        <button className="new-chat" onClick={startNewChat}>
          <span>＋</span>
          {t.newChat}
        </button>

        <div className="nav-label">WORKSPACE</div>

        <button
          className={`nav-item ${mode === "chat" ? "active" : ""}`}
          onClick={() => setMode("chat")}
        >
          <span>✦</span>
          {t.chat}
        </button>

        <button
          className={`nav-item ${mode === "code" ? "active" : ""}`}
          onClick={() => setMode("code")}
        >
          <span>⌘</span>
          {t.code}
        </button>

        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-title">{t.limit}</div>

            <div className="usage-number">
              {remaining}
              <span> / {DAILY_LIMIT}</span>
            </div>

            <div className="usage-track">
              <i style={{ width: `${(used / DAILY_LIMIT) * 100}%` }} />
            </div>
          </div>

          <button className="nav-item" onClick={() => setSettingsOpen(true)}>
            <span>⚙</span>
            {t.settings}
          </button>

          <button className="nav-item" onClick={exportChat}>
            <span>⇩</span>
            {t.export}
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            <span className="status-dot" />
            {t.online}
          </div>

          <div className="topbar-right">
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label="Language"
            >
              {LANGUAGES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <button
              className="icon-button"
              onClick={() => setSettingsOpen(true)}
              title={t.settings}
            >
              ⚙
            </button>
          </div>
        </header>

        <section className="chat-area" ref={chatAreaRef}>
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="orb-wrap">
                <div className="orb-ring ring-one" />
                <div className="orb-ring ring-two" />
                <div className="orb-ring ring-three" />

                <div className="orb">
                  <img src="/favicon.svg" alt="" />
                </div>

                <span className="orb-spark spark-one">✦</span>
                <span className="orb-spark spark-two">✧</span>
                <span className="orb-spark spark-three">✧</span>
              </div>

              <div className="eyebrow">WELCOME TO NANO AI</div>

              <h1>{t.welcome}</h1>
              <p>{t.subtitle}</p>

              <div className="suggestions">
                <button
                  onClick={() =>
                    sendMessage("Bana yaratıcı bir proje fikri öner.")
                  }
                >
                  <span>✧</span>
                  <b>Fikir üret</b>
                  <small>Yeni bir şey keşfet</small>
                </button>

                <button
                  onClick={() => {
                    setMode("code");
                    sendMessage(
                      "Bana basit bir JavaScript örneği göster.",
                      "code"
                    );
                  }}
                >
                  <span>⌘</span>
                  <b>Kod yaz</b>
                  <small>Birlikte geliştirelim</small>
                </button>

                <button
                  onClick={() =>
                    sendMessage("Bana bugün yeni bir şey öğret.")
                  }
                >
                  <span>◈</span>
                  <b>Öğren</b>
                  <small>Merak ettiğini keşfet</small>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((item, index) => (
                <article
                  className={`message-row ${item.role}`}
                  key={index}
                >
                  <div className="avatar">
                    {item.role === "user" ? (
                      "S"
                    ) : (
                      <img src="/favicon.svg" alt="" />
                    )}
                  </div>

                  <div className="message-content">
                    <div className="message-name">
                      {item.role === "user" ? "Sen" : "Nano AI"}
                    </div>

                    <div className="bubble">{item.content}</div>

                    {item.sources?.length > 0 && (
                      <div className="sources">
                        <b>Kaynaklar</b>

                        {item.sources.map((source, i) => (
                          <a
                            key={i}
                            href={source.uri}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {source.title || source.uri}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="avatar">
                    <img src="/favicon.svg" alt="" />
                  </div>

                  <div className="message-content">
                    <div className="message-name">Nano AI</div>

                    <div className="bubble typing">
                      <i />
                      <i />
                      <i />
                      <span>{t.thinking}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <footer className="composer-wrap">
          {attachment && (
            <div className="attachment-chip">
              <span>
                {attachment.isImage ? "▧" : "▤"} {attachment.name}
              </span>

              <button onClick={() => setAttachment(null)}>×</button>
            </div>
          )}

          <div className="composer-tools">
            <button
              className={`tool-button ${webSearch ? "selected" : ""}`}
              onClick={() => setWebSearch((old) => !old)}
            >
              ◉ {t.web}
            </button>

            <button
              className="tool-button"
              onClick={() => fileRef.current?.click()}
            >
              ＋ {t.upload}
            </button>

            <input
              ref={fileRef}
              type="file"
              hidden
              accept=".txt,.md,.csv,.json,image/*"
              onChange={handleFile}
            />
          </div>

          <div className="composer">
            <textarea
              ref={inputRef}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={t.placeholder}
              rows={1}
            />

            <button
              className={`mic-button ${listening ? "listening" : ""}`}
              onClick={startVoiceInput}
              title="Sesle yaz"
            >
              {listening ? "■" : "🎙"}
            </button>

            <button
              className="send-button"
              disabled={loading || (!message.trim() && !attachment)}
              onClick={() => sendMessage()}
              title={t.send}
            >
              ↑
            </button>
          </div>

          <div className="disclaimer">
            Nano AI hata yapabilir. Önemli bilgileri kontrol etmeyi unutma.
          </div>
        </footer>
      </main>

      {settingsOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="settings-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span>PERSONALIZE YOUR SPACE</span>
                <h2>{t.settings}</h2>
              </div>

              <button onClick={() => setSettingsOpen(false)}>×</button>
            </div>

            <label className="setting-row">
              <span>
                <b>{t.web}</b>
                <small>Web aramasını etkinleştir</small>
              </span>

              <input
                type="checkbox"
                checked={webSearch}
                onChange={(event) => setWebSearch(event.target.checked)}
              />
            </label>

            <div className="setting-row">
              <span>
                <b>{t.limit}</b>
                <small>
                  Bugün {used} / {DAILY_LIMIT} mesaj kullandın
                </small>
              </span>

              <span className="setting-value">{remaining} kaldı</span>
            </div>

            <button
              className="clear-button"
              onClick={() => {
                startNewChat();
                setSettingsOpen(false);
              }}
            >
              Yeni sohbet başlat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
