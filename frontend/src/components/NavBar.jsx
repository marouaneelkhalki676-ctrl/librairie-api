// Barre de navigation responsive du site LivresGourmands
import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import Button from "react-bootstrap/Button";
import { CartContext } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { totalItems } = useContext(CartContext);
  const { user, isAuthenticated, isStaff, logout } = useAuth();

  return (
    <Navbar expand="lg" sticky="top" className="lg-navbar">
      <Container>
        <Navbar.Brand as={Link} to="/" className="lg-brand">
          <i className="fa-solid fa-book-open" aria-hidden="true"></i>
          &nbsp;Livres<span>Gourmands</span>
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="lg-nav" aria-label="Ouvrir le menu" />
        <Navbar.Collapse id="lg-nav">
          <Nav className="me-auto">
            <Nav.Link as={NavLink} to="/" end>
              Accueil
            </Nav.Link>
            <Nav.Link as={NavLink} to="/listes">
              Listes de cadeaux
            </Nav.Link>
            {isStaff && (
              <Nav.Link as={NavLink} to="/admin">
                Dashboard
              </Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-lg-center gap-lg-2">
            <Nav.Link as={NavLink} to="/panier">
              <i className="fa-solid fa-basket-shopping" aria-hidden="true"></i>
              &nbsp;Panier ({totalItems})
            </Nav.Link>
            {isAuthenticated ? (
              <>
                <Navbar.Text className="me-2">
                  Bonjour, <strong>{user.nom}</strong>
                </Navbar.Text>
                <Button
                  size="sm"
                  variant="outline-secondary"
                  onClick={logout}
                  aria-label="Se déconnecter"
                >
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/connexion">
                  Connexion
                </Nav.Link>
                <Button as={Link} to="/inscription" size="sm" className="btn-olive">
                  Inscription
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
