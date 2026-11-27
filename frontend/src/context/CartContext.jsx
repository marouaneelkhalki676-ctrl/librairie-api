// Contexte du panier dynamique (Context API + localStorage)
import { createContext, useContext, useEffect, useMemo, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  // Charger le panier depuis le localStorage lors du montage
  const [cart, setCart] = useState(() => {
    try {
      const stored = localStorage.getItem("cart");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persister le panier à chaque modification (survit au F5)
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Ajouter un ouvrage au panier (ou incrémenter la quantité)
  const addToCart = (ouvrage, quantite = 1) => {
    if (!ouvrage || ouvrage.stock <= 0) return false;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === ouvrage.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantite, ouvrage.stock);
        return prev.map((item) =>
          item.id === ouvrage.id ? { ...item, quantity: nextQty, stock: ouvrage.stock } : item
        );
      }
      return [
        ...prev,
        {
          id: ouvrage.id,
          titre: ouvrage.titre,
          auteur: ouvrage.auteur,
          prix: Number(ouvrage.prix),
          image_url: ouvrage.image_url,
          stock: ouvrage.stock,
          quantity: Math.min(quantite, ouvrage.stock),
        },
      ];
    });
    return true;
  };

  // Supprimer un article du panier
  const removeFromCart = (ouvrageId) => {
    setCart((prev) => prev.filter((item) => item.id !== ouvrageId));
  };

  // Modifier la quantité d'un article
  const updateQuantity = (ouvrageId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(ouvrageId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === ouvrageId
          ? { ...item, quantity: Math.min(newQuantity, item.stock || newQuantity) }
          : item
      )
    );
  };

  // Vider complètement le panier
  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.prix * item.quantity, 0);

  const value = useMemo(
    () => ({
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
    }),
    [cart, totalItems, totalPrice]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

export default CartContext;
