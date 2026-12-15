import type { ConceptSceneIR } from "./schema";
import type { VerificationReport } from "./verifier";

export type SupportedLocale = "en" | "hi" | "ar" | "es" | "zh" | "fr";

export interface LocaleMeta {
  readonly code: SupportedLocale;
  readonly label: string;
  readonly dir: "ltr" | "rtl";
}

export const SUPPORTED_LOCALES: readonly LocaleMeta[] = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "hi", label: "हिन्दी", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "es", label: "Español", dir: "ltr" },
  { code: "zh", label: "中文", dir: "ltr" },
  { code: "fr", label: "Français", dir: "ltr" },
];

const KIND_TEMPLATES: Record<SupportedLocale, Record<ConceptSceneIR["kind"], string>> = {
  en: {
    SCALAR_SURFACE: "3D scalar surface ready. Use arrow keys or drag the teal probe to explore slope and gradient.",
    VECTOR_FIELD: "3D vector field ready. Move the curl probe to feel local rotation and divergence.",
    LINEAR_TRANSFORM: "3D linear transformation lattice ready. Drag the teal vector to find invariant eigen-axes.",
    WAVE_FOURIER: "3D Fourier harmonic wave ready. Compare individual modes against the summed signal.",
    STEREO_MOLECULE: "3D stereochemistry stage ready. Slide and rotate the mirror reflection to test chirality.",
  },
  hi: {
    SCALAR_SURFACE: "3D सतह तैयार है। ढलान और ग्रेडिएंट समझने के लिए टील प्रोब को खींचें या एरो कुंजी दबाएं।",
    VECTOR_FIELD: "3D वेक्टर क्षेत्र तैयार है। कर्ल और डाइवर्जेंस महसूस करने के लिए प्रोब को घुमाएं।",
    LINEAR_TRANSFORM: "3D रैखिक रूपांतरण तैयार है। आइगेनवेक्टर खोजने के लिए टील वेक्टर को घुमाएं।",
    WAVE_FOURIER: "3D फूरियर तरंग तैयार है। अलग-अलग हार्मोनिक मोड्स की तुलना करें।",
    STEREO_MOLECULE: "3D अणु मंच तैयार है। काइरैलिटी जांचने के लिए दर्पण प्रतिबिंब को घुमाएं।",
  },
  ar: {
    SCALAR_SURFACE: "السطح ثلاثي الأبعاد جاهز. حرّك المجس لاستكشاف الميل والتدرج.",
    VECTOR_FIELD: "حقل المتجهات ثلاثي الأبعاد جاهز. حرّك المجس لاختبار الدوران والتباعد.",
    LINEAR_TRANSFORM: "التحويل الخطي ثلاثي الأبعاد جاهز. اسحب المتجه لاكتشاف المتجهات الذاتية.",
    WAVE_FOURIER: "موجة فورييه التوافقية جاهزة. قارن الأنماط الفردية مع الموجة الكلية.",
    STEREO_MOLECULE: "منصة الكيمياء الفراغية جاهزة. حرّك الانعكاس لاختبار التناظر المرآتي.",
  },
  es: {
    SCALAR_SURFACE: "Superficie escalar 3D lista. Arrastra la sonda o usa las flechas para explorar el gradiente.",
    VECTOR_FIELD: "Campo vectorial 3D listo. Mueve la sonda para sentir el rotacional y la divergencia.",
    LINEAR_TRANSFORM: "Transformación lineal 3D lista. Arrastra el vector para descubrir ejes propios.",
    WAVE_FOURIER: "Onda armónica de Fourier lista. Compara los armónicos con la suma total.",
    STEREO_MOLECULE: "Escenario molecular 3D listo. Rota la imagen especular para probar la quiralidad.",
  },
  zh: {
    SCALAR_SURFACE: "三维标量曲面已就绪。拖动青色探针或按方向键探索斜率与梯度。",
    VECTOR_FIELD: "三维向量场已就绪。移动旋度探针感受局部旋转与散度。",
    LINEAR_TRANSFORM: "三维线性变换网格已就绪。拖动青色向量寻找不变特征轴。",
    WAVE_FOURIER: "三维傅里叶谐波已就绪。对比各个谐波分量与叠加波形。",
    STEREO_MOLECULE: "三维立体化学模型已就绪。平移并旋转镜像分子测试手性。",
  },
  fr: {
    SCALAR_SURFACE: "Surface scalaire 3D prête. Déplacez la sonde ou utilisez les flèches pour explorer le gradient.",
    VECTOR_FIELD: "Champ vectoriel 3D prêt. Déplacez la sonde pour mesurer le rotationnel et la divergence.",
    LINEAR_TRANSFORM: "Transformation linéaire 3D prête. Faites glisser le vecteur pour trouver les axes propres.",
    WAVE_FOURIER: "Onde harmonique de Fourier prête. Comparez chaque harmonique à la somme.",
    STEREO_MOLECULE: "Scène de stéréochimie 3D prête. Faites pivoter le reflet pour tester la chiralité.",
  },
};

export function narrateSceneOverview(
  report: VerificationReport,
  locale: SupportedLocale = "en"
): string {
  const { scene } = report;
  const intro = KIND_TEMPLATES[locale][scene.kind];
  const confPct = Math.round(report.calibratedConfidence * 100);
  if (locale === "en") {
    return `${scene.title} (${scene.courseTag}). ${report.badgeLabel} at ${confPct}% calibrated confidence. ${intro}`;
  }
  return `${scene.title}. ${intro} (${report.badgeLabel}, ${confPct}%).`;
}
