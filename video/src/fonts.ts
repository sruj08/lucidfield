import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSpace } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export const fonts = {
  sans: loadJakarta("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily,
  display: loadSpace("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily,
};
