// Listes de cadeaux — parcours Client (création) et Ami (consultation par code)
import { useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Form from "react-bootstrap/Form";
import Button from "react-bootstrap/Button";
import Table from "react-bootstrap/Table";
import Alert from "react-bootstrap/Alert";
import Badge from "react-bootstrap/Badge";
import Swal from "sweetalert2";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import api, { imageUrl, showApiError } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function GiftList() {
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();
  const [code, setCode] = useState("a1b2c3d4e5f6");
  const [liste, setListe] = useState(null);
  const [ouvrages, setOuvrages] = useState([]);
  const [nomListe, setNomListe] = useState("Ma liste gourmande");
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");

  // Charger le catalogue pour la création de liste (client)
  useEffect(() => {
    if (!isAuthenticated) return;
    api
      .get("/ouvrages", { params: { limit: 50, masquer_epuises: true } })
      .then((res) => setOuvrages(res.data.data || []))
      .catch(() => setOuvrages([]));
  }, [isAuthenticated]);

  // Consulter une liste par code (ami, sans compte)
  const consulter = async (e) => {
    e?.preventDefault();
    setMessage("");
    try {
      const { data } = await api.get(`/listes/${code.trim()}`);
      setListe(data.data);
    } catch (err) {
      setListe(null);
      showApiError(err, "Liste introuvable");
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Créer une liste de cadeaux (client connecté)
  const creerListe = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      Swal.fire({
        icon: "info",
        title: "Connexion requise",
        text: "Seuls les clients connectés peuvent créer une liste.",
      });
      return;
    }
    if (selected.length === 0) {
      setMessage("Sélectionnez au moins un ouvrage.");
      return;
    }
    try {
      const { data } = await api.post("/listes", {
        nom: nomListe,
        items: selected.map((ouvrage_id) => ({
          ouvrage_id,
          quantite_souhaitee: 1,
        })),
      });
      const created = data.data;
      await Swal.fire({
        icon: "success",
        title: "Liste créée",
        html: `Code de partage : <strong>${created.code_partage}</strong>`,
        confirmButtonColor: "#4f5d32",
      });
      setCode(created.code_partage);
      setListe(created);
    } catch (err) {
      showApiError(err, "Création impossible");
    }
  };

  // Ami : ajouter un ouvrage de la liste au panier local
  const ajouterAuPanier = (item) => {
    const ok = addToCart(
      {
        id: item.ouvrage_id,
        titre: item.titre,
        auteur: item.auteur,
        prix: item.prix,
        stock: item.stock,
        image_url: item.image_url,
      },
      1
    );
    if (ok) {
      Swal.fire({
        icon: "success",
        title: "Ajouté au panier",
        timer: 1200,
        showConfirmButton: false,
      });
    } else {
      Swal.fire({
        icon: "warning",
        title: "Indisponible",
        text: "Cet ouvrage est épuisé.",
      });
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4">
        <Container>
          <h1 className="h2 mb-2">Listes de cadeaux</h1>
          <p className="text-muted mb-4">
            Parcours <strong>Client</strong> (création) et <strong>Ami</strong> (accès par code).
          </p>

          <Row className="g-4">
            {/* Parcours Ami */}
            <Col lg={6}>
              <section className="filters-bar h-100">
                <h2 className="h5">Accéder à une liste (ami)</h2>
                <Form onSubmit={consulter} className="d-flex gap-2 mb-3">
                  <Form.Control
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Code de partage"
                    aria-label="Code de partage"
                    required
                  />
                  <Button type="submit" className="btn-olive">
                    Voir
                  </Button>
                </Form>

                {liste && (
                  <div className="fade-in">
                    <h3 className="h6">
                      {liste.nom}{" "}
                      <Badge bg="secondary">{liste.code_partage || code}</Badge>
                    </h3>
                    {liste.proprietaire && (
                      <p className="small text-muted">
                        Liste de {liste.proprietaire}
                        {user?.nom ? ` — vous êtes ${user.nom}` : ""}
                      </p>
                    )}
                    <Table responsive size="sm" className="bg-white">
                      <thead>
                        <tr>
                          <th>Ouvrage</th>
                          <th>Souhaité</th>
                          <th>Acheté</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {(liste.items || []).map((it) => (
                          <tr key={it.ouvrage_id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <img
                                  src={imageUrl(it.image_url)}
                                  alt=""
                                  width="40"
                                  height="52"
                                  style={{ objectFit: "cover" }}
                                />
                                <div>
                                  <div>{it.titre}</div>
                                  <div className="small text-muted">
                                    {Number(it.prix).toFixed(2)} $
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>{it.quantite_souhaitee}</td>
                            <td>{it.quantite_achetee}</td>
                            <td>
                              <Button
                                size="sm"
                                className="btn-terracotta"
                                disabled={it.stock <= 0}
                                onClick={() => ajouterAuPanier(it)}
                              >
                                Panier
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </section>
            </Col>

            {/* Parcours Client */}
            <Col lg={6}>
              <section className="filters-bar h-100">
                <h2 className="h5">Créer une liste (client)</h2>
                {!isAuthenticated ? (
                  <Alert variant="info">
                    Connectez-vous avec un compte client pour créer une liste de cadeaux.
                  </Alert>
                ) : (
                  <Form onSubmit={creerListe}>
                    {message && <Alert variant="warning">{message}</Alert>}
                    <Form.Group className="mb-3" controlId="nomListe">
                      <Form.Label>Nom de la liste</Form.Label>
                      <Form.Control
                        value={nomListe}
                        onChange={(e) => setNomListe(e.target.value)}
                        required
                      />
                    </Form.Group>
                    <Form.Label>Ouvrages à offrir</Form.Label>
                    <div style={{ maxHeight: 260, overflow: "auto" }} className="mb-3">
                      {ouvrages.map((o) => (
                        <Form.Check
                          key={o.id}
                          type="checkbox"
                          id={`ouv-${o.id}`}
                          label={`${o.titre} (${Number(o.prix).toFixed(2)} $)`}
                          checked={selected.includes(o.id)}
                          onChange={() => toggleSelect(o.id)}
                        />
                      ))}
                    </div>
                    <Button type="submit" className="btn-olive">
                      Créer et obtenir un code
                    </Button>
                  </Form>
                )}
              </section>
            </Col>
          </Row>
        </Container>
      </main>
      <Footer />
    </>
  );
}
