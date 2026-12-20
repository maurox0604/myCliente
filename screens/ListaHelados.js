// client/screens/ListaHelados.js  (REEMPLAZA)
// - Tablet/PC (>=700px): grilla POS + carrito fijo a la derecha.
// - Móvil (o modo borrar): lista original, pero con UN solo modal compartido (antes eran 2 por tarjeta).
import {
  useContext,
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  SafeAreaView,
  TextInput,
  Pressable,
  ScrollView as RNScrollView,
} from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import Helado from "../components/Helado";
import Calculadora from "../components/Calculadora";
import PosProductCard from "../components/PosProductCard";
import PosCartPanel from "../components/PosCartPanel";
import EditProductModal from "../components/EditProductModal";
import { HeladosContext } from "../context/HeladosContext";
import { CartContext } from "../context/CartContext";
import { useCategorias } from "../context/CategoriasContext";
import useBreakpoint from "../hooks/useBreakpoint";
import usePosCart from "../hooks/usePosCart";

const PAD = 14;
const GAP = 12;
const MIN_CARD = 150;

export default function ListaHelados({ deletItem = false, editItem = false }) {
  const {
    filteredHelados,
    handleSearch,
    ordenarPorNombre,
    ordenarPorCantidad,
    updateHeladoCantidad,
    fetchHelados,
  } = useContext(HeladosContext);
  const { carts } = useContext(CartContext);
  const { categorias, categoriaActiva, setCategoriaActiva } = useCategorias();
  const { isWide, cartWidth } = useBreakpoint();
  const { change } = usePosCart();

  const [isThreeColumns, setIsThreeColumns] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [query, setQuery] = useState("");
  const [gridW, setGridW] = useState(0);
  const [editTarget, setEditTarget] = useState(null);
  const [calcTarget, setCalcTarget] = useState(null);
  const calcRef = useRef(null);
  const fetchTimer = useRef(null);

  useEffect(() => {
    updateHeladoCantidad();
  }, []);
  useEffect(() => () => clearTimeout(fetchTimer.current), []);

  const onRefresh = () => {
    setIsFetching(true);
    Promise.resolve(fetchHelados?.()).finally(() => {
      clearTimeout(fetchTimer.current);
      fetchTimer.current = setTimeout(() => setIsFetching(false), 400);
    });
  };

  const heladosPorCategoria = useMemo(
    () =>
      categoriaActiva
        ? filteredHelados.filter((h) => h.id_categoria === categoriaActiva)
        : filteredHelados,
    [filteredHelados, categoriaActiva],
  );

  // unidades en el carrito por producto
  const qtyById = useMemo(() => {
    const m = {};
    carts.forEach((c) => (m[c.id] = Number(c.cantCompra) || 0));
    return m;
  }, [carts]);

  const useWide = isWide && !deletItem;
  const mode = editItem ? "edit" : "sell";

  const baseOf = (item) => ({
    id: item.id,
    sabor: item.sabor,
    precio: item.precio,
    icon: item.icon,
    stock: item.cantidad,
  });
  const handleAdd = useCallback((item) => change(baseOf(item), 1), [change]);
  const handleDec = useCallback((item) => change(baseOf(item), -1), [change]);
  const handleEdit = useCallback((item) => setEditTarget(item), []);
  const closeEdit = useCallback(() => setEditTarget(null), []);

  // móvil: abre la calculadora compartida
  const openCalc = useCallback((item) => {
    setCalcTarget(item);
    calcRef.current?.present();
  }, []);
  const closeCalc = useCallback(() => calcRef.current?.dismiss(), []);

  const onSearch = (t) => {
    setQuery(t);
    handleSearch?.(t);
  };

  const liveCalcItem = calcTarget
    ? filteredHelados.find((h) => h.id === calcTarget.id) || calcTarget
    : null;

  // ───────── columnas de la grilla ─────────
  const cols = Math.max(
    2,
    Math.min(7, Math.floor((gridW - 2 * PAD + GAP) / (MIN_CARD + GAP)) || 2),
  );
  const cardW = gridW
    ? Math.floor((gridW - 2 * PAD - GAP * (cols - 1)) / cols)
    : MIN_CARD;

  const Chips = (
    <RNScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={useWide ? styles.chipsWide : styles.categoriasBar}
    >
      {useWide && (
        <Pressable
          onPress={() => setCategoriaActiva(null)}
          style={[styles.chip, !categoriaActiva && styles.chipActive]}
        >
          <Text style={[styles.chipTxt, !categoriaActiva && styles.chipTxtActive]}>
            Todos
          </Text>
        </Pressable>
      )}
      {categorias.map((cat) => {
        const activa = categoriaActiva === cat.id;
        return (
          <Pressable
            key={cat.id}
            onPress={() => setCategoriaActiva(cat.id)}
            style={[styles.chip, activa && styles.chipActive]}
          >
            <Text style={[styles.chipTxt, activa && styles.chipTxtActive]}>
              {cat.nombre}
            </Text>
          </Pressable>
        );
      })}
    </RNScrollView>
  );

  // ═════════ LAYOUT ANCHO (tablet / PC) ═════════
  if (useWide) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView style={styles.wideRoot}>
          <View style={styles.leftCol}>
            <View style={styles.toolbar}>
              <View style={styles.searchBox}>
                <MaterialCommunityIcons name="magnify" size={22} color="#888" />
                <TextInput
                  style={styles.searchInputWide}
                  placeholder="Buscar sabor…"
                  placeholderTextColor="#999"
                  value={query}
                  onChangeText={onSearch}
                />
                {query.length > 0 && (
                  <Pressable onPress={() => onSearch("")} hitSlop={8}>
                    <MaterialCommunityIcons name="close-circle" size={18} color="#bbb" />
                  </Pressable>
                )}
              </View>
              <Pressable style={styles.toolBtn} onPress={ordenarPorNombre}>
                <MaterialCommunityIcons name="order-alphabetical-ascending" size={22} color="#fff" />
              </Pressable>
              <Pressable style={styles.toolBtn} onPress={ordenarPorCantidad}>
                <MaterialCommunityIcons name="order-numeric-descending" size={22} color="#fff" />
              </Pressable>
              <Pressable style={styles.toolBtn} onPress={onRefresh}>
                <MaterialCommunityIcons name="update" size={22} color="#fff" />
              </Pressable>
            </View>

            {Chips}

            <View
              style={{ flex: 1 }}
              onLayout={(e) => setGridW(e.nativeEvent.layout.width)}
            >
              {gridW > 0 && (
                <FlatList
                  key={"cols-" + cols}
                  data={heladosPorCategoria}
                  keyExtractor={(i) => i.id.toString()}
                  numColumns={cols}
                  columnWrapperStyle={{ gap: GAP, paddingHorizontal: PAD }}
                  contentContainerStyle={{ paddingTop: 6, paddingBottom: 90, gap: GAP }}
                  refreshing={isFetching}
                  onRefresh={onRefresh}
                  ListEmptyComponent={
                    <Text style={styles.empty}>Sin productos</Text>
                  }
                  renderItem={({ item }) => (
                    <PosProductCard
                      item={item}
                      qty={qtyById[item.id] || 0}
                      mode={mode}
                      width={cardW}
                      onAdd={handleAdd}
                      onDec={handleDec}
                      onEdit={handleEdit}
                    />
                  )}
                />
              )}
            </View>
          </View>

          {mode === "sell" && <PosCartPanel width={cartWidth} />}

          <EditProductModal item={editTarget} onClose={closeEdit} />
        </SafeAreaView>
      </GestureHandlerRootView>
    );
  }

  // ═════════ LAYOUT MÓVIL (original) ═════════
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <FlatList
          style={isThreeColumns ? styles.contFlatListCol : styles.contFlatList}
          data={heladosPorCategoria}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 90 }}
          ListHeaderComponent={
            <>
              <View style={styles.searchContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Buscar producto..."
                  placeholderTextColor="#999"
                  onChangeText={handleSearch}
                />
                <MaterialCommunityIcons
                  name="magnify"
                  size={22}
                  color="#888"
                  style={styles.searchIcon}
                />
              </View>

              {Chips}

              <View style={styles.header}>
                <Pressable style={styles.botOrder} onPress={ordenarPorNombre}>
                  <MaterialCommunityIcons name="order-alphabetical-ascending" size={24} color="white" />
                </Pressable>
                <Pressable style={styles.botOrder} onPress={ordenarPorCantidad}>
                  <MaterialCommunityIcons name="order-numeric-descending" size={24} color="white" />
                </Pressable>
                <Pressable
                  style={styles.botOrder}
                  onPress={() => setIsThreeColumns((p) => !p)}
                >
                  <MaterialCommunityIcons
                    name={isThreeColumns ? "drag-horizontal-variant" : "view-split-vertical"}
                    size={24}
                    color="white"
                  />
                </Pressable>
                <Pressable style={styles.botOrder} onPress={onRefresh}>
                  <MaterialCommunityIcons name="update" size={24} color="white" />
                </Pressable>
              </View>
            </>
          }
          renderItem={({ item }) => (
            <Helado
              {...item}
              activaDeleteItem={deletItem}
              onDeleteSuccess={fetchHelados}
              editItem={editItem}
              columnas={isThreeColumns}
              onAdd={openCalc}
              onEdit={handleEdit}
            />
          )}
          numColumns={isThreeColumns ? 2 : 1}
          columnWrapperStyle={isThreeColumns ? styles.columnWrapper : null}
          key={isThreeColumns ? "two-column" : "one-column"}
          refreshing={isFetching}
          onRefresh={onRefresh}
        />

        {/* UN solo modal de calculadora para toda la lista */}
        <BottomSheetModal ref={calcRef} snapPoints={["80%"]}>
          {liveCalcItem && (
            <Calculadora
              key={liveCalcItem.id}
              datosPaCalc={{
                id: liveCalcItem.id,
                sabor: liveCalcItem.sabor,
                cantidad: liveCalcItem.cantidad,
                icon: liveCalcItem.icon,
                precio: liveCalcItem.precio,
                closeCartModal: closeCalc,
              }}
            />
          )}
        </BottomSheetModal>

        <EditProductModal item={editTarget} onClose={closeEdit} />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 8,
    height: 40,
    backgroundColor: "#00aeffff",
    marginBottom: 14,
    borderRadius: 5,
  },
  botOrder: { marginHorizontal: 6, marginVertical: 4, padding: 4 },
  contFlatList: { flex: 1, width: "100%", paddingHorizontal: 10 },
  contFlatListCol: { flex: 1 / 2, width: "100%" },
  columnWrapper: { justifyContent: "space-between", paddingHorizontal: 10 },
  categoriasBar: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#fff",
    flexGrow: 0,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 10,
    paddingHorizontal: 5,
    marginVertical: 10,
  },
  searchIcon: { marginRight: 5, marginLeft: 5 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    fontSize: 16,
    color: "#333",
  },

  // chips (compartidos)
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: "#eee",
  },
  chipActive: { backgroundColor: "#e70071" },
  chipTxt: { fontSize: 14, fontWeight: "600", color: "#333" },
  chipTxtActive: { color: "#fff" },

  // ancho
  wideRoot: { flex: 1, flexDirection: "row", backgroundColor: "#f6f1f4" },
  leftCol: { flex: 1 },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: PAD,
    paddingTop: 14,
    paddingBottom: 6,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: "#fff",
    borderRadius: 14,
  },
  searchInputWide: { flex: 1, fontSize: 16, color: "#333", outlineStyle: "none" },
  toolBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#00aeff",
    alignItems: "center",
    justifyContent: "center",
  },
  chipsWide: {
    paddingHorizontal: PAD,
    paddingVertical: 8,
    flexGrow: 0,
    minHeight: 52,
  },
  empty: { textAlign: "center", color: "#aaa", marginTop: 40, fontSize: 15 },
});
