// Page panier dynamique (Context API + localStorage) + validation de commande
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Table from "react-bootstrap/Table";
import Alert from "react-bootstrap/Alert";
import Swal from "sweetalert2";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import CartContext from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api, { imageUrl, showApiError } from "../api/axios";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, totalPrice } =
    useContext(CartContext);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adresse, setAdresse] = useState("123 rue des Saveurs, Montréal");
  const [modeLivraison, setModeLivraison] = useState("standard");
  const [loading, setLoading] = useState(false);

  // Confirmation SweetAlert avant suppression
  const confirmerSuppression = (id, titre) => {
    Swal.fire({
      title: "Retirer cet ouvrage ?",
      text: titre,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b54a2e",
      cancelButtonColor: "#5a635c",
      confirmButtonText: "Oui, supprimer",
      cancelButtonText: "Annuler",
    }).then((result) => {
      if (result.isConfirmed) {
        removeFromCart(id);
        Swal.fire({
          title: "Supprimé",
          icon: "success",
          timer: 1200,
          showConfirmButton: false,
        });
      }
    });
  };

  /**
   * Validation de commande :
   * 1) synchronise le panier local vers l'API
   * 2) POST /api/commandes
   * 3) vide le panier local
   */
  const validerCommande = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      Swal.fire({
        icon: "info",
        title: "Connexion requise",
        text: "Connectez-vous pour valider votre commande.",
        confirmButtonColor: "#4f5d32",
      }).then(() => navigate("/connexion", { state: { from: "/panier" } }));
      return;
    }
    if (cart.length === 0) return;

    setLoading(true);
    try {
      // Vider le panier API éventuel
      const panierRes = await api.get("/panier");
      const itemsApi = panierRes.data.data?.items || [];
      for (const it of itemsApi) {
        await api.delete(`/panier/items/${it.id}`);
      }
      // Pousser le panier localStorage vers l'API
      for (const item of cart) {
        await api.post("/panier/items", {
          ouvrage_id: item.id,
          quantite: item.quantity,
        });
      }
      const { data } = await api.post("/commandes", {
        adresse_livraison: adresse,
        mode_livraison: modeLivraison,
        mode_paiement: "simulation",
      });
      clearCart();
      await Swal.fire({
        icon: "success",
        title: "Commande confirmée",
        html: `N° <strong>${data.data.commande_id}</strong><br/>Total : ${Number(
          data.data.total
        ).toFixed(2)} $`,
        confirmButtonColor: "#4f5d32",
      });
      navigate("/");
    } catch (err) {
      showApiError(err, "Commande impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4">
        <Container>
          <h1 className="h2 mb-3">Votre panier</h1>
          <p className="text-muted">
            Les articles sont conservés dans le <strong>localStorage</strong> (essayez F5).
          </p>

          {cart.length === 0 ? (
            <Alert variant="secondary">
              Votre panier est vide. <Link to="/">Continuer vos achats</Link>
            </Alert>
          ) : (
            <Row className="g-4">
              <Col lg={8}>
                <Table responsive hover className="align-middle bg-white">
                  <thead>
                    <tr>
                      <th>Ouvrage</th>
                      <th>Prix</th>
                      <th>Quantité</th>
                      <th>Sous-total</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={imageUrl(item.image_url)}
                              alt=""
                              width="56"
                              height="72"
                              style={{ objectFit: "cover", borderRadius: 4 }}
                            />
                            <div>
                              <Link to={`/ouvrages/${item.id}`}>{item.titre}</Link>
                              <div className="small text-muted">{item.auteur}</div>
                            </div>
                          </div>
                        </td>
                        <td>{Number(item.prix).toFixed(2)} $</td>
                        <td style={{ maxWidth: 100 }}>
                          <Form.Control
                            type="number"
                            min={1}
                            max={item.stock || 99}
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(item.id, parseInt(e.target.value, 10) || 1)
                            }
                            aria-label={`Quantité pour ${item.titre}`}
                          />
                        </td>
                        <td>{(item.prix * item.quantity).toFixed(2)} $</td>
                        <td>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            aria-label={`Supprimer ${item.titre}`}
                            onClick={() => confirmerSuppression(item.id, item.titre)}
                          >
                            <i className="fa-solid fa-trash" aria-hidden="true"></i>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                <Button variant="outline-secondary" onClick={clearCart}>
                  Vider le panier
                </Button>
              </Col>

              <Col lg={4}>
                <div className="filters-bar">
                  <h2 className="h5">Résumé</h2>
                  <p className="price mb-3">Total TTC : {totalPrice.toFixed(2)} $</p>
                  <Form onSubmit={validerCommande}>
                    <Form.Group className="mb-2" controlId="adresse">
                      <Form.Label>Adresse de livraison</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={adresse}
                        onChange={(e) => setAdresse(e.target.value)}
                        required
                        minLength={5}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="livraison">
                      <Form.Label>Mode de livraison</Form.Label>
                      <Form.Select
                        value={modeLivraison}
                        onChange={(e) => setModeLivraison(e.target.value)}
                      >
                        <option value="standard">Standard</option>
                        <option value="express">Express</option>
                        <option value="retrait">Retrait</option>
                      </Form.Select>
                    </Form.Group>
                    <Button type="submit" className="btn-terracotta w-100" disabled={loading}>
                      {loading ? "Validation…" : "Valider la commande"}
                    </Button>
                  </Form>
                </div>
              </Col>
            </Row>
          )}
        </Container>
      </main>
      <Footer />
    </>
  );
}
