// client/components/PosProductCard.js  (NUEVO)
// Tarjeta de producto para la grilla POS. Un toque = +1 al pedido.
import { memo, useState } from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { STOCK_BAJO_UMBRAL } from "../config";

const FALLBACK = require("../assets/images/productoDefault.png");

function PosProductCard({
  item,
  qty = 0,
  mode = "sell", // "sell" | "edit"
  width,
  onAdd,
  onDec,
  onEdit,
}) {
  const { sabor, precio, icon, cantidad } = item;
  const [imgFailed, setImgFailed] = useState(false);

  const empty = cantidad <= 0;
  const low = !empty && cantidad < STOCK_BAJO_UMBRAL;
  const inCart = qty > 0;
  const blocked = mode === "sell" && empty;

  const handlePress = () => {
    if (mode === "edit") onEdit?.(item);
    else if (!blocked) onAdd?.(item);
  };

  const stockColor = empty ? "#e53935" : low ? "#FF9800" : "#09aef5";
  const source = !icon || imgFailed ? FALLBACK : { uri: icon };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed, hovered }) => [
        s.card,
        { width },
        inCart && s.cardInCart,
        blocked && s.cardBlocked,
        hovered && !blocked && s.cardHover,
        pressed && !blocked && s.cardPressed,
      ]}
    >
      <View style={[s.imgBox, { height: Math.round(width * 0.7) }]}>
        <Image
          source={source}
          style={s.img}
          resizeMode="contain"
          onError={() => setImgFailed(true)}
        />

        <View style={[s.stockPill, { backgroundColor: stockColor }]}>
          <Text style={s.stockTxt}>{empty ? "Agotado" : cantidad}</Text>
        </View>

        {mode === "sell" && inCart && (
          <View style={s.qtyBadge}>
            <Text style={s.qtyBadgeTxt}>{qty}</Text>
          </View>
        )}
        {mode === "edit" && (
          <View style={s.editBadge}>
            <Feather name="edit-2" size={14} color="#fff" />
          </View>
        )}
      </View>

      <View style={s.info}>
        <Text style={s.name} numberOfLines={2}>
          {sabor}
        </Text>
        <Text style={s.price}>${Number(precio).toLocaleString("es-CO")}</Text>
      </View>

      {mode === "sell" && inCart && (
        <View style={s.stepper}>
          <Pressable
            onPress={() => onDec?.(item)}
            hitSlop={6}
            style={({ pressed }) => [s.stepBtn, pressed && s.stepBtnPressed]}
          >
            <Feather name="minus" size={16} color="#e91e63" />
          </Pressable>
          <Text style={s.stepQty}>{qty}</Text>
          <Pressable
            onPress={() => onAdd?.(item)}
            disabled={empty}
            hitSlop={6}
            style={({ pressed }) => [
              s.stepBtn,
              s.stepBtnPlus,
              empty && s.stepBtnDisabled,
              pressed && s.stepBtnPressed,
            ]}
          >
            <Feather name="plus" size={16} color="#fff" />
          </Pressable>
        </View>
      )}
    </Pressable>
  );
}

export default memo(PosProductCard);

const s = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
    shadowColor: "#262b30",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  cardInCart: { borderColor: "#e91e63" },
  cardBlocked: { opacity: 0.5 },
  cardHover: { borderColor: "#f8bbd0", transform: [{ translateY: -2 }] },
  cardPressed: { transform: [{ scale: 0.97 }] },

  imgBox: {
    backgroundColor: "#fdf2f7",
    alignItems: "center",
    justifyContent: "center",
  },
  img: { width: "86%", height: "86%" },

  stockPill: {
    position: "absolute",
    top: 8,
    left: 8,
    minWidth: 26,
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  stockTxt: { color: "#fff", fontSize: 12, fontWeight: "800" },

  qtyBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 30,
    height: 30,
    paddingHorizontal: 6,
    borderRadius: 15,
    backgroundColor: "#e91e63",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBadgeTxt: { color: "#fff", fontSize: 15, fontWeight: "800" },
  editBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#352dc9",
    alignItems: "center",
    justifyContent: "center",
  },

  info: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 10 },
  name: { fontSize: 15, fontWeight: "700", color: "#222", minHeight: 38 },
  price: { fontSize: 17, fontWeight: "800", color: "#e91e63", marginTop: 4 },

  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: 10,
    marginBottom: 10,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: "#fce4ec",
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnPlus: { backgroundColor: "#e91e63" },
  stepBtnDisabled: { backgroundColor: "#ccc" },
  stepBtnPressed: { opacity: 0.7 },
  stepQty: { fontSize: 18, fontWeight: "800", color: "#c2185b" },
});
