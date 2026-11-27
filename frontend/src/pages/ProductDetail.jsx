// Page produit : détails dynamiques, avis, ajout au panier
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Spinner from "react-bootstrap/Spinner";
import Alert from "react-bootstrap/Alert";
import ListGroup from "react-bootstrap/ListGroup";
import Swal from "sweetalert2";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import api, { imageUrl, showApiError } from "../api/axios";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [ouvrage, setOuvrage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantite, setQuantite] = useState(1);
  const [note, setNote] = useState(5);
  const [commentaireAvis, setCommentaireAvis] = useState("");
  const [commentaire, setCommentaire] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/ouvrages/${id}`);
        setOuvrage(data.data);
        setQuantite(1);
      } catch (err) {
        showApiError(err, "Ouvrage introuvable");
        setOuvrage(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAdd = () => {
    if (!ouvrage || ouvrage.stock <= 0) {
      Swal.fire({
        icon: "warning",
        title: "Produit épuisé",
        text: "Impossible d'ajouter cet ouvrage au panier.",
        confirmButtonColor: "#4f5d32",
      });
      return;
    }
    addToCart(ouvrage, quantite);
    Swal.fire({
      icon: "success",
      title: "Ajouté au panier",
      text: `${quantite} × ${ouvrage.titre}`,
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const soumettreAvis = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      Swal.fire({ icon: "info", title: "Connexion requise", text: "Connectez-vous pour laisser un avis." });
      return;
    }
    try {
      await api.post(`/ouvrages/${id}/avis`, { note, commentaire: commentaireAvis });
      Swal.fire({ icon: "success", title: "Avis enregistré", confirmButtonColor: "#4f5d32" });
      const { data } = await api.get(`/ouvrages/${id}`);
      setOuvrage(data.data);
      setCommentaireAvis("");
    } catch (err) {
      showApiError(err, "Avis non enregistré");
    }
  };

  const soumettreCommentaire = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      Swal.fire({ icon: "info", title: "Connexion requise", text: "Connectez-vous pour commenter." });
      return;
    }
    try {
      await api.post(`/ouvrages/${id}/commentaires`, { contenu: commentaire });
      Swal.fire({
        icon: "success",
        title: "Commentaire envoyé",
        text: "Il sera visible après validation par un éditeur.",
        confirmButtonColor: "#4f5d32",
      });
      setCommentaire("");
    } catch (err) {
      showApiError(err, "Commentaire non envoyé");
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4">
        <Container>
          {loading && (
            <div className="text-center py-5" role="status">
              <Spinner animation="border" />
            </div>
          )}

          {!loading && !ouvrage && (
            <Alert variant="danger">
              Ouvrage introuvable. <Link to="/">Retour à l&apos;accueil</Link>
            </Alert>
          )}

          {ouvrage && (
            <Row className="g-4 fade-in">
              <Col md={5}>
                <img
                  className="product-cover"
                  src={imageUrl(ouvrage.image_url)}
                  alt={`Couverture de ${ouvrage.titre}`}
                />
              </Col>
              <Col md={7}>
                <p className="text-muted mb-1">{ouvrage.categorie}</p>
                <h1 className="h2">{ouvrage.titre}</h1>
                <p className="lead">{ouvrage.auteur}</p>
                <p className="price mb-2">{Number(ouvrage.prix).toFixed(2)} $</p>
                {ouvrage.stock > 0 ? (
                  <Badge className="badge-stock mb-3">En stock : {ouvrage.stock}</Badge>
                ) : (
                  <Badge className="badge-epuise mb-3">Épuisé</Badge>
                )}
                <p>{ouvrage.description}</p>
                <p className="small text-muted">ISBN : {ouvrage.isbn}</p>

                <div className="d-flex flex-wrap gap-2 align-items-end mt-3">
                  <Form.Group controlId="qty">
                    <Form.Label>Quantité</Form.Label>
                    <Form.Control
                      type="number"
                      min={1}
                      max={Math.max(ouvrage.stock, 1)}
                      value={quantite}
                      disabled={ouvrage.stock <= 0}
                      onChange={(e) => setQuantite(Number(e.target.value) || 1)}
                      style={{ width: 100 }}
                    />
                  </Form.Group>
                  <Button
                    className="btn-terracotta"
                    disabled={ouvrage.stock <= 0}
                    onClick={handleAdd}
                  >
                    <i className="fa-solid fa-cart-plus" aria-hidden="true"></i>
                    &nbsp;Ajouter au panier
                  </Button>
                </div>
              </Col>

              <Col xs={12}>
                <h2 className="h4 mt-3">Avis des lecteurs</h2>
                {ouvrage.avis?.length ? (
                  <ListGroup className="mb-3">
                    {ouvrage.avis.map((a) => (
                      <ListGroup.Item key={a.id}>
                        <strong>{a.client}</strong> — {a.note}/5
                        <div>{a.commentaire}</div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <p className="text-muted">Aucun avis pour le moment.</p>
                )}

                <Form onSubmit={soumettreAvis} className="mb-4 filters-bar">
                  <h3 className="h6">Laisser un avis</h3>
                  <Row className="g-2">
                    <Col md={2}>
                      <Form.Label>Note</Form.Label>
                      <Form.Select value={note} onChange={(e) => setNote(Number(e.target.value))}>
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </Form.Select>
                    </Col>
                    <Col md={8}>
                      <Form.Label>Commentaire</Form.Label>
                      <Form.Control
                        value={commentaireAvis}
                        onChange={(e) => setCommentaireAvis(e.target.value)}
                        placeholder="Votre expérience de lecture…"
                      />
                    </Col>
                    <Col md={2} className="d-flex align-items-end">
                      <Button type="submit" className="btn-olive w-100">
                        Envoyer
                      </Button>
                    </Col>
                  </Row>
                </Form>

                <h2 className="h4">Commentaires</h2>
                {ouvrage.commentaires?.length ? (
                  <ListGroup className="mb-3">
                    {ouvrage.commentaires.map((c) => (
                      <ListGroup.Item key={c.id}>
                        <strong>{c.client}</strong>
                        <div>{c.contenu}</div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                ) : (
                  <p className="text-muted">Pas encore de commentaires validés.</p>
                )}

                <Form onSubmit={soumettreCommentaire} className="filters-bar">
                  <Form.Label htmlFor="com">Nouveau commentaire</Form.Label>
                  <Form.Control
                    id="com"
                    as="textarea"
                    rows={2}
                    value={commentaire}
                    onChange={(e) => setCommentaire(e.target.value)}
                    required
                    minLength={3}
                  />
                  <Button type="submit" className="btn-outline-olive mt-2">
                    Publier (modération)
                  </Button>
                </Form>
              </Col>
            </Row>
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
