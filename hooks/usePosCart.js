// client/hooks/usePosCart.js  (NUEVO)
// Acciones rápidas del POS: sumar/restar unidades y mantener el stock del catálogo sincronizado.
import { useContext, useCallback, useRef } from "react";
import { CartContext } from "../context/CartContext";
import { HeladosContext } from "../context/HeladosContext";

export default function usePosCart() {
  const { adjustItem, carts, clearCart } = useContext(CartContext);
  const { updateHeladoCantidad } = useContext(HeladosContext);

  // ref => `change` es estable y las tarjetas memoizadas no se re-renderizan sin necesidad
  const updateRef = useRef(updateHeladoCantidad);
  updateRef.current = updateHeladoCantidad;

  const change = useCallback(
    (base, delta) => {
      const remaining = adjustItem(base, delta);
      if (remaining !== null) updateRef.current?.(base.id, remaining);
      return remaining;
    },
    [adjustItem],
  );

  const removeLine = useCallback(
    (line) => change(line, -Number(line.cantCompra)),
    [change],
  );

  // "Vaciar": devuelve las unidades al inventario local
  const clearAll = useCallback(() => {
    carts.forEach((l) =>
      updateRef.current?.(l.id, Number(l.cantCompra) + Number(l.cantQueda)),
    );
    clearCart();
  }, [carts, clearCart]);

  return { change, removeLine, clearAll };
}
