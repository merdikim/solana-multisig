import { BrandMark } from "./components/design-system";
import { ClusterSelect } from "./components/cluster-select";
import { ThemeToggle } from "./components/theme-toggle";
import { WalletButton } from "./components/wallet-button";

export default function Home() {

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between px-5 py-4 sm:px-6">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ClusterSelect />
          <WalletButton />
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between px-5 pb-5 pt-3 text-center sm:px-6 sm:pb-7 md:pt-6">
        <div className="flex flex-col items-center">
          <div
            className="mb-5 h-14 w-14 rounded-2xl border border-border bg-foreground p-3 text-background shadow-[0_24px_70px_-45px_rgba(0,0,0,0.7)] sm:mb-6 sm:h-16 sm:w-16"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full"
            >
              <path d="M12 15h40l-8 9H12v-9Z" fill="currentColor" />
              <path d="M37 28H21l-8 9h16l8-9Z" fill="currentColor" />
              <path d="M20 41h32v9H12l8-9Z" fill="currentColor" />
            </svg>
          </div>

          <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.24em] text-muted">
            Multisig on Solana
          </p>

          <h1 className="max-w-4xl text-balance text-4xl font-black leading-[0.95] tracking-normal text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
            Your treasury moves only when your people agree.
          </h1>

          <p className="mt-5 max-w-2xl text-pretty text-sm leading-6 text-muted sm:text-base md:text-lg md:leading-7">
            Zebra gives teams one clear rule for custody: propose, approve,
            execute. No hidden authority. No casual transfers. Just consent on
            chain.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <button className="h-12 w-87.5 lg:w-150 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition hover:bg-primary/90">
            Create multisig
          </button>
        </div>

        <ProductVisual />
      </section>
    </main>
  );
}

function ProductVisual() {
  return (
    <div
      className="my-4 flex w-full max-w-3xl flex-col rounded-lg border border-border bg-card/85 p-3 text-left shadow-[0_30px_90px_-60px_rgba(0,0,0,0.75)] backdrop-blur sm:my-6 sm:p-4"
      aria-label="A multisig transfer moving from proposal to approved execution"
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Proposal
          </p>
          <p className="mt-1 text-sm font-semibold sm:text-base">
            Treasury transfer
          </p>
        </div>
        <div className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
          3 / 5 signed
        </div>
      </div>

      <div className="flex flex-col gap-2 py-3 sm:gap-3 sm:py-4">
        <div className="flex items-center gap-3">
          <StepBadge active label="1" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Proposal created</p>
            <p className="truncate font-mono text-xs text-muted">
              42,000 USDC to operations wallet
            </p>
          </div>
          <StatusDot active />
        </div>

        <div className="ml-4 h-3 w-px bg-border sm:h-5" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <StepBadge active label="2" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Approvals collected</p>
            <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
              <Signer active initials="AK" />
              <Signer active initials="MJ" />
              <Signer active initials="SL" />
              <Signer initials="VN" />
              <Signer initials="PR" />
            </div>
          </div>
          <StatusDot active />
        </div>

        <div className="ml-4 h-3 w-px bg-border sm:h-5" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <StepBadge label="3" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Ready to execute</p>
            <p className="truncate font-mono text-xs text-muted">
              No single signer can move funds alone
            </p>
          </div>
          <StatusDot />
        </div>
      </div>
    </div>
  );
}

function StepBadge({
  active = false,
  label,
}: {
  active?: boolean;
  label: string;
}) {
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-background text-muted"
      }`}
    >
      {label}
    </span>
  );
}

function StatusDot({ active = false }: { active?: boolean }) {
  return (
    <span
      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
        active ? "bg-foreground" : "bg-border"
      }`}
      aria-hidden="true"
    />
  );
}

function Signer({
  active = false,
  initials,
}: {
  active?: boolean;
  initials: string;
}) {
  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold ${
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-background text-muted"
      }`}
    >
      {initials}
    </span>
  );
}
