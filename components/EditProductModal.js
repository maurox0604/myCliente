// client/components/EditProductModal.js  (NUEVO)
// UN solo modal controlado por estado (visible = hay item). Antes cada tarjeta montaba
// 2 BottomSheetModal (≈94 con 47 productos) cuyo estado se desincronizaba al refrescar la lista.
import { Modal, View, Pressable, StyleSheet } from "react-native";
import EditModalContent from "./EditModalContent";
import useBreakpoint from "../hooks/useBreakpoint";

export default function EditProductModal({ item, onClose }) {
  const { isWide } = useBreakpoint();

  return (
    <Modal
      visible={!!item}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[s.root, isWide ? s.center : s.bottom]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        {item && (
          <View style={[s.card, isWide ? s.cardWide : s.cardSheet]}>
            <EditModalContent
              key={item.id}
              id={item.id}
              _icon={item.icon}
              _sabor={item.sabor}
              _precio={item.precio}
              _cantidad={item.cantidad}
              _id_categoria={item.id_categoria}
              closeEditModal={onClose}
            />
          </View>
        )}
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)" },
  center: { alignItems: "center", justifyContent: "center" },
  bottom: { justifyContent: "flex-end" },
  card: { backgroundColor: "#fff", overflow: "hidden", maxHeight: "90%" },
  cardWide: { width: 480, maxWidth: "92%", borderRadius: 20 },
  cardSheet: { width: "100%", borderTopLeftRadius: 20, borderTopRightRadius: 20 },
});
