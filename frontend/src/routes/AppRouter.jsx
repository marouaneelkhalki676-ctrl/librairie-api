// Tableau de routes de l'application LivresGourmands
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import ProductDetail from "../pages/ProductDetail";
import Cart from "../pages/Cart";
import Login from "../pages/Login";
import Register from "../pages/Register";
import GiftList from "../pages/GiftList";
import AdminDashboard from "../pages/AdminDashboard";
import ProtectedRoute from "../components/ProtectedRoute";

const routes = [
  { path: "/", element: <Home /> },
  { path: "/ouvrages/:id", element: <ProductDetail /> },
  { path: "/panier", element: <Cart /> },
  { path: "/connexion", element: <Login /> },
  { path: "/inscription", element: <Register /> },
  { path: "/listes", element: <GiftList /> },
  {
    path: "/admin",
    element: (
      <ProtectedRoute staffOnly>
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
];

export default function AppRouter() {
  return (
    <BrowserRouter>
      {/* Parcours des routes et rendu des composants correspondants */}
      <Routes>
        {routes.map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
