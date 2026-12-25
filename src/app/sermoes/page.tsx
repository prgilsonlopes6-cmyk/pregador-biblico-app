
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Sermon {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

export default function Sermoes() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [id, setId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  

  // Estados do Pregador Mestre
  const [masterTopic, setMasterTopic] = useState("");
  const [masterMode, setMasterMode] = useState("expositivo");
  const [masterDuration, setMasterDuration] = useState("45");
  const [isMasterGenerating, setIsMasterGenerating] = useState(false);

  useEffect(() => {
    const savedSermons = localStorage.getItem("pregador_sermoes");
    if (savedSermons) {
      try {
        setSermons(JSON.parse(savedSermons));
      } catch {
        console.error("Erro ao carregar sermões salvos.");
      }
    }
  }, []);

  const saveToLocalStorage = (updatedSermons: Sermon[]) => {
    localStorage.setItem("pregador_sermoes", JSON.stringify(updatedSermons));
    setSermons(updatedSermons);
  };

  const handleSave = () => {
    if (!title || !content) {
      alert("Título e conteúdo são obrigatórios.");
      return;
    }

    const newSermon: Sermon = {
      id: id || Date.now(),
      title,
      content,
      created_at: new Date().toISOString(),
    };

    let updatedSermons: Sermon[];

    if (id) {
      updatedSermons = sermons.map((s) =>
        s.id === id ? newSermon : s
      );
    } else {
      updatedSermons = [newSermon, ...sermons];
    }

    saveToLocalStorage(updatedSermons);
    alert("Sermão guardado com sucesso!");

    if (!id) {
      setTitle("");
      setContent("");
    }
  };

  const handleDelete = (sermonId: number) => {
    if (!confirm("Tem certeza que deseja excluir este sermão?")) return;

    const updatedSermons = sermons.filter((s) => s.id !== sermonId);
    saveToLocalStorage(updatedSermons);

    if (id === sermonId) {
      setId(null);
      setTitle("");
      setContent("");
    }
  };

  const handlePrint = () => {
    if (!title || !content) {
      alert("Nada para imprimir.");
      return;
    }

    window.print();
  };

 
  // Novo gerador: Pregador Mestre
  const handleMasterGenerate = async () => {
    if (!masterTopic.trim()) {
      alert("Informe um tema ou texto bíblico.");
      return;
    }

    setIsMasterGenerating(true);

    try {
      const res = await fetch("/api/pregador-mestre", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: masterTopic,
          mode: masterMode,
          duration: Number(masterDuration),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Não foi possível gerar o estudo.");
        return;
      }

      setId(null);
      setTitle(masterTopic);
      setContent(data.text || "");

      alert(
        "Pregador Mestre concluiu o estudo! O conteúdo está disponível no editor."
      );
    } catch (error) {
      console.error("Erro no Pregador Mestre:", error);
      alert("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setIsMasterGenerating(false);
    }
  };

  const selectSermon = (sermon: Sermon) => {
    setId(sermon.id);
    setTitle(sermon.title);
    setContent(sermon.content);
  };

  const clearEditor = () => {
    setId(null);
    setTitle("");
    setContent("");
  };

  return (
    <div
      className="glass-panel sermoes-page"
      style={{
        marginTop: "2rem",
        width: "100%",
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 className="text-accent">Editor e Gestão de Sermões</h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Organize suas ministrações e use inteligência artificial para
            estudos profundos.
          </p>
        </div>

        <Link href="/">
          <button
            className="btn-primary"
            style={{
              padding: "0.5rem 1rem",
              background: "transparent",
              border: "1px solid var(--border-color)",
            }}
          >
            Voltar para Home
          </button>
        </Link>
      </div>

      <div
        className="sermoes-layout"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
          gap: "2rem",
          width: "100%",
          minWidth: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
          }}
        >
          {/* Meus sermões */}
          <div
            className="glass-panel"
            style={{
              background: "rgba(20, 25, 30, 0.4)",
              padding: "1.5rem",
            }}
          >
            <h3 className="text-gold" style={{ marginBottom: "1rem" }}>
              Meus Sermões
            </h3>

            <div
              style={{
                maxHeight: "300px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
              }}
            >
              {sermons.length === 0 ? (
                <p
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.9rem",
                  }}
                >
                  Nenhum sermão salvo ainda.
                </p>
              ) : (
                sermons.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      padding: "0.8rem",
                      borderBottom: "1px solid var(--border-color)",
                      cursor: "pointer",
                      background:
                        id === s.id
                          ? "rgba(247, 129, 102, 0.1)"
                          : "transparent",
                      borderRadius: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                    onClick={() => selectSermon(s)}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "180px",
                      }}
                    >
                      {s.title}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(s.id);
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#f78166",
                        cursor: "pointer",
                        fontSize: "0.8rem",
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Ferramentas de IA */}
          <div
            className="glass-panel"
            style={{
              background: "rgba(37, 99, 235, 0.05)",
              padding: "1.5rem",
              border: "1px solid rgba(37, 99, 235, 0.2)",
            }}
          >
            <h4 style={{ marginBottom: "1rem", color: "#60a5fa" }}>
              ⚡ Ferramentas de IA
            </h4>

            {/* Novo Pregador Mestre */}
            <div
              style={{
                padding: "1.2rem",
                background: "rgba(0, 0, 0, 0.25)",
                borderRadius: "10px",
                border: "1px solid rgba(96, 165, 250, 0.3)",
              }}
            >
              <h3
                style={{
                  color: "#60a5fa",
                  marginBottom: "0.4rem",
                  fontSize: "1.15rem",
                }}
              >
                📖 Pregador Mestre
              </h3>

              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.85rem",
                  marginBottom: "1rem",
                }}
              >
                Assistente Teológico Inteligente
                <br />
                Exegese • Teologia • Homilética • Pregação
              </p>

              <label
                htmlFor="masterTopic"
                style={{
                  display: "block",
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                }}
              >
                Tema ou texto bíblico
              </label>

              <textarea
                id="masterTopic"
                className="input-field"
                placeholder="Ex.: Romanos 8:28-39 ou A importância da santificação..."
                value={masterTopic}
                onChange={(e) => setMasterTopic(e.target.value)}
                disabled={isMasterGenerating}
                style={{
                  width: "100%",
                  minHeight: "85px",
                  resize: "vertical",
                  marginBottom: "1rem",
                  fontFamily: "inherit",
                }}
              />

              <label
                htmlFor="masterMode"
                style={{
                  display: "block",
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                }}
              >
                Modalidade
              </label>

              <select
                id="masterMode"
                className="input-field"
                value={masterMode}
                onChange={(e) => setMasterMode(e.target.value)}
                disabled={isMasterGenerating}
                style={{
                  width: "100%",
                  marginBottom: "1rem",
                }}
              >
                <option value="expositivo">Sermão expositivo completo</option>
                <option value="exegético">Estudo exegético</option>
                <option value="ebd">Aula de Escola Bíblica Dominical</option>
                <option value="temático">Sermão temático</option>
                <option value="textual">Sermão textual</option>
              </select>

              <label
                htmlFor="masterDuration"
                style={{
                  display: "block",
                  marginBottom: "0.4rem",
                  fontSize: "0.9rem",
                }}
              >
                Duração
              </label>

              <select
                id="masterDuration"
                className="input-field"
                value={masterDuration}
                onChange={(e) => setMasterDuration(e.target.value)}
                disabled={isMasterGenerating}
                style={{
                  width: "100%",
                  marginBottom: "1rem",
                }}
              >
                <option value="30">30 minutos</option>
                <option value="45">45 minutos</option>
                <option value="60">60 minutos</option>
              </select>

              <button
                onClick={handleMasterGenerate}
                disabled={isMasterGenerating}
                className="btn-primary"
                style={{
                  width: "100%",
                  background: isMasterGenerating
                    ? "#374151"
                    : "linear-gradient(135deg, #2563eb, #1e3a8a)",
                  opacity: isMasterGenerating ? 0.7 : 1,
                }}
              >
                {isMasterGenerating
                  ? "Preparando estudo e sermão..."
                  : "✦ Gerar com Pregador Mestre"}
              </button>

              {isMasterGenerating && (
                <p
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.8rem",
                    textAlign: "center",
                    marginTop: "0.8rem",
                  }}
                >
                  A inteligência artificial está preparando seu material.
                  Aguarde...
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Editor de sermões */}
        <div
          className="glass-panel"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h3 className="text-accent">
              {id ? "Editar Sermão" : "Novo Sermão"}
            </h3>

            {id && (
              <button
                onClick={clearEditor}
                style={{
                  background: "transparent",
                  border: "1px solid var(--border-color)",
                  color: "var(--text-secondary)",
                  padding: "0.3rem 0.6rem",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "0.8rem",
                }}
              >
                + Criar Novo
              </button>
            )}
          </div>

          <input
            type="text"
            placeholder="Título do Sermão..."
            className="input-field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onPaste={(e) => {
              const items = e.clipboardData.items;
              for (const item of items) {
                if (item.type.startsWith("image/")) {
                  e.preventDefault();
                  alert(
                    "Imagens não são suportadas. Por favor, cole apenas texto."
                  );
                  return;
                }
              }
            }}
            style={{ fontSize: "1.5rem", fontWeight: "bold" }}
          />

          <textarea
            className="input-field"
            placeholder="Escreva seu sermão ou gere um estudo usando as ferramentas de IA..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onPaste={(e) => {
              const items = e.clipboardData.items;
              for (const item of items) {
                if (item.type.startsWith("image/")) {
                  e.preventDefault();
                  alert(
                    "Imagens não são suportadas. Por favor, cole apenas texto."
                  );
                  return;
                }
              }
            }}
            style={{
              flex: 1,
              minHeight: "450px",
              resize: "none",
              fontFamily: "inherit",
              lineHeight: "1.6",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "1rem",
              marginTop: "1rem",
              flexWrap: "wrap",
            }}
          >
            <button
              className="btn-primary"
              style={{
                background: "transparent",
                border: "1px solid var(--border-color)",
                opacity: title || content ? 1 : 0.5,
              }}
              onClick={clearEditor}
              disabled={!title && !content}
            >
              Limpar
            </button>

            <button
              className="btn-primary"
              onClick={handlePrint}
              style={{
                background: "rgba(37, 99, 235, 0.1)",
                border: "1px solid #3b82f6",
                color: "#60a5fa",
              }}
            >
              Imprimir
            </button>

            <button className="btn-primary" onClick={handleSave}>
              Guardar Sermão
            </button>
          </div>

          <style jsx global>{`
            @media print {
              .glass-panel,
              .btn-primary,
              .input-field,
              .text-accent,
              h1,
              p,
              nav {
                display: none !important;
              }

              body {
                background: white !important;
                color: black !important;
              }

              .print-content {
                display: block !important;
                padding: 2rem;
              }

              .print-title {
                font-size: 24pt;
                font-weight: bold;
                margin-bottom: 1rem;
                border-bottom: 2px solid black;
                padding-bottom: 0.5rem;
              }

              .print-body {
                font-size: 12pt;
                line-height: 1.6;
                white-space: pre-wrap;
              }
            }

            .print-content {
              display: none;
            }

            /* Ajustes responsivos exclusivos da página de sermões */
            .sermoes-page,
            .sermoes-page * {
              box-sizing: border-box;
            }

            .sermoes-page {
              min-width: 0;
              max-width: 100%;
              overflow-x: hidden;
            }

            .sermoes-page h1 {
              font-size: clamp(1.8rem, 5vw, 2.8rem);
              line-height: 1.15;
              overflow-wrap: anywhere;
            }

            .sermoes-page input,
            .sermoes-page textarea,
            .sermoes-page select {
              max-width: 100%;
            }

            @media (max-width: 800px) {
              /* Usa quase toda a largura física da tela, mesmo dentro de um
                 contêiner global com largura máxima. */
              .sermoes-page {
                position: relative;
                left: 50%;
                transform: translateX(-50%);
                width: calc(100vw - 24px) !important;
                max-width: calc(100vw - 24px) !important;
                min-width: 0 !important;
                margin: 1rem 0 0 !important;
                padding: 12px !important;
                overflow-x: hidden;
              }

              .sermoes-layout {
                display: grid !important;
                grid-template-columns: minmax(0, 1fr) !important;
                width: 100% !important;
                min-width: 0 !important;
                gap: 12px !important;
              }

              .sermoes-page .glass-panel {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
              }

              /* Evita que estilos globais deixem os campos estreitos ou
                 centralizados com largura limitada. */
              .sermoes-page .input-field,
              .sermoes-page input,
              .sermoes-page textarea,
              .sermoes-page select {
                display: block;
                width: 100% !important;
                max-width: none !important;
                min-width: 0 !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
                font-size: 16px !important;
              }

              .sermoes-page textarea {
                overflow-wrap: break-word;
              }

              /* Botões distribuídos em linha quando houver espaço e
                 quebrando para outra linha sem ficarem presos à direita. */
              .sermoes-page .glass-panel > div[style*="justify-content: flex-end"] {
                justify-content: stretch !important;
                gap: 8px !important;
              }

              .sermoes-page .glass-panel > div[style*="justify-content: flex-end"] button {
                flex: 1 1 110px;
                min-width: 0;
                padding: 12px 10px !important;
              }
            }
          `}</style>

          <div className="print-content">
            <h1 className="print-title">{title}</h1>
            <div className="print-body">{content}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
