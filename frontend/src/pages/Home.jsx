// Page d'accueil : carrousel, filtres dynamiques et catalogue d'ouvrages
import { useEffect, useMemo, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Carousel from "react-bootstrap/Carousel";
import Spinner from "react-bootstrap/Spinner";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import { Link } from "react-router-dom";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import BookCard from "../components/BookCard";
import api, { showApiError } from "../api/axios";

export default function Home() {
  const [ouvrages, setOuvrages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [categorieId, setCategorieId] = useState("");
  const [tri, setTri] = useState("recent");

  // Charger les catégories une seule fois
  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]));
  }, []);

  // Charger les ouvrages selon les filtres
  useEffect(() => {
    const fetchOuvrages = async () => {
      setLoading(true);
      setError("");
      try {
        const params = { tri, limit: 24 };
        if (q.trim()) params.q = q.trim();
        if (categorieId) params.categorie_id = categorieId;
        const { data } = await api.get("/ouvrages", { params });
        setOuvrages(data.data || []);
      } catch (err) {
        setError(err.userMessage || "Impossible de charger le catalogue.");
        showApiError(err, "Catalogue indisponible");
      } finally {
        setLoading(false);
      }
    };
    fetchOuvrages();
  }, [q, categorieId, tri]);

  const slides = useMemo(
    () => ouvrages.filter((o) => o.stock > 0).slice(0, 3),
    [ouvrages]
  );

  return (
    <>
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <NavBar />

      {/* Hero full-bleed avec identité de marque */}
      <header className="lg-hero">
        <Container>
          <div className="lg-hero-inner">
            <p className="mb-2 text-uppercase small fw-semibold" style={{ letterSpacing: "0.12em" }}>
              LivresGourmands.net
            </p>
            <h1>La cuisine, page après page</h1>
            <p>
              Découvrez des ouvrages culinaires sélectionnés : techniques, voyages gustatifs et
              inspiration pour votre table.
            </p>
            <Button as={Link} to="#catalogue" className="btn-terracotta mt-2">
              Explorer le catalogue
            </Button>
          </div>
        </Container>
      </header>

      <main id="contenu">
        <Container className="py-4">
          {/* Carrousel des coups de cœur */}
          {slides.length > 0 && (
            <section aria-label="Coups de cœur" className="mb-4 fade-in">
              <h2 className="section-title h3">Coups de cœur</h2>
              <Carousel fade indicators={false}>
                {slides.map((s) => (
                  <Carousel.Item key={s.id}>
                    <div
                      className="rounded p-4 p-md-5"
                      style={{
                        background:
                          "linear-gradient(120deg, #4f5d32, #b54a2e)",
                        color: "#fff",
                        minHeight: 180,
                      }}
                    >
                      <h3 className="h4 text-white">{s.titre}</h3>
                      <p className="mb-3">{s.auteur} — {Number(s.prix).toFixed(2)} $</p>
                      <Button as={Link} to={`/ouvrages/${s.id}`} variant="light">
                        Voir l&apos;ouvrage
                      </Button>
                    </div>
                  </Carousel.Item>
                ))}
              </Carousel>
            </section>
          )}

          {/* Filtres dynamiques */}
          <section id="catalogue" aria-labelledby="catalogue-title">
            <h2 id="catalogue-title" className="section-title h3">
              Catalogue
            </h2>
            <Form className="filters-bar" onSubmit={(e) => e.preventDefault()}>
              <Row className="g-2 align-items-end">
                <Col md={5}>
                  <Form.Label htmlFor="search">Recherche</Form.Label>
                  <Form.Control
                    id="search"
                    type="search"
                    placeholder="Titre, auteur, ISBN…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                </Col>
                <Col md={3}>
                  <Form.Label htmlFor="categorie">Catégorie</Form.Label>
                  <Form.Select
                    id="categorie"
                    value={categorieId}
                    onChange={(e) => setCategorieId(e.target.value)}
                  >
                    <option value="">Toutes</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nom}
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={4}>
                  <Form.Label htmlFor="tri">Trier par</Form.Label>
                  <Form.Select id="tri" value={tri} onChange={(e) => setTri(e.target.value)}>
                    <option value="recent">Plus récents</option>
                    <option value="prix_asc">Prix croissant</option>
                    <option value="prix_desc">Prix décroissant</option>
                    <option value="avis">Meilleures notes</option>
                    <option value="titre">Titre A-Z</option>
                    <option value="popularite">Popularité</option>
                  </Form.Select>
                </Col>
              </Row>
            </Form>

            {loading && (
              <div className="text-center py-5" role="status">
                <Spinner animation="border" variant="success" />
                <span className="visually-hidden">Chargement…</span>
              </div>
            )}

            {error && (
              <Alert variant="danger" className="alert-accessible">
                {error}
              </Alert>
            )}

            {!loading && !error && ouvrages.length === 0 && (
              <Alert variant="warning">Aucun ouvrage ne correspond à votre recherche.</Alert>
            )}

            <Row className="g-3">
              {ouvrages.map((o) => (
                <Col key={o.id} xs={12} sm={6} md={4} lg={3}>
                  <BookCard ouvrage={o} />
                </Col>
              ))}
            </Row>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
