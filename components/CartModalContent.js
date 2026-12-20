// client/components/CartModalContent.js  (REEMPLAZA)
// Carrito móvil. La lógica de cobro vive en useCheckout (compartida con el panel POS).
// Cambios: los errores ahora se muestran (showAlert) y el modal solo se cierra si el cobro fue exitoso.
import { useContext, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";

import ItemCart from "./ItemCart";
import { CartContext } from "../context/CartContext";
import useCheckout, { MOTIVOS } from "../hooks/useCheckout";

const CartModalContent = ({ closeModal }) => {
  const { carts, totalPrice, cartItemCount, fechaVentaManual } =
    useContext(CartContext);
  const { motivo, setMotivo, isProcessing, procesar } = useCheckout();

  const motivoActual = MOTIVOS.find((m) => m.key === motivo) || MOTIVOS[0];

  const procesarCarrito = async () => {
    const ok = await procesar();
    if (ok) closeModal();
  };

  const renderItem = useCallback(({ item }) => <ItemCart {...item} />, []);

  return (
    <SafeAreaView style={styles.contentContainer}>
      {/* HEADER */}
      <View style={styles.contHeader}>
        {fechaVentaManual && (
          <Text style={{ fontSize: 12, color: "#555" }}>
            📅 {new Date(fechaVentaManual).toLocaleString()}
          </Text>
        )}
        <Text style={styles.textCantidad}>{cartItemCount}</Text>
        {carts.length === 0 ? (
          <Text>No hay nada en el carrito</Text>
        ) : (
          <Text style={styles.title}>Carrito</Text>
        )}
        <Pressable onPress={closeModal} style={styles.botCerrarModal} hitSlop={8}>
          <Text style={{ color: "white", fontWeight: "bold" }}>x</Text>
        </Pressable>
      </View>

      {/* SELECTOR DE MOTIVO */}
      <View style={styles.motivoBar}>
        {MOTIVOS.map((m) => (
          <Pressable
            key={m.key}
            onPress={() => setMotivo(m.key)}
            style={[styles.motivoBtn, motivo === m.key && { backgroundColor: m.color }]}
          >
            <Text style={[styles.motivoBtnText, motivo === m.key && { color: "#fff" }]}>
              {m.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* LISTA */}
      <View style={styles.contFlatList}>
        <FlatList
          style={{ flex: 1 }}
          data={carts}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.contentContainerStyle}
        />
      </View>

      {/* PIE */}
      <View style={styles.pie}>
        <View>
          <Text>TOTAL: </Text>
          <Text style={styles.priceText}>
            $ {motivo === "venta" ? totalPrice.toLocaleString("es-ES") : "0"}
          </Text>
        </View>

        <Pressable
          style={[
            styles.button,
            { backgroundColor: motivoActual.color },
            (isProcessing || carts.length === 0) && styles.buttonDisabled,
          ]}
          onPress={procesarCarrito}
          disabled={isProcessing || carts.length === 0}
        >
          {isProcessing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>{motivoActual.action}</Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    backgroundColor: "#fbddf0",
    alignItems: "center",
    justifyContent: "center",
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
  },
  contHeader: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 10,
    backgroundColor: "#FDEBD0",
    borderTopRightRadius: 20,
    borderTopLeftRadius: 20,
  },
  contFlatList: { flex: 8, width: "100%" },
  contentContainerStyle: {
    paddingHorizontal: 10,
    paddingTop: 15,
    backgroundColor: "#ff1188",
  },
  pie: {
    flex: 3,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    backgroundColor: "#fff",
    borderTopRightRadius: 25,
    borderTopLeftRadius: 25,
    elevation: 5,
  },
  title: { fontSize: 24 },
  priceText: {
    fontSize: 40,
    fontWeight: "600",
    backgroundColor: "#0092e7",
    color: "#FFF",
    padding: 10,
    borderRadius: 15,
  },
  button: {
    backgroundColor: "#e70071",
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  buttonDisabled: { backgroundColor: "#ccc" },
  buttonText: { fontSize: 22, color: "#FFF", fontWeight: "700" },
  botCerrarModal: {
    width: 30,
    height: 30,
    backgroundColor: "red",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  textCantidad: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    width: 32,
    height: 32,
    textAlign: "center",
    backgroundColor: "#09aef5",
    borderRadius: 20,
  },
  motivoBar: {
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
    backgroundColor: "#fff",
  },
  motivoBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 20,
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  motivoBtnText: { fontSize: 11, fontWeight: "600", color: "#555" },
});

export default CartModalContent;
