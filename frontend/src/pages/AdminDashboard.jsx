// Dashboard administrateur — CRUD ouvrages, commandes, utilisateurs
import { useCallback, useEffect, useState } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Nav from "react-bootstrap/Nav";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Badge from "react-bootstrap/Badge";
import Alert from "react-bootstrap/Alert";
import Swal from "sweetalert2";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import api, { imageUrl, showApiError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  titre: "",
  auteur: "",
  isbn: "",
  description: "",
  prix: "",
  stock: 0,
  image_url: "",
  categorie_id: "",
};

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState("ouvrages");
  const [ouvrages, setOuvrages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [commandes, setCommandes] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const loadOuvrages = useCallback(async () => {
    const { data } = await api.get("/ouvrages", { params: { limit: 100 } });
    setOuvrages(data.data || []);
  }, []);

  const loadCommandes = useCallback(async () => {
    if (!isAdmin) return;
    const { data } = await api.get("/commandes");
    setCommandes(data.data || []);
  }, [isAdmin]);

  const loadUsers = useCallback(async () => {
    if (user?.role !== "administrateur") return;
    const { data } = await api.get("/users");
    setUsers(data.data || []);
  }, [user]);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [cats] = await Promise.all([
        api.get("/categories"),
        loadOuvrages(),
        loadCommandes(),
        loadUsers(),
      ]);
      setCategories(cats.data.data || []);
    } catch (err) {
      setError(err.userMessage || "Erreur de chargement");
      showApiError(err);
    }
  }, [loadOuvrages, loadCommandes, loadUsers]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (o) => {
    setEditing(o);
    setForm({
      titre: o.titre,
      auteur: o.auteur,
      isbn: o.isbn,
      description: o.description || "",
      prix: o.prix,
      stock: o.stock,
      image_url: o.image_url || "",
      categorie_id: o.categorie_id || "",
    });
    setShowModal(true);
  };

  const saveOuvrage = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      prix: Number(form.prix),
      stock: Number(form.stock),
      categorie_id: form.categorie_id ? Number(form.categorie_id) : null,
      image_url: form.image_url || null,
    };
    try {
      if (editing) {
        await api.put(`/ouvrages/${editing.id}`, payload);
      } else {
        await api.post("/ouvrages", payload);
      }
      setShowModal(false);
      await loadOuvrages();
      Swal.fire({
        icon: "success",
        title: editing ? "Ouvrage modifié" : "Ouvrage ajouté",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (err) {
      showApiError(err, "Enregistrement impossible");
    }
  };

  const deleteOuvrage = async (o) => {
    const conf = await Swal.fire({
      title: "Supprimer cet ouvrage ?",
      text: o.titre,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b54a2e",
      cancelButtonText: "Annuler",
      confirmButtonText: "Supprimer",
    });
    if (!conf.isConfirmed) return;
    try {
      await api.delete(`/ouvrages/${o.id}`);
      await loadOuvrages();
    } catch (err) {
      showApiError(err, "Suppression impossible");
    }
  };

  const changerStatut = async (commande, statut) => {
    try {
      await api.put(`/commandes/${commande.id}`, { statut });
      await loadCommandes();
      Swal.fire({
        icon: "success",
        title: "Statut mis à jour",
        timer: 1000,
        showConfirmButton: false,
      });
    } catch (err) {
      showApiError(err, "Changement de statut impossible");
    }
  };

  const desactiverUser = async (u) => {
    const conf = await Swal.fire({
      title: "Désactiver ce compte ?",
      text: u.email,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#b54a2e",
      confirmButtonText: "Désactiver",
    });
    if (!conf.isConfirmed) return;
    try {
      await api.delete(`/users/${u.id}`);
      await loadUsers();
    } catch (err) {
      showApiError(err);
    }
  };

  return (
    <>
      <NavBar />
      <main className="py-4 admin-shell">
        <Container fluid="lg">
          <h1 className="h2 mb-1">Dashboard administrateur</h1>
          <p className="text-muted mb-4">
            Connecté en tant que <strong>{user?.nom}</strong> ({user?.role})
          </p>
          {error && <Alert variant="danger">{error}</Alert>}

          <Row>
            <Col md={3} className="mb-3">
              <Nav className="flex-column admin-side gap-1">
                <Nav.Link active={tab === "ouvrages"} onClick={() => setTab("ouvrages")}>
                  <i className="fa-solid fa-book" aria-hidden="true"></i> Ouvrages
                </Nav.Link>
                {isAdmin && (
                  <Nav.Link active={tab === "commandes"} onClick={() => setTab("commandes")}>
                    <i className="fa-solid fa-receipt" aria-hidden="true"></i> Commandes
                  </Nav.Link>
                )}
                {user?.role === "administrateur" && (
                  <Nav.Link active={tab === "users"} onClick={() => setTab("users")}>
                    <i className="fa-solid fa-users" aria-hidden="true"></i> Utilisateurs
                  </Nav.Link>
                )}
              </Nav>
            </Col>

            <Col md={9}>
              {tab === "ouvrages" && (
                <section>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h2 className="h4 mb-0">Gestion des ouvrages</h2>
                    <Button className="btn-olive" onClick={openCreate}>
                      <i className="fa-solid fa-plus" aria-hidden="true"></i> Ajouter
                    </Button>
                  </div>
                  <Table responsive hover className="bg-white align-middle">
                    <thead>
                      <tr>
                        <th></th>
                        <th>Titre</th>
                        <th>Prix</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ouvrages.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <img
                              src={imageUrl(o.image_url)}
                              alt=""
                              width="40"
                              height="52"
                              style={{ objectFit: "cover" }}
                            />
                          </td>
                          <td>
                            {o.titre}
                            <div className="small text-muted">{o.auteur}</div>
                          </td>
                          <td>{Number(o.prix).toFixed(2)} $</td>
                          <td>
                            {o.stock === 0 ? (
                              <Badge className="badge-epuise">Épuisé</Badge>
                            ) : (
                              o.stock
                            )}
                          </td>
                          <td className="d-flex gap-1">
                            <Button size="sm" variant="outline-secondary" onClick={() => openEdit(o)}>
                              Modifier
                            </Button>
                            <Button size="sm" variant="outline-danger" onClick={() => deleteOuvrage(o)}>
                              Supprimer
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </section>
              )}

              {tab === "commandes" && isAdmin && (
                <section>
                  <h2 className="h4 mb-3">Suivi des commandes</h2>
                  <Table responsive hover className="bg-white align-middle">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Client</th>
                        <th>Total</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commandes.map((c) => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td>
                            {c.client_nom || "—"}
                            <div className="small text-muted">{c.client_email}</div>
                          </td>
                          <td>{Number(c.total).toFixed(2)} $</td>
                          <td>
                            <Badge bg="dark">{c.statut}</Badge>
                          </td>
                          <td>
                            <Form.Select
                              size="sm"
                              value={c.statut}
                              onChange={(e) => changerStatut(c, e.target.value)}
                              aria-label={`Statut commande ${c.id}`}
                            >
                              <option value="en_cours">en_cours</option>
                              <option value="payee">payee</option>
                              <option value="expediee">expediee</option>
                              <option value="annulee">annulee</option>
                            </Form.Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </section>
              )}

              {tab === "users" && user?.role === "administrateur" && (
                <section>
                  <h2 className="h4 mb-3">Utilisateurs</h2>
                  <Table responsive hover className="bg-white align-middle">
                    <thead>
                      <tr>
                        <th>Nom</th>
                        <th>Email</th>
                        <th>Rôle</th>
                        <th>Actif</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.nom}</td>
                          <td>{u.email}</td>
                          <td>{u.role}</td>
                          <td>{u.actif ? "Oui" : "Non"}</td>
                          <td>
                            {u.actif && u.role !== "administrateur" && (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => desactiverUser(u)}
                              >
                                Désactiver
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </section>
              )}
            </Col>
          </Row>
        </Container>
      </main>

      {/* Modal CRUD ouvrage */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Form onSubmit={saveOuvrage}>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Modifier l'ouvrage" : "Nouvel ouvrage"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-2">
              <Col md={6}>
                <Form.Label>Titre</Form.Label>
                <Form.Control
                  required
                  value={form.titre}
                  onChange={(e) => setForm({ ...form, titre: e.target.value })}
                />
              </Col>
              <Col md={6}>
                <Form.Label>Auteur</Form.Label>
                <Form.Control
                  required
                  value={form.auteur}
                  onChange={(e) => setForm({ ...form, auteur: e.target.value })}
                />
              </Col>
              <Col md={6}>
                <Form.Label>ISBN</Form.Label>
                <Form.Control
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                />
              </Col>
              <Col md={3}>
                <Form.Label>Prix</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.prix}
                  onChange={(e) => setForm({ ...form, prix: e.target.value })}
                />
              </Col>
              <Col md={3}>
                <Form.Label>Stock</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </Col>
              <Col md={6}>
                <Form.Label>Catégorie</Form.Label>
                <Form.Select
                  value={form.categorie_id}
                  onChange={(e) => setForm({ ...form, categorie_id: e.target.value })}
                >
                  <option value="">—</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nom}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label>Image URL</Form.Label>
                <Form.Control
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="/image/monlivre.jpg"
                />
              </Col>
              <Col xs={12}>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Annuler
            </Button>
            <Button type="submit" className="btn-olive">
              Enregistrer
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      <Footer />
    </>
  );
}
