"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex items-center justify-center bg-[#faf9f9] text-[#1f1f1f] p-6 font-sans">
        <div className="w-full max-w-[440px] rounded-[32px] bg-[#ffffff] p-7 text-center space-y-4 shadow-md">
          <h1 className="text-[22px] font-normal">LucidField Studio Recovery</h1>
          <p className="text-[14px] leading-[21px] text-[#444746]">
            Something interrupted the workspace shell. Click below to re-enter a clean verified session.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="h-10 px-5 rounded-full bg-[#9dd2ff] text-[#000000] text-[14px] font-medium"
          >
            Restart studio
          </button>
        </div>
      </body>
    </html>
  );
}
