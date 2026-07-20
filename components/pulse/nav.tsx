// Nav model plus hand-rolled icons — the icon set stays inline so the build
// keeps to the dependencies the brief allows.

import Image from "next/image";
import { VITHIT_LOGO } from "@/lib/brand";

export type View = "overview" | "forecast" | "planner" | "distribution";
export type NavId = View | "ask";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden {...stroke}>
      {children}
    </svg>
  );
}

export const NAV: { id: NavId; label: string; icon: React.ReactNode }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="8" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="11" width="7" height="10" rx="1.5" />
      </Icon>
    ),
  },
  {
    id: "forecast",
    label: "Forecast",
    icon: (
      <Icon>
        <path d="M3 17.5 8.5 11l4 3.5L21 5.5" />
        <path d="M15.5 5.5H21v5.5" />
      </Icon>
    ),
  },
  {
    id: "planner",
    label: "Planner",
    icon: (
      <Icon>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M3 9.5h18M8.5 4v17" />
      </Icon>
    ),
  },
  {
    id: "distribution",
    label: "Distribution",
    icon: (
      <Icon>
        <path d="M4 6h13M4 12h9M4 18h15" />
      </Icon>
    ),
  },
  {
    id: "ask",
    label: "Ask AI",
    icon: (
      <Icon>
        <path d="M20 14a3 3 0 0 1-3 3H8l-4 3.5V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
        <path d="M9.5 10h5" />
      </Icon>
    ),
  },
];

// Real VITHIT roundel + the product name. The logo is full-colour on white,
// so it sits in its own chip rather than on the page surface.
export const BrandMark = ({ size = 28 }: { size?: number }) => (
  <Image
    src={VITHIT_LOGO}
    alt="VITHIT"
    width={size}
    height={size}
    className="shrink-0 rounded-full"
    priority
  />
);

export const Wordmark = () => (
  <span className="flex items-center gap-2">
    <BrandMark />
    <span className="text-sm font-bold tracking-tight text-ink">
      Pulse<span className="ml-1 font-medium text-muted">· VITHIT</span>
    </span>
  </span>
);
