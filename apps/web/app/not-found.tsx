import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-[#faf9f9] text-[#1f1f1f] p-6">
      <div className="w-full max-w-[460px] rounded-[32px] bg-[#ffffff] shadow-gemini-l2 p-7 text-center space-y-4">
        <span className="inline-flex items-center rounded-full bg-[#f2f0f0] text-[#444746] px-3 py-1 text-[12px] font-[540]">
          404 · PAGE NOT FOUND
        </span>
        <h1 className="text-[26px] leading-[34px] font-[360] tracking-[-0.016em]">
          That coordinate lies outside our domain
        </h1>
        <p className="text-[14px] leading-[22px] text-[#444746]">
          Head back to the main LucidField optical studio to explore all 15 verified STEM labs or compile any custom equation.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="apple-pill inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[14px] font-[520]"
          >
            Open LucidField Studio
          </Link>
        </div>
      </div>
    </main>
  );
}
