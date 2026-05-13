import type { ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary";
};

type LabeledValueProps = {
  label: string;
  value: string;
};

export function ZebraLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="currentColor" />
      <path
        d="M10 9h22l-4.5 5H10V9ZM23.5 17h-8.8l-4.2 5h8.8l4.2-5ZM12.5 26H30v5H8l4.5-5Z"
        className="fill-background"
      />
      <path
        d="M27.5 9H32l-4.5 5H23l4.5-5ZM19.3 17h4.2l-4.2 5h-4.4l4.4-5ZM12.5 26H17l-4.5 5H8l4.5-5Z"
        className="fill-muted"
      />
    </svg>
  );
}

export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2">
      <ZebraLogo className="h-7 w-7 text-foreground" />
      <span className="text-sm font-semibold tracking-tight">zebra</span>
    </span>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-12">
      {children}
    </main>
  );
}

export function Button({ children, variant = "primary" }: ButtonProps) {
  const classes =
    variant === "primary"
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : "border border-border-low bg-card text-foreground hover:bg-cream";

  return (
    <button
      className={`rounded-lg px-5 py-3 text-sm font-semibold shadow-xs transition ${classes}`}
    >
      {children}
    </button>
  );
}

export function Surface({
  children,
  className = "",
  withGrid = false,
}: {
  children: ReactNode;
  className?: string;
  withGrid?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border-low bg-card shadow-[0_20px_80px_-50px_rgba(0,0,0,0.35)] ${className}`}
    >
      {withGrid && <PanelGrid />}
      <div className="relative">{children}</div>
    </div>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-wide text-foreground/80">
      {children}
    </span>
  );
}

export function StatCard({ label, value }: LabeledValueProps) {
  return (
    <Surface className="bg-card/80 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-mono text-sm font-semibold">{value}</p>
    </Surface>
  );
}

export function DataRow({ label, value }: LabeledValueProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-border-low bg-cream/30 px-4 py-3">
      <span className="text-sm text-muted">{label}</span>
      <span className="font-mono text-sm font-semibold">{value}</span>
    </div>
  );
}

export function ActionRow({ label, value }: LabeledValueProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="truncate text-muted">{label}</span>
      <span className="font-mono font-semibold">{value}</span>
    </div>
  );
}

export function PanelGrid() {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 opacity-100 dark:opacity-0"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0,0,0,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
          mask: "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent)",
          WebkitMask:
            "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 dark:opacity-100"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
          mask: "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent)",
          WebkitMask:
            "radial-gradient(ellipse 80% 80% at 50% 0%, black, transparent)",
        }}
      />
    </>
  );
}
