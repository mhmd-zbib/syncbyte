export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 overflow-auto">
      {/* Dot grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(circle, white 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-start justify-center pt-10"
      >
        <div className="h-[500px] w-[700px] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      <div className="relative flex min-h-full items-center justify-center p-4">
        {children}
      </div>
    </div>
  );
}
