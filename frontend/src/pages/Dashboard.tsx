import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";

type SensitiveResponse = {
  protocolo: string;
  setor: string;
  slot: string;
  status: string;
  timestamp: string;
};

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [singleResult, setSingleResult] = useState<SensitiveResponse | null>(null);
  const [multiResult, setMultiResult] = useState<SensitiveResponse[]>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogout() {
    await signOut();
    navigate("/login");
  }

  async function fetchSensitiveData() {
    setIsFetching(true);
    setMessage("");

    try {
      const response = await api.get("/dados-sensiveis");
      setSingleResult(response.data);
      setMessage("Requisição protegida concluída com sucesso.");
    } catch {
      setMessage("Erro ao buscar dados sensíveis.");
    } finally {
      setIsFetching(false);
    }
  }

  async function fetchThreeAtOnce() {
    setIsFetching(true);
    setMessage("");

    try {
      const responses = await Promise.all([
        api.get("/dados-sensiveis?slot=1"),
        api.get("/dados-sensiveis?slot=2"),
        api.get("/dados-sensiveis?slot=3"),
      ]);

      setMultiResult(responses.map((item) => item.data));
      setMessage("As 3 requisições foram concluídas.");
    } catch {
      setMessage("Erro ao executar as 3 requisições.");
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-card">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Painel Administrativo</h1>
            <p className="dashboard-subtitle">
              Área protegida para visualização de dados sensíveis.
            </p>
          </div>

          <button className="btn btn-danger" onClick={handleLogout}>
            Sair
          </button>
        </div>

        <div className="user-grid">
          <div className="info-box">
            <span className="info-label">Nome</span>
            <span className="info-value">{user?.name ?? "Não informado"}</span>
          </div>

          <div className="info-box">
            <span className="info-label">E-mail</span>
            <span className="info-value">{user?.email ?? "Não informado"}</span>
          </div>

          <div className="info-box">
            <span className="info-label">Perfil</span>
            <span className="info-value">Gerente de Software</span>
          </div>
        </div>

        <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            className="btn btn-primary"
            style={{ maxWidth: 280 }}
            onClick={fetchSensitiveData}
            disabled={isFetching}
          >
            Buscar dado sensível
          </button>

          <button
            className="btn btn-primary"
            style={{ maxWidth: 280 }}
            onClick={fetchThreeAtOnce}
            disabled={isFetching}
          >
            Fazer 3 requisições
          </button>
        </div>

        <div style={{ marginTop: 16 }}>
          <p style={{ color: "#cbd5e1" }}>
            Teste: espere 35 segundos após o login e clique em um dos botões.
          </p>

          {message && (
            <div className="info-box" style={{ marginTop: 16 }}>
              <span className="info-label">Status</span>
              <span className="info-value">{message}</span>
            </div>
          )}

          {singleResult && (
            <div className="info-box" style={{ marginTop: 16 }}>
              <span className="info-label">Último dado protegido</span>
              <div className="info-value">Protocolo: {singleResult.protocolo}</div>
              <div className="info-value">Setor: {singleResult.setor}</div>
              <div className="info-value">Status: {singleResult.status}</div>
              <div className="info-value">Horário: {singleResult.timestamp}</div>
            </div>
          )}

          {multiResult.length > 0 && (
            <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
              {multiResult.map((item, index) => (
                <div key={index} className="info-box">
                  <span className="info-label">Requisição {item.slot}</span>
                  <div className="info-value">Protocolo: {item.protocolo}</div>
                  <div className="info-value">Status: {item.status}</div>
                  <div className="info-value">Horário: {item.timestamp}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}