import { useState, useEffect, useRef, useCallback } from "react";
import newLogoPath from "@assets/Hidro_Sinu_Icono__1778040606670.png";

type Screen = "splash" | "inicio" | "espera" | "resultado";

const WEBHOOK_URL =
  "https://hook.us2.make.com/4ii76ilz828hzt31r7iz6ssgqbogvc51";

export default function HidroBot() {
  const [screen, setScreen] = useState<Screen>("splash");
  const [tipoGlobal, setTipoGlobal] = useState("");
  const [resultHtml, setResultHtml] = useState<string | null>(null);
  const [overlayVisible, setOverlayVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOverlayVisible(true);
      setScreen("inicio");
      const hide = setTimeout(() => setOverlayVisible(false), 500);
      return () => clearTimeout(hide);
    }, 7000);
    return () => clearTimeout(timer);
  }, []);

  const intervaloConsultaRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const intervaloReenvioRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  const clearAllIntervals = useCallback(() => {
    if (intervaloConsultaRef.current)
      clearInterval(intervaloConsultaRef.current);
    if (intervaloReenvioRef.current) clearInterval(intervaloReenvioRef.current);
    intervaloConsultaRef.current = null;
    intervaloReenvioRef.current = null;
  }, []);

  useEffect(() => {
    return () => clearAllIntervals();
  }, [clearAllIntervals]);

  const mostrarResultado = useCallback(
    (html: string) => {
      clearAllIntervals();
      setResultHtml(html);
      setScreen("resultado");
    },
    [clearAllIntervals],
  );

  const enviarPeticion = useCallback(
    (tipo: string) => {
      fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo }),
      })
        .then((res) => res.text())
        .then((html) => {
          console.log("✅ Respuesta recibida de Make");
          if (html && html.length > 0) {
            mostrarResultado(html);
          }
        })
        .catch((err) => console.error("❌ Error al enviar:", err));
    },
    [mostrarResultado],
  );

  const revisarRespuesta = useCallback(() => {
    intervaloConsultaRef.current = setInterval(() => {
      fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consulta: "estado" }),
      })
        .then((res) => res.text())
        .then((html) => {
          if (html && html.length > 0 && html.includes("Reporte")) {
            mostrarResultado(html);
          }
        })
        .catch((err) => console.error("Error al consultar:", err));
    }, 10000);
  }, [mostrarResultado]);

  const iniciarReenvio = useCallback(
    (tipo: string) => {
      intervaloReenvioRef.current = setInterval(() => {
        enviarPeticion(tipo);
      }, 120000);
    },
    [enviarPeticion],
  );

  const enviarSolicitud = useCallback(
    (tipo: string) => {
      clearAllIntervals();
      setTipoGlobal(tipo);
      setScreen("espera");
      enviarPeticion(tipo);
      iniciarReenvio(tipo);
      revisarRespuesta();
    },
    [clearAllIntervals, enviarPeticion, iniciarReenvio, revisarRespuesta],
  );

  const volverInicio = useCallback(() => {
    clearAllIntervals();
    setScreen("inicio");
    setResultHtml(null);
    setTipoGlobal("");
  }, [clearAllIntervals]);

  const tipoLabel: Record<string, string> = {
    hoy: "Pronóstico de Hoy",
    mañana: "Pronóstico de Mañana",
    semana: "Pronóstico de Semana",
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      }}
    >
      {overlayVisible && <div className="transition-overlay" />}

      <div style={{ width: "100%", maxWidth: 500, padding: 20 }}>
        {/* ===== PANTALLA SPLASH ===== */}
        {screen === "splash" && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              background: "white",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              className="animate-fade-in"
              style={{ textAlign: "center", padding: "0 40px" }}
            >
              <div
                style={{
                  marginBottom: 30,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <img
                  src={newLogoPath}
                  alt="Logo Hidro Sinú"
                  data-testid="img-splash-logo"
                  style={{
                    width: 150,
                    height: 150,
                    borderRadius: 28,
                    objectFit: "contain",
                    display: "block",
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: 36,
                  color: "#000000",
                  fontWeight: 700,
                  marginBottom: 40,
                  letterSpacing: 1,
                }}
                data-testid="text-splash-titulo"
              >
                Hidro Sinú
              </div>
              <div
                style={{
                  width: "100%",
                  maxWidth: 280,
                  height: 6,
                  background: "#e2e8f0",
                  borderRadius: 10,
                  overflow: "hidden",
                  margin: "0 auto",
                }}
              >
                <div className="splash-progress-bar" />
              </div>
            </div>
          </div>
        )}

        {/* ===== PANTALLA INICIO ===== */}
        {screen === "inicio" && (
          <div
            className="animate-slide-up"
            style={{
              background: "white",
              borderRadius: 25,
              padding: "30px 20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: 30 }}>
              <img
                src={newLogoPath}
                alt="Hidro Sinú Logo"
                data-testid="img-logo"
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 20,
                  objectFit: "contain",
                  boxShadow: "0 10px 30px rgba(21, 101, 192, 0.25)",
                  display: "block",
                  margin: "0 auto 15px",
                }}
              />
              <div
                style={{ fontSize: 28, color: "#1565c0", fontWeight: 700 }}
                data-testid="text-titulo"
              >
                Hidro Sinú
              </div>
            </div>

            <div
              style={{
                background: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
                padding: 15,
                borderRadius: 15,
                marginBottom: 25,
                borderLeft: "4px solid #1565c0",
                fontSize: 14,
                color: "#0d47a1",
                lineHeight: 1.6,
              }}
            >
              <strong>Hola Usuario,</strong> Este es un sistema automático que
              monitoreo que analiza el clima y el nivel del rio Sinú para
              brindar información oportuna, de calidad y en tiempo real para
              todas las personas.
            </div>

            <div
              style={{
                textAlign: "center",
                marginBottom: 20,
                fontSize: 16,
                fontWeight: 600,
                color: "#1565c0",
              }}
            >
              ¿Qué deseas consultar?
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
              {[
                {
                  tipo: "hoy",
                  emoji: "☀️",
                  titulo: "Pronóstico de Hoy",
                  descripcion: "Consulta el estado actual del clima y del río.",
                },
                {
                  tipo: "mañana",
                  emoji: "🌤️",
                  titulo: "Pronóstico de Mañana",
                  descripcion:
                    "Consulta el comportamiento del clima para el día de mañana junto con la tendencia estimada del rio Sinú.",
                },
                {
                  tipo: "semana",
                  emoji: "📅",
                  titulo: "Pronóstico de Semana",
                  descripcion:
                    "Consulta los datos semanales del clima junto con la tendencia estimada del rio Sinú.",
                },
              ].map((card) => (
                <ForecastCard
                  key={card.tipo}
                  tipo={card.tipo}
                  emoji={card.emoji}
                  titulo={card.titulo}
                  descripcion={card.descripcion}
                  onClick={() => enviarSolicitud(card.tipo)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ===== PANTALLA ESPERA ===== */}
        {screen === "espera" && (
          <div
            className="animate-slide-up"
            style={{
              background: "white",
              borderRadius: 25,
              padding: "40px 20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              textAlign: "center",
            }}
          >
            <h2
              style={{
                fontSize: 26,
                color: "#1565c0",
                marginBottom: 20,
                fontWeight: 700,
              }}
              data-testid="text-titulo-espera"
            >
              Procesando solicitud
            </h2>

            {tipoGlobal && (
              <div
                style={{
                  display: "inline-block",
                  background: "linear-gradient(135deg, #e3f2fd, #bbdefb)",
                  color: "#0d47a1",
                  padding: "6px 16px",
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                {tipoLabel[tipoGlobal] || tipoGlobal}
              </div>
            )}

            <p
              style={{
                color: "#718096",
                fontSize: 14,
                marginBottom: 8,
                lineHeight: 1.6,
              }}
            >
              La solicitud puede tardar unos minutos por favor no salga de la
              app.
            </p>

            <p
              style={{
                color: "#1565c0",
                fontSize: 15,
                fontWeight: 600,
                marginBottom: 18,
                textAlign: "center",
              }}
            >
              Procesando
            </p>

            <RobotAnimacion />

            <button
              data-testid="button-cancelar"
              onClick={volverInicio}
              style={{
                width: "100%",
                background: "transparent",
                border: "2px solid #e57373",
                color: "#e57373",
                padding: "12px",
                borderRadius: 18,
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
                marginTop: 20,
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "#c62828";
                (e.currentTarget as HTMLButtonElement).style.color = "#c62828";
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor =
                  "#e57373";
                (e.currentTarget as HTMLButtonElement).style.color = "#e57373";
              }}
            >
              ✕ &nbsp; Cancelar Solicitud
            </button>
          </div>
        )}

        {/* ===== PANTALLA RESULTADO ===== */}
        {screen === "resultado" && resultHtml && (
          <div
            className="animate-slide-up"
            style={{
              background: "white",
              borderRadius: 25,
              padding: "30px 20px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
            }}
          >
            <h2
              style={{
                fontSize: 26,
                color: "#1565c0",
                marginBottom: 8,
                textAlign: "center",
                fontWeight: 700,
              }}
              data-testid="text-titulo-resultado"
            >
              Resultado
            </h2>

            {tipoGlobal && (
              <div style={{ textAlign: "center", marginBottom: 20 }}>
                <span
                  style={{
                    display: "inline-block",
                    background: "linear-gradient(135deg, #e3f2fd, #bbdefb)",
                    color: "#0d47a1",
                    padding: "6px 16px",
                    borderRadius: 20,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {tipoLabel[tipoGlobal] || tipoGlobal}
                </span>
              </div>
            )}

            <div
              className="respuesta-html"
              data-testid="div-respuesta"
              dangerouslySetInnerHTML={{ __html: resultHtml }}
              style={{ marginBottom: 15 }}
            />

            <button
              data-testid="button-volver"
              onClick={volverInicio}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #1565c0, #1976d2)",
                color: "white",
                padding: 12,
                borderRadius: 18,
                border: "none",
                fontSize: 16,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.3s",
              }}
              onMouseOver={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "linear-gradient(135deg, #0d47a1, #1565c0)";
              }}
              onMouseOut={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "linear-gradient(135deg, #1565c0, #1976d2)";
              }}
            >
              ← Volver al inicio
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function RobotAnimacion() {
  const segmentos = 12;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        padding: "18px 0 10px",
      }}
    >
      <svg viewBox="0 0 50 50" width="52" height="52">
        {Array.from({ length: segmentos }).map((_, i) => {
          const angle = (i * 360) / segmentos;
          const rad = (angle * Math.PI) / 180;
          const r = 18;
          const cx = 25 + r * Math.sin(rad);
          const cy = 25 - r * Math.cos(rad);
          return (
            <rect
              key={i}
              x={cx - 2}
              y={cy - 5}
              width="4"
              height="9"
              rx="2"
              fill="#1565c0"
              transform={`rotate(${angle}, ${cx}, ${cy})`}
              opacity={((i + 1) / segmentos).toFixed(2)}
              style={{
                animation: `spinnerFade 1s linear infinite`,
                animationDelay: `${-(i / segmentos).toFixed(3)}s`,
              }}
            />
          );
        })}
      </svg>
    </div>
  );
}

function ForecastCard({
  tipo,
  emoji,
  titulo,
  descripcion,
  onClick,
}: {
  tipo: string;
  emoji: string;
  titulo: string;
  descripcion: string;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      data-testid={`card-forecast-${tipo}`}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "white",
        borderRadius: 18,
        padding: 20,
        textAlign: "center",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        border: hovered ? "2px solid #1565c0" : "2px solid #f0f0f0",
        boxShadow: hovered
          ? "0 10px 30px rgba(0,0,0,0.12)"
          : "0 5px 15px rgba(0,0,0,0.08)",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
      }}
    >
      <span style={{ fontSize: 45, marginBottom: 10, display: "block" }}>
        {emoji}
      </span>
      <h3
        style={{
          fontSize: 18,
          color: "#1565c0",
          marginBottom: 8,
          fontWeight: 600,
        }}
      >
        {titulo}
      </h3>
      <p
        style={{
          fontSize: 13,
          color: "#718096",
          marginBottom: 12,
          lineHeight: 1.5,
        }}
      >
        {descripcion}
      </p>
      <div
        style={{
          background: hovered
            ? "linear-gradient(135deg, #0d47a1, #1565c0)"
            : "linear-gradient(135deg, #1565c0, #1976d2)",
          color: "white",
          padding: "10px 20px",
          borderRadius: 20,
          fontSize: 14,
          fontWeight: 600,
          display: "inline-block",
          transition: "all 0.3s",
          transform: hovered ? "scale(1.05)" : "scale(1)",
        }}
      >
        Consultar
      </div>
    </div>
  );
}
