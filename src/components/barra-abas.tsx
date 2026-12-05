"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ABAS = [
  {
    href: "/hoje",
    rotulo: "Hoje",
    icone: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.7 2.7L16 10" />
      </>
    ),
  },
  {
    href: "/semanas",
    rotulo: "Semanas",
    // Lucide calendar-days
    icone: (
      <>
        <path d="M8 2v4M16 2v4" />
        <rect width="18" height="18" x="3" y="4" rx="2" />
        <path d="M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
      </>
    ),
  },
  {
    href: "/progresso",
    rotulo: "Progresso",
    icone: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  },
  {
    href: "/perfil",
    rotulo: "Perfil",
    icone: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
  },
];

export function BarraAbas() {
  const caminho = usePathname();

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-3 pb-[calc(10px+env(safe-area-inset-bottom))]"
    >
      <ul className="vidro grid h-[68px] grid-cols-4 rounded-[26px] p-1.5 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.55)]">
        {ABAS.map((aba) => {
          const ativa = caminho === aba.href || caminho.startsWith(aba.href + "/");
          return (
            <li key={aba.href}>
              <Link
                href={aba.href}
                aria-current={ativa ? "page" : undefined}
                className={`pressionavel flex h-full flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] transition-colors ${
                  ativa ? "bg-accent/12 font-semibold text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_28%,transparent)]" : "font-medium text-text-2"
                }`}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={ativa ? { filter: "drop-shadow(var(--acento-halo-icone))" } : undefined}
                >
                  {aba.icone}
                </svg>
                {aba.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
