// client/hooks/useCheckout.js  (NUEVO)
// Lógica de facturación compartida por el carrito móvil (CartModalContent) y el panel POS.
import { useContext, useState, useCallback, useRef } from "react";
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { HeladosContext } from "../context/HeladosContext";
import { useSede } from "../context/SedeContext";
import { formatFechaVenta } from "../utils/formatFechaGlobal";
import { auth } from "../firebase-config.js";
import { showAlert } from "../utils/dialog";

export const MOTIVOS = [
  { key: "venta", label: "🛒 Venta", action: "Facturar", color: "#e91e63" },
  { key: "obsequio", label: "🎁 Obsequio", action: "Obsequiar", color: "#9c27b0" },
  { key: "muestra", label: "🧪 Muestra", action: "Registrar muestra", color: "#00bcd4" },
  { key: "derretido", label: "🌡️ Derretido", action: "Registrar derretido", color: "#ff9800" },
];

export default function useCheckout() {
  const { emailUser } = useContext(AuthContext);
  const { carts, clearCart, fechaVentaManual } = useContext(CartContext);
  const { fetchHelados } = useContext(HeladosContext);
  const { sedeActiva } = useSede();

  const [motivo, setMotivo] = useState("venta");
  const [isProcessing, setIsProcessing] = useState(false);
  const busyRef = useRef(false); // bloquea doble toque antes de que el estado se actualice

  // Devuelve true si la transacción quedó registrada
  const procesar = useCallback(async () => {
    if (busyRef.current || carts.length === 0) return false;
    busyRef.current = true;
    setIsProcessing(true);

    try {
      const fechaFormateada = formatFechaVenta(fechaVentaManual);
      const token = await auth.currentUser?.getIdToken();

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/ventas/procesar`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: carts.map((item) => ({
              ...item,
              totVentaXhelado: item.precio * item.cantCompra,
              user: emailUser,
              motivo,
            })),
            fecha_manual: fechaFormateada,
            id_sede: sedeActiva?.id || 1,
          }),
        },
      );

      if (response.status === 409) {
        showAlert(
          "Sin stock 😔",
          "Uno de los productos ya no tiene disponibilidad suficiente.",
        );
        return false;
      }
      if (!response.ok) throw new Error(await response.text());

      clearCart();
      fetchHelados?.(); // sincroniza el stock real con el servidor
      return true;
    } catch (error) {
      console.error("Error procesando carrito:", error);
      showAlert(
        "No se pudo registrar",
        "Revisa tu conexión e intenta de nuevo.",
      );
      return false;
    } finally {
      busyRef.current = false;
      setIsProcessing(false);
    }
  }, [carts, motivo, emailUser, sedeActiva, fechaVentaManual, clearCart, fetchHelados]);

  return { motivo, setMotivo, isProcessing, procesar };
}
