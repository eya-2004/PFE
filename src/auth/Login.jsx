import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
//pass fCjed!h!57
export default function Login() {
  const [mail, setMail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("mail", mail);
      formData.append("password", password);

      const response = await axios.post("/api/auth/login", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { role, mustChangePassword, mail: userMail } = response.data;
      console.log("response.data:", response.data);
      console.log("userMail:", userMail);
      // Always save mail in case change-password page needs it
      sessionStorage.setItem("pendingMail", userMail);

      // ✅ Redirect to change password before anything else
      if (mustChangePassword) {
        navigate("/change-password");
        return;
      }

      if (role === "ROLE_ADMIN") {
        navigate("/admin/dashboard");
      } else if (role === "ROLE_AGENT_MIGRATION") {
        navigate("/agent/dashboard");
      } else {
        setError("Rôle non reconnu: " + role);
      }

    } catch (err) {
      if (err.code === "ERR_NETWORK") {
        setError("Impossible de contacter le serveur.");
      } else if (err.response) {
        const data = err.response.data;
        setError(
          typeof data === "string"
            ? data
            : data?.message || data?.error || "Email ou mot de passe incorrect."
        );
      } else {
        setError("Erreur de connexion au serveur");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-title">Connexion</h2>
        <p className="auth-subtitle">Système de validation des données</p>

        {error && <div className="auth-alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label">Email</label>
            <input
              type="email"
              value={mail}
              onChange={(e) => setMail(e.target.value)}
              placeholder="Entrez votre email"
              className="auth-input"
              required
            />
          </div>
          <div className="auth-field">
            <label className="auth-label">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Entrez votre mot de passe"
              className="auth-input"
              required
            />
          </div>
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="auth-footer">
          Pas de compte ?{" "}
          <a href="/register" className="auth-link">Créer un compte admin</a>
        </p>
      </div>
    </div>
  );
}