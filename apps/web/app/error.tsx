"use client";

import { useEffect } from "react";
import { recordClientDiagnostic } from "../lib/errorTelemetry";

export default function StudioErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    recordClientDiagnostic("react-error-boundary", error);
  }, [error]);

  return (
    <main className="min-h-dvh flex items-center justify-center bg-[#faf9f9] text-[#1f1f1f] p-6">
      <div className="w-full max-w-[460px] rounded-[32px] bg-[#ffffff] shadow-gemini-l2 p-7 text-center space-y-4">
        <span className="inline-flex items-center rounded-full bg-[#fef3c7] text-[#92400e] px-3 py-1 text-[12px] font-[540]">
          SAFE STUDIO RECOVERY
        </span>
        <h1 className="text-[24px] leading-[32px] font-[380] tracking-[-0.015em]">
          The 3D studio hit an unexpected snag
        </h1>
        <p className="text-[14px] leading-[22px] text-[#444746]">
          Your browser state is safe and no technical details were exposed. Resetting restores the verified default lab immediately.
        </p>
        <div className="pt-2 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="apple-pill h-10 px-5 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[14px] font-[520]"
          >
            Restore 3D studio
          </button>
          <a
            href="/"
            className="apple-pill inline-flex items-center h-10 px-5 rounded-full bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[14px] font-[500]"
          >
            Reload home
          </a>
        </div>
      </div>
    </main>
  );
}
