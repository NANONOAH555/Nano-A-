
import { useEffect, useRef, useState } from "react";
import "./App.css";

const languages = [
  { code: "tr", name: "Türkçe", native: "Türkçe" },
  { code: "en", name: "English", native: "English" },
  { code: "ar", name: "العربية", native: "العربية" },
  { code: "de", name: "Deutsch", native: "Deutsch" },
  { code: "fr", name: "Français", native: "Français" },
  { code: "es", name: "Español", native: "Español" },
  { code: "ru", name: "Русский", native: "Русский" },
  { code: "zh", name: "中文", native: "中文" },
  { code: "ja", name: "日本語", native: "日本語" },
  { code: "pt", name: "Português", native: "Português" },
  { code: "hi", name: "हिन्दी", native: "हिन्दी" },
];

const ui = {
  tr: {
    newChat: "Yeni sohbet", chat: "ChatBot", code: "CodeBot",
    recent: "Son sohbet", welcome: "Bugün ne yapmak istersin?",
    subtitle: "Nano AI ile fikirlerini gerçeğe dönüştür.",
    placeholder: "Nano AI'ya bir şey sor...", send: "Gönder",
    you: "Sen", assistant: "Nano AI", empty: "Henüz mesaj yok",
    online: "Gemini bağlantısı hazır", thinking: "Nano düşünüyor..."
  },
  en: {
    newChat: "New chat", chat: "ChatBot", code: "CodeBot",
    recent: "Recent chats", welcome: "What would you like to do today?",
    subtitle: "Turn your ideas into reality with Nano AI.",
    placeholder: "Ask Nano AI anything...", send: "Send",
    you: "You", assistant: "Nano AI", empty: "No messages yet",
    online: "Gemini connection ready", thinking: "Nano is thinking..."
  },
  ar: {
    newChat: "محادثة جديدة", chat: "الدردشة", code: "البرمجة",
    recent: "المحادثات الأخيرة", welcome: "ماذا تريد أن تفعل اليوم؟",
    subtitle: "حوّل أفكارك إلى واقع مع Nano AI.",
    placeholder: "اسأل Nano AI...", send: "إرسال",
    you: "أنت", assistant: "Nano AI", empty: "لا توجد رسائل بعد",
    online: "اتصال Gemini جاهز", thinking: "Nano يفكر..."
  },
  de: {
    newChat: "Neuer Chat", chat: "ChatBot", code: "CodeBot",
    recent: "Letzte Chats", welcome: "Was möchtest du heute tun?",
    subtitle: "Verwirkliche deine Ideen mit Nano AI.",
    placeholder: "Frag Nano AI...", send: "Senden",
    you: "Du", assistant: "Nano AI", empty: "Noch keine Nachrichten",
    online: "Gemini-Verbindung bereit", thinking: "Nano denkt nach..."
  },
  fr: {
    newChat: "Nouvelle discussion", chat: "ChatBot", code: "CodeBot",
    recent: "Discussions récentes",
    welcome: "Que souhaites-tu faire aujourd'hui ?",
    subtitle: "Transforme tes idées en réalité avec Nano AI.",
    placeholder: "Demande quelque chose à Nano AI...", send: "Envoyer",
    you: "Vous", assistant: "Nano AI", empty: "Aucun message",
    online: "Connexion Gemini prête", thinking: "Nano réfléchit..."
  },
  es: {
    newChat: "Nuevo chat", chat: "ChatBot", code: "CodeBot",
    recent: "Chats recientes", welcome: "¿Qué te gustaría hacer hoy?",
    subtitle: "Convierte tus ideas en realidad con Nano AI.",
    placeholder: "Pregúntale a Nano AI...", send: "Enviar",
    you: "Tú", assistant: "Nano AI", empty: "Aún no hay mensajes",
    online: "Conexión Gemini lista", thinking: "Nano está pensando..."
  },
  ru: {
    newChat: "Новый чат", chat: "ChatBot", code: "CodeBot",
    recent: "Недавние чаты", welcome: "Что хотите сделать сегодня?",
    subtitle: "Воплощайте идеи с Nano AI.",
    placeholder: "Спросите Nano AI...", send: "Отправить",
    you: "Вы", assistant: "Nano AI", empty: "Пока нет сообщений",
    online: "Подключение Gemini готово", thinking: "Nano думает..."
  },
  zh: {
    newChat: "新对话", chat: "聊天", code: "编程",
    recent: "最近对话", welcome: "今天想做什么？",
    subtitle: "用 Nano AI 将想法变为现实。",
    placeholder: "向 Nano AI 提问...", send: "发送",
    you: "你", assistant: "Nano AI", empty: "暂无消息",
    online: "Gemini 连接已就绪", thinking: "Nano 正在思考..."
  },
  ja: {
    newChat: "新しいチャット", chat: "チャット", code: "コード",
    recent: "最近のチャット", welcome: "今日は何をしますか？",
    subtitle: "Nano AI でアイデアを形にしましょう。",
    placeholder: "Nano AI に質問...", send: "送信",
    you: "あなた", assistant: "Nano AI", empty: "まだメッセージはありません",
    online: "Gemini 接続準備完了", thinking: "Nano が考えています..."
  },
  pt: {
    newChat: "Novo chat", chat: "ChatBot", code: "CodeBot",
    recent: "Conversas recentes",
    welcome: "O que você gostaria de fazer hoje?",
    subtitle: "Transforme suas ideias em realidade com Nano AI.",
    placeholder: "Pergunte ao Nano AI...", send: "Enviar",
    you: "Você", assistant: "Nano AI", empty: "Ainda sem mensagens",
    online: "Conexão Gemini pronta", thinking: "Nano está pensando..."
  },
  hi: {
    newChat: "नई चैट", chat: "चैटबॉट", code: "कोडबॉट",
    recent: "हाल की चैट", welcome: "आज आप क्या करना चाहेंगे?",
    subtitle: "Nano AI के साथ अपने विचारों को साकार करें।",
    placeholder: "Nano AI से पूछें...", send: "भेजें",
    you: "आप", assistant: "Nano AI", empty: "अभी कोई संदेश नहीं",
    online: "Gemini कनेक्शन तैयार है", thinking: "Nano सोच रहा है..."
  },
};

