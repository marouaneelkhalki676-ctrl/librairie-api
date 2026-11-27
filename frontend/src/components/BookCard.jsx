// Carte d'ouvrage pour la page d'accueil
import { Link } from "react-router-dom";
import Badge from "react-bootstrap/Badge";
import Button from "react-bootstrap/Button";
import { imageUrl } from "../api/axios";
import { useCart } from "../context/CartContext";
import Swal from "sweetalert2";

export default function BookCard({ ouvrage }) {
  const { addToCart } = useCart();
  const epuise = ouvrage.stock === 0 || ouvrage.epuise;

  const handleAdd = () => {
    const ok = addToCart(ouvrage, 1);
    if (!ok) {
      Swal.fire({
        icon: "warning",
        title: "Produit épuisé",
        text: "Cet ouvrage n'est plus disponible en stock.",
        confirmButtonColor: "#4f5d32",
      });
      return;
    }
    Swal.fire({
      icon: "success",
      title: "Ajouté au panier",
      text: ouvrage.titre,
      timer: 1400,
      showConfirmButton: false,
    });
  };

  return (
    <article className={`book-card ${epuise ? "epuise" : ""}`}>
      <Link to={`/ouvrages/${ouvrage.id}`} aria-label={`Voir ${ouvrage.titre}`}>
        <img src={imageUrl(ouvrage.image_url)} alt={`Couverture de ${ouvrage.titre}`} />
      </Link>
      <div className="p-3 d-flex flex-column gap-2">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 className="h6 mb-0">
            <Link to={`/ouvrages/${ouvrage.id}`}>{ouvrage.titre}</Link>
          </h3>
          {epuise ? (
            <Badge className="badge-epuise">Épuisé</Badge>
          ) : (
            <Badge className="badge-stock">En stock</Badge>
          )}
        </div>
        <p className="mb-0 text-muted small">{ouvrage.auteur}</p>
        <p className="mb-0 small">{ouvrage.categorie}</p>
        <div className="d-flex justify-content-between align-items-center mt-auto">
          <span className="price">{Number(ouvrage.prix).toFixed(2)} $</span>
          {ouvrage.note_moyenne && (
            <span className="small" aria-label={`Note ${ouvrage.note_moyenne} sur 5`}>
              <i className="fa-solid fa-star" style={{ color: "#b54a2e" }} aria-hidden="true"></i>
              &nbsp;{ouvrage.note_moyenne}
            </span>
          )}
        </div>
        <Button
          className="btn-olive"
          size="sm"
          disabled={epuise}
          onClick={handleAdd}
          aria-disabled={epuise}
        >
          {epuise ? "Indisponible" : "Ajouter au panier"}
        </Button>
      </div>
    </article>
  );
}
