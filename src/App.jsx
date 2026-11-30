
import { useState, useRef, useEffect } from "react";
import "./App.css";

export default function App() {
  const [mode, setMode] = useState("chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = message) {
    if (!text.trim() || loading) return;

    const question = text.trim();
    const updated = [...messages, { role: "user", content: question }];

    setMessages(updated);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "qwen2.5:1.5b",
          stream: false,
          messages: [
            {
              role: "system",
              content: mode === "chat"
                ? "Sen Nano adlı gelişmiş bir yapay zekâ asistanısın. Türkçe konuş. Bilgili, doğal, anlaşılır ve yardımcı ol."
                : "Sen Nano CodeBot'sun. Uzman bir yazılım geliştiricisi gibi davran. Kodları eksiksiz yaz, hataları çöz, projeleri adım adım geliştir. Türkçe konuş."
            },
            ...updated
          ]
        })
      });

      if (!response.ok) throw new Error("Ollama yanıt vermedi.");

      const data = await response.json();

      setMessages([
        ...updated,
        { role: "assistant", content: data.message.content }
      ]);
    } catch (err) {
      setError(err.message + " Ollama'nın çalıştığını kontrol et.");
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setMessage("");
    setError("");
  }

  const suggestions = mode === "chat"
    ? [
        ["✦", "Bana bir konuda yardımcı ol"],
        ["◈", "Karmaşık bir konuyu açıkla"],
        ["⌘", "Yeni bir fikir bulalım"]
      ]
    : [
        ["</>", "Bana bir web sitesi oluştur"],
        ["⌘", "Python kodu yaz"],
        ["⚡", "Kodumdaki hataları bul"]
      ];

  return (
    <div className="nano-app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <div>
            <h2>NANO<span>AI</span></h2>
            <small>YOUR PERSONAL INTELLIGENCE</small>
          </div>
        </div>

        <button className="new-chat" onClick={newChat}>
          <span>＋</span> Yeni sohbet
        </button>

        <div className="side-label">ÇALIŞMA ALANI</div>

        <button
          className={`nav-item ${mode === "chat" ? "selected" : ""}`}
          onClick={() => setMode("chat")}
        >
          <span className="nav-icon">◉</span>
          ChatBot
          {mode === "chat" && <span className="nav-dot" />}
        </button>

        <button
          className={`nav-item ${mode === "code" ? "selected" : ""}`}
          onClick={() => setMode("code")}
        >
          <span className="nav-icon">{"</>"}</span>
          CodeBot
          {mode === "code" && <span className="nav-dot" />}
        </button>

        <div className="side-label history-label">SON SOHBET</div>

        {messages.length > 0 && (
          <div className="history-item">
            <span>◷</span>
            {messages.find(m => m.role === "user")?.content.slice(0, 23)}
          </div>
        )}

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">N</div>
            <div className="profile-info">
              <strong>Nano AI</strong>
              <small>Yerel yapay zekâ</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>NANO</span>
            <span className="slash">/</span>
            <strong>{mode === "chat" ? "ChatBot" : "CodeBot"}</strong>
          </div>

          <div className="top-actions">
            <div className="model-badge">
              <span className="online-dot" />
              Qwen 2.5 · 1.5B
            </div>
            <div className="top-avatar">N</div>
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="hero-symbol">
                <div className="hero-orbit orbit-one" />
                <div className="hero-orbit orbit-two" />
                <div className="hero-core">N</div>
              </div>

              <div className="welcome-tag">
                <span className="online-dot" />
                YOUR AI ASSISTANT
              </div>

              <h1>
                {mode === "chat"
                  ? <>Merhaba, <span>Nano</span> burada.</>
                  : <>Kodlamaya hazır mısın, <span>geliştirici?</span></>}
              </h1>

              <p className="welcome-description">
                {mode === "chat"
                  ? "Fikirlerini keşfet, sorularını sor ve yeni şeyler öğren."
                  : "Fikirlerini çalışan projelere dönüştürelim. Kod yazalım, geliştirelim ve sorunları çözelim."}
              </p>

              <div className="suggestions">
                {suggestions.map(([icon, title]) => (
                  <button
                    key={title}
                    className="suggestion"
                    onClick={() => sendMessage(title)}
                  >
                    <span>{icon}</span>
                    {title}
                    <b>↗</b>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((item, index) => (
                <div
                  className={`message-row ${item.role === "user" ? "user-row" : ""}`}
                  key={index}
                >
                  <div className={`message-avatar ${item.role === "user" ? "user-avatar" : ""}`}>
                    {item.role === "user" ? "S" : "N"}
                  </div>
                  <div className="message-content">
                    <div className="message-name">
                      {item.role === "user" ? "Sen" : "Nano"}
                      {item.role === "assistant" && <span>AI</span>}
                    </div>
                    <div className="message-text">{item.content}</div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message-row">
                  <div className="message-avatar">N</div>
                  <div className="message-content">
                    <div className="message-name">Nano <span>AI</span></div>
                    <div className="typing">
                      <i /><i /><i />
                      <span>Nano düşünüyor...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </section>

        <div className="composer-wrap">
          {error && <div className="error-message">{error}</div>}

          <div className="composer">
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={
                mode === "chat"
                  ? "Nano'ya istediğini sor..."
                  : "Kodunu veya proje fikrini buraya yaz..."
              }
              rows="1"
            />

            <div className="composer-bottom">
              <div className="composer-info">
                <span>✦</span>
                {mode === "chat" ? "Nano Chat" : "Nano Code"}
                <span className="composer-divider">·</span>
                Shift + Enter yeni satır
              </div>
              <button
                className="send-button"
                onClick={() => sendMessage()}
                disabled={loading || !message.trim()}
              >
                {loading ? "..." : "↑"}
              </button>
            </div>
          </div>

          <div className="disclaimer">
            Nano AI hata yapabilir. Önemli bilgileri kontrol et.
          </div>
        </div>
      </main>
    </div>
  );
}
