// client/context/CartContext.js  (REEMPLAZA)
// Cambios:
//  - Se quitó `import ListaHelados` (era el origen de los "require cycle").
//  - Totales (precio, cantidad) ahora se DERIVAN de `carts`; ya no hay efectos que los recalculen.
//  - `cartsRef` evita pérdidas de datos cuando se toca muy rápido (típico en un POS).
//  - Nuevo `adjustItem(base, delta)` para sumar/restar unidades de una línea.
//  - addToCart/existCart/handleRemoveItem/clearCart/... mantienen su API.
import {
  createContext,
  useState,
  useRef,
  useMemo,
  useCallback,
} from "react";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [carts, setCarts] = useState([]);
  const cartsRef = useRef([]);
  const [updateHeladoCantidadFunc, setUpdateHeladoCantidadFunc] =
    useState(null);
  const [fechaVentaManual, setFechaVentaManual] = useState(null);

  const commit = useCallback((next) => {
    cartsRef.current = next;
    setCarts(next);
  }, []);

  // ── Totales derivados ──
  const totalPrice = useMemo(
    () =>
      carts.reduce(
        (t, i) => t + Number(i.precio) * Number(i.cantCompra),
        0,
      ),
    [carts],
  );
  const cartItemCount = useMemo(
    () => carts.reduce((t, i) => t + Number(i.cantCompra), 0),
    [carts],
  );
  const cartItemCero = useMemo(
    () =>
      carts.reduce(
        (t, i) => (i.cantidad === 0 ? t + Number(i.cantCompra) : t),
        0,
      ),
    [carts],
  );

  // Flujo original (Calculadora): `item.cantCompra` es el valor FINAL, no se acumula.
  const addToCart = useCallback(
    (item) => {
      const current = cartsRef.current;
      const idx = current.findIndex((c) => c.id === item.id);
      const next =
        idx === -1
          ? [...current, item]
          : current.map((c) =>
              c.id === item.id
                ? {
                    ...c,
                    cantCompra: Number(item.cantCompra),
                    totVentaXhelado:
                      Number(item.cantCompra) * Number(c.precio),
                    ...(item.cantQueda !== undefined && {
                      cantQueda: item.cantQueda,
                    }),
                  }
                : c,
            );
      commit(next);
    },
    [commit],
  );

  // Flujo POS: suma/resta unidades.
  // base = { id, sabor, precio, icon, stock }  (stock = disponible ahora, solo se usa si la línea no existe)
  // Devuelve el stock restante que debe reflejar el catálogo, o null si no hubo cambio.
  const adjustItem = useCallback(
    (base, delta) => {
      const current = cartsRef.current;
      const line = current.find((c) => c.id === base.id);
      const total = line
        ? Number(line.cantCompra) + Number(line.cantQueda)
        : Number(base.stock);
      const prevQty = line ? Number(line.cantCompra) : 0;
      const newQty = Math.max(0, Math.min(total, prevQty + delta));
      if (!Number.isFinite(total) || newQty === prevQty) return null;

      const remaining = total - newQty;
      let next;
      if (newQty === 0) {
        next = current.filter((c) => c.id !== base.id);
      } else {
        const updated = {
          ...(line || {}),
          id: base.id,
          sabor: base.sabor ?? line?.sabor,
          precio: base.precio ?? line?.precio,
          icon: base.icon ?? line?.icon,
          cantidad: remaining,
          cantCompra: newQty,
          cantQueda: remaining,
          totVentaXhelado: newQty * Number(base.precio ?? line?.precio),
        };
        next = line
          ? current.map((c) => (c.id === base.id ? updated : c))
          : [...current, updated];
      }
      commit(next);
      return remaining;
    },
    [commit],
  );

  const existCart = (item) => {
    const itemExist = cartsRef.current.findIndex((c) => c.id === item.id);
    return {
      itemObj: cartsRef.current[itemExist],
      itemExiste: itemExist,
    };
  };

  // Compatibilidad: antes recalculaba el total; ahora es derivado.
  const calculateTotalPrice = () => {};

  const handleRemoveItem = useCallback(
    (id) => {
      const line = cartsRef.current.find((i) => i.id === id);
      if (!line) return;
      const suma = line.cantCompra + line.cantQueda;
      commit(cartsRef.current.filter((i) => i.id !== id));
      if (updateHeladoCantidadFunc) updateHeladoCantidadFunc(id, suma);
    },
    [commit, updateHeladoCantidadFunc],
  );

  const updateHeladoCantidadContext = (func) => {
    setUpdateHeladoCantidadFunc(() => func);
  };

  const clearCart = useCallback(() => {
    commit([]);
    setFechaVentaManual(null);
  }, [commit]);

  // Se mantiene la función por compatibilidad, pero YA NO se ejecuta al montar:
  // descartaba el resultado y gastaba una de las 5 conexiones del plan free de MySQL.
  const fetchHelados = async () => {
    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/productos/all`,
      {
        method: "GET",
        mode: "cors",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      },
    );
    return response.json();
  };

  const value = {
    carts,
    addToCart,
    adjustItem,
    totalPrice,
    existCart,
    clearCart,
    calculateTotalPrice,
    handleRemoveItem,
    cartItemCount,
    updateHeladoCantidadContext,
    cartItemCero,
    fetchHelados,
    fechaVentaManual,
    setFechaVentaManual,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
