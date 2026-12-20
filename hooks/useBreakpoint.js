// client/hooks/useBreakpoint.js  (NUEVO)
import { useWindowDimensions } from "react-native";

export default function useBreakpoint() {
  const { width, height } = useWindowDimensions();
  const isWide = width >= 700; // tablet / PC -> layout POS
  const isDesktop = width >= 1100;
  const cartWidth = width >= 1500 ? 420 : width >= 1100 ? 380 : 320;
  return { width, height, isWide, isDesktop, cartWidth };
}
