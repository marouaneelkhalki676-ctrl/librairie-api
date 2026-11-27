// Configuration de Axios pour les appels API (LivresGourmands)
import axios from "axios";
import Swal from "sweetalert2";

// URL de base de l'API Express (port 3000)
const api = axios.create({
  baseURL: "http://localhost:3000/api",
  timeout: 15000,
});

// Intercepteur de requête : ajoute le JWT s'il est présent
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponse : messages d'erreur clairs pour l'utilisateur
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      "Une erreur est survenue.";

    // Session expirée / non authentifié
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }

    // On laisse les pages gérer l'affichage ; on attache un message lisible
    error.userMessage = message;
    error.statusCode = status;
    return Promise.reject(error);
  }
);

/** Affiche une alerte d'erreur standardisée (SweetAlert2). */
export function showApiError(error, titre = "Erreur") {
  const msg =
    error?.userMessage ||
    error?.response?.data?.message ||
    "Impossible de contacter le serveur. Vérifiez que l'API est démarrée.";
  return Swal.fire({
    icon: "error",
    title: titre,
    text: msg,
    confirmButtonColor: "#4f5d32",
  });
}

/** Construit l'URL absolue d'une image d'ouvrage. */
export function imageUrl(path) {
  if (!path) return "https://placehold.co/400x500/e8edd9/4f5d32?text=Livre";
  if (path.startsWith("http")) return path;
  return `http://localhost:3000${path}`;
}

export default api;
