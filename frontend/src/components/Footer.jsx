// Pied de page du site
import Container from "react-bootstrap/Container";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="lg-footer">
      <Container>
        <div className="row g-3">
          <div className="col-md-6">
            <h2 className="h5 brand-font text-white">LivresGourmands.net</h2>
            <p className="mb-0">
              La librairie culinaire en ligne — recettes, techniques et voyages gustatifs.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <p className="mb-1">
              <Link to="/listes">Listes de cadeaux</Link> · <Link to="/panier">Panier</Link>
            </p>
            <p className="mb-0 small">
              Projet 420-WA6-AG — Marouane Elkhalki &amp; Hatim Byad
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