const suggestions = [
  {
    icon: "✦",
    title: "Bir fikir geliştir",
    prompt: "Bana yaratıcı ve ilginç bir proje fikri öner."
  },
  {
    icon: "⌘",
    title: "Kod yaz",
    prompt: "Bana modern bir web sitesi için örnek kod hazırla."
  },
  {
    icon: "◈",
    title: "Bir konuyu öğren",
    prompt: "Yapay zekânın nasıl çalıştığını basitçe açıkla."
  },
];

export default function App() {
  const [language, setLanguage] = useState("tr");
  const [mode, setMode] = useState("chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const t = ui[language] || ui.tr;
  const rtl = language === "ar";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = message) {
    const content = text.trim();

    if (!content || loading) return;

    const updated = [
      ...messages,
      { role: "user", content }
    ];

    setMessages(updated);
    setMessage("");
    setError("");
    setLoading(true);

    const languageName =
      languages.find((item) => item.code === language)?.name || "Turkish";

    const systemPrompt =
      mode === "code"
        ? `You are Nano CodeBot, an expert programming assistant. Reply in ${languageName}. Write correct, complete, useful code. Explain briefly when needed.`
        : `You are Nano AI, a helpful, intelligent and friendly assistant. Always reply in ${languageName}.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            { role: "user", content: systemPrompt },
            ...updated.map((item) => ({
              role: item.role,
              content: item.content
            }))
          ]
        })
      });

      const aiResult = await response.json();

      if (!response.ok) {
        throw new Error(
          aiResult.error || "Nano AI bağlantı hatası"
        );
      }

      const answer =
        aiResult.message?.content || "Yanıt alınamadı.";

      setMessages([
        ...updated,
        { role: "assistant", content: answer }
      ]);

    } catch (err) {
      setError(
        err.message.includes("Failed to fetch")
          ? "Nano AI sunucusuna bağlanılamadı. İnternet bağlantını kontrol et."
          : err.message
      );

    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function newChat() {
    setMessages([]);
    setError("");
    setMessage("");
    setMode("chat");
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  return (
    <div
      className={`nano-app ${rtl ? "rtl" : ""}`}
      dir={rtl ? "rtl" : "ltr"}
    >
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">N</div>
          <div className="brand-name">
            NANO<span>AI</span>
            <small>INTELLIGENCE STUDIO</small>
          </div>
        </div>

        <button className="new-chat" onClick={newChat}>
          <span>＋</span> {t.newChat}
        </button>

        <div className="nav-label">WORKSPACE</div>

        <button
          className={`nav-item ${mode === "chat" ? "active" : ""}`}
          onClick={() => setMode("chat")}
        >
          <span className="nav-icon">✧</span>
          {t.chat}
          <span className="nav-arrow">›</span>
        </button>

        <button
          className={`nav-item ${mode === "code" ? "active" : ""}`}
          onClick={() => setMode("code")}
        >
          <span className="nav-icon">⌘</span>
          {t.code}
          <span className="nav-arrow">›</span>
        </button>

        <div className="nav-label recent-label">{t.recent}</div>

        {messages.length > 0 && (
          <button
            className="recent-chat"
            onClick={() => inputRef.current?.focus()}
          >
            <span>◌</span>
            {messages.find((m) => m.role === "user")?.content.slice(0, 24)}...
          </button>
        )}

        <div className="sidebar-bottom">
          <div className="connection-card">
            <span className="connection-dot" />
            <div>
              <strong>{t.online}</strong>
              <small>Gemini 3.5 Flash Lite</small>
            </div>
          </div>

          <div className="profile">
            <div className="profile-avatar">N</div>
            <div className="profile-info">
              <strong>Nano AI</strong>
              <small>Personal workspace</small>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <b>/</b>
            <strong>{mode === "chat" ? t.chat : t.code}</strong>
          </div>

          <div className="topbar-right">
            <div className="model-pill">
              <span className="model-dot" />
              GEMINI
              <span className="model-version">AI</span>
            </div>

            <select
              className="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Language"
            >
              {languages.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.native}
                </option>
              ))}
            </select>

            <div className="top-avatar">N</div>
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome-screen">
              <div className="hero-orb">
                <div className="orb-ring ring-one" />
                <div className="orb-ring ring-two" />
                <div className="orb-core">N</div>
                <span className="orb-spark spark-one">✦</span>
                <span className="orb-spark spark-two">✧</span>
              </div>

              <div className="eyebrow">
                <span />
                YOUR PERSONAL AI STUDIO
                <span />
              </div>

              <h1>
                {t.welcome.split(" ").slice(0, -1).join(" ")}{" "}
                <span>{t.welcome.split(" ").slice(-1)}</span>
              </h1>

              <p className="welcome-subtitle">{t.subtitle}</p>

              <div className="suggestion-grid">
                {suggestions.map((item, index) => (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() =>
                      sendMessage(
                        language === "tr"
                          ? item.prompt
                          : `${item.title}: ${item.prompt}`
                      )
                    }
                  >
                    <span className={`suggestion-icon suggestion-${index}`}>
                      {item.icon}
                    </span>
                    <strong>{item.title}</strong>
                    <small>{item.prompt}</small>
                    <span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>

              <div className="welcome-foot">
                <span className="tiny-pulse" />
                {t.online}
                <span className="foot-separator">·</span>
                Gemini API connection
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {messages.map((item, index) => (
                <div
                  className={`message-row ${
                    item.role === "user" ? "user-row" : "assistant-row"
                  }`}
                  key={index}
                >
                  <div
                    className={`message-avatar ${
                      item.role === "user" ? "user-avatar" : "ai-avatar"
                    }`}
                  >
                    {item.role === "user" ? "Y" : "N"}
                  </div>

                  <div className="message-content">
                    <div className="message-meta">
                      {item.role === "user" ? t.you : t.assistant}
                      <span>{item.role === "assistant" ? "✦" : ""}</span>
                    </div>

                    <div className="message-bubble">
                      {item.content}
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant-row">
                  <div className="message-avatar ai-avatar">N</div>
                  <div className="message-content">
                    <div className="message-meta">{t.assistant}</div>
                    <div className="message-bubble typing">
                      <i />
                      <i />
                      <i />
                      <span>{t.thinking}</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        {error && (
          <div className="error-banner">
            <span>!</span>
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        <footer className="composer-wrap">
          <div className="composer">
            <textarea
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.placeholder}
              rows="1"
              disabled={loading}
            />

            <div className="composer-bottom">
              <div className="composer-hint">
                <span>✦</span>
                {mode === "code" ? "Code mode active" : "Nano AI"}
                <span className="hint-divider">·</span>
                Shift + Enter for new line
              </div>

              <button
                className="send-button"
                onClick={() => sendMessage()}
                disabled={!message.trim() || loading}
              >
                {loading ? (
                  <span className="send-spinner" />
                ) : (
                  <span>↑</span>
                )}
              </button>
            </div>
          </div>

          <div className="disclaimer">
            Nano AI can make mistakes. Check important information.
          </div>
        </footer>
      </main>
    </div>
  );
}
