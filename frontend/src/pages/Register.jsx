// Page d'inscription (rôle forcé à client côté API)
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Alert from "react-bootstrap/Alert";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { showApiError } from "../api/axios";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await register(nom, email, password);
      navigate("/");
    } catch (err) {
      setError(err.userMessage || "Inscription impossible");
      showApiError(err, "Inscription échouée");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4">
        <div className="auth-panel">
          <h1 className="h3 mb-3">Créer un compte</h1>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="nom">
              <Form.Label>Nom</Form.Label>
              <Form.Control
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                minLength={2}
              />
            </Form.Group>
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
              <Form.Label>Mot de passe (min. 8 caractères)</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </Form.Group>
            <Button type="submit" className="btn-terracotta w-100" disabled={loading}>
              {loading ? "Création…" : "S'inscrire"}
            </Button>
          </Form>
          <p className="mt-3 mb-0">
            Déjà inscrit ? <Link to="/connexion">Se connecter</Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
