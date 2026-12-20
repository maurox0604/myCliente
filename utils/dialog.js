// client/utils/dialog.js  (NUEVO)
// Alert.alert de React Native NO muestra nada en web. Por eso errores como "sin stock"
// parecían dejar el modal del carrito congelado. Estas helpers funcionan en web y en móvil.
import { Alert, Platform } from "react-native";

export function showAlert(title, msg) {
  if (Platform.OS === "web") {
    window.alert(msg ? `${title}\n${msg}` : title);
  } else {
    Alert.alert(title, msg);
  }
}

// Devuelve Promise<boolean>
export function confirmDialog(title, msg) {
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(msg ? `${title}\n${msg}` : title));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      msg,
      [
        { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
        { text: "Aceptar", onPress: () => resolve(true) },
      ],
      { onDismiss: () => resolve(false) },
    );
  });
}
