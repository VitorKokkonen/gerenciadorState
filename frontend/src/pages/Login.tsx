import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { signIn, isLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@prefeitura.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      await signIn(email, password);
      navigate("/dashboard");
    } catch {
      setError("E-mail ou senha inválidos.");
    }
  }

  return (
    <div className="page-center">
      <div className="card">
        <h1 className="card-title">Painel da Prefeitura</h1>
        <p className="card-subtitle">
          Entre com sua conta para acessar os dados administrativos.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input
              className="form-input"
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Senha</label>
            <input
              className="form-input"
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={isLoading}>
            {isLoading ? "Entrando..." : "Entrar"}
          </button>

          {error && <div className="alert-error">{error}</div>}
        </form>
      </div>
    </div>
  );
}