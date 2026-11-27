// Page de connexion
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { showApiError } from "../api/axios";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("admin@librairie.test");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await login(email, password);
      const dest =
        location.state?.from ||
        (["administrateur", "gestionnaire", "editeur"].includes(user.role)
          ? "/admin"
          : "/");
      navigate(dest);
    } catch (err) {
      setError(err.userMessage || "Identifiants invalides");
      showApiError(err, "Connexion échouée");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4">
        <div className="auth-panel">
          <h1 className="h3 mb-3">Connexion</h1>
          <p className="text-muted">
            Compte démo admin : <code>admin@librairie.test</code> /{" "}
            <code>Password123!</code>
          </p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>Courriel</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Mot de passe</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </Form.Group>
            <Button type="submit" className="btn-olive w-100" disabled={loading}>
              {loading ? "Connexion…" : "Se connecter"}
            </Button>
          </Form>
          <p className="mt-3 mb-0">
            Pas encore de compte ? <Link to="/inscription">S&apos;inscrire</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
