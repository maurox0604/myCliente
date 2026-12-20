// client/components/PosCartPanel.js  (NUEVO)
// Carrito siempre visible para tablet / PC: sin modales, edición directa y cobro en un toque.
import { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { CartContext } from "../context/CartContext";
import usePosCart from "../hooks/usePosCart";
import useCheckout, { MOTIVOS } from "../hooks/useCheckout";
import { confirmDialog } from "../utils/dialog";

const FALLBACK = require("../assets/images/productoDefault.png");
const money = (n) => `$${Number(n || 0).toLocaleString("es-CO")}`;

function CartLine({ line, onInc, onDec, onRemove }) {
  const [failed, setFailed] = useState(false);
  const source = !line.icon || failed ? FALLBACK : { uri: line.icon };
  return (
    <View style={s.line}>
      <Image
        source={source}
        style={s.lineImg}
        resizeMode="contain"
        onError={() => setFailed(true)}
      />
      <View style={s.lineInfo}>
        <Text style={s.lineName} numberOfLines={1}>
          {line.sabor}
        </Text>
        <Text style={s.lineUnit}>{money(line.precio)} c/u</Text>
        <View style={s.lineStepper}>
          <Pressable onPress={onDec} hitSlop={6} style={s.lineBtn}>
            <Feather name="minus" size={14} color="#e91e63" />
          </Pressable>
          <Text style={s.lineQty}>{line.cantCompra}</Text>
          <Pressable
            onPress={onInc}
            disabled={line.cantQueda <= 0}
            hitSlop={6}
            style={[s.lineBtn, s.lineBtnPlus, line.cantQueda <= 0 && s.lineBtnOff]}
          >
            <Feather name="plus" size={14} color="#fff" />
          </Pressable>
        </View>
      </View>
      <View style={s.lineRight}>
        <Text style={s.lineTotal}>
          {money(Number(line.precio) * Number(line.cantCompra))}
        </Text>
        <Pressable onPress={onRemove} hitSlop={8} style={s.lineRemove}>
          <MaterialCommunityIcons name="trash-can-outline" size={20} color="#b0b0b0" />
        </Pressable>
      </View>
    </View>
  );
}

export default function PosCartPanel({ width = 360 }) {
  const { carts, totalPrice, cartItemCount, fechaVentaManual } =
    useContext(CartContext);
  const { change, removeLine, clearAll } = usePosCart();
  const { motivo, setMotivo, isProcessing, procesar } = useCheckout();

  const [doneMsg, setDoneMsg] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const motivoActual = MOTIVOS.find((m) => m.key === motivo) || MOTIVOS[0];
  const total = motivo === "venta" ? totalPrice : 0;
  const isEmpty = carts.length === 0;

  const cobrar = async () => {
    const ok = await procesar();
    if (ok) {
      setDoneMsg(`✅ ${motivoActual.label.slice(3)} registrada`);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDoneMsg(null), 2500);
    }
  };

  const vaciar = async () => {
    const ok = await confirmDialog(
      "¿Vaciar el pedido?",
      "Las unidades vuelven al inventario.",
    );
    if (ok) clearAll();
  };

  return (
    <View style={[s.panel, { width }]}>
      {/* HEADER */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <Text style={s.title}>Pedido</Text>
          <View style={s.countPill}>
            <Text style={s.countTxt}>{cartItemCount}</Text>
          </View>
        </View>
        {!isEmpty && (
          <Pressable onPress={vaciar} hitSlop={8}>
            <Text style={s.clear}>Vaciar</Text>
          </Pressable>
        )}
      </View>

      {fechaVentaManual && (
        <Text style={s.fecha}>
          📅 {new Date(fechaVentaManual).toLocaleString()}
        </Text>
      )}

      {/* MOTIVO */}
      <View style={s.motivos}>
        {MOTIVOS.map((m) => {
          const active = motivo === m.key;
          return (
            <Pressable
              key={m.key}
              onPress={() => setMotivo(m.key)}
              style={[s.motivoBtn, active && { backgroundColor: m.color, borderColor: m.color }]}
            >
              <Text style={[s.motivoTxt, active && { color: "#fff" }]}>
                {m.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* LÍNEAS */}
      {isEmpty ? (
        <View style={s.empty}>
          <MaterialCommunityIcons name="ice-cream" size={56} color="#f3c5d8" />
          <Text style={s.emptyTitle}>Pedido vacío</Text>
          <Text style={s.emptySub}>Toca un sabor para agregarlo</Text>
        </View>
      ) : (
        <ScrollView style={s.lines} contentContainerStyle={{ paddingBottom: 8 }}>
          {carts.map((line) => (
            <CartLine
              key={line.id}
              line={line}
              onInc={() => change(line, 1)}
              onDec={() => change(line, -1)}
              onRemove={() => removeLine(line)}
            />
          ))}
        </ScrollView>
      )}

      {/* FOOTER */}
      <View style={s.footer}>
        {doneMsg && (
          <View style={s.done}>
            <Text style={s.doneTxt}>{doneMsg}</Text>
          </View>
        )}
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>
            {motivo === "venta" ? "Total" : "Sin ingreso"}
          </Text>
          <Text style={s.totalValue}>{money(total)}</Text>
        </View>
        <Pressable
          onPress={cobrar}
          disabled={isEmpty || isProcessing}
          style={({ pressed }) => [
            s.chargeBtn,
            { backgroundColor: motivoActual.color },
            (isEmpty || isProcessing) && s.chargeOff,
            pressed && { opacity: 0.85 },
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={s.chargeTxt}>
              {motivo === "venta" && !isEmpty
                ? `${motivoActual.action} ${money(total)}`
                : motivoActual.action}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  panel: {
    backgroundColor: "#fff",
    borderLeftWidth: 1,
    borderLeftColor: "#eee",
    paddingTop: 16,
    paddingBottom: 90, // espacio para la tab bar flotante
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 22, fontWeight: "800", color: "#222" },
  countPill: {
    minWidth: 28,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: "#09aef5",
    alignItems: "center",
    justifyContent: "center",
  },
  countTxt: { color: "#fff", fontWeight: "800", fontSize: 14 },
  clear: { color: "#e53935", fontWeight: "700", fontSize: 14 },
  fecha: { fontSize: 12, color: "#777", paddingHorizontal: 16, marginTop: 6 },

  motivos: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  motivoBtn: {
    width: "48.5%",
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#e8e8e8",
  },
  motivoTxt: { fontSize: 12, fontWeight: "700", color: "#555" },

  lines: { flex: 1, paddingHorizontal: 12 },
  line: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f3f3",
    gap: 10,
  },
  lineImg: { width: 52, height: 52, borderRadius: 10, backgroundColor: "#fdf2f7" },
  lineInfo: { flex: 1 },
  lineName: { fontSize: 14, fontWeight: "700", color: "#222" },
  lineUnit: { fontSize: 11, color: "#888", marginTop: 1 },
  lineStepper: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  lineBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: "#fce4ec",
    alignItems: "center",
    justifyContent: "center",
  },
  lineBtnPlus: { backgroundColor: "#e91e63" },
  lineBtnOff: { backgroundColor: "#ccc" },
  lineQty: { fontSize: 16, fontWeight: "800", color: "#222", minWidth: 20, textAlign: "center" },
  lineRight: { alignItems: "flex-end", justifyContent: "space-between", alignSelf: "stretch" },
  lineTotal: { fontSize: 14, fontWeight: "800", color: "#222" },
  lineRemove: { padding: 2 },

  empty: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#999", marginTop: 8 },
  emptySub: { fontSize: 13, color: "#bbb", marginTop: 2 },

  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  done: {
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  doneTxt: { color: "#2e7d32", fontWeight: "700", fontSize: 13 },
  totalRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  totalLabel: { fontSize: 14, fontWeight: "600", color: "#777" },
  totalValue: { fontSize: 32, fontWeight: "800", color: "#222" },
  chargeBtn: {
    height: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  chargeOff: { backgroundColor: "#ccc" },
  chargeTxt: { color: "#fff", fontSize: 19, fontWeight: "800" },
});
