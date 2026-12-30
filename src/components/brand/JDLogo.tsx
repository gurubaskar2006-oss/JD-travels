import { cn } from "@/lib/cn";

interface JDLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function JDLogo({ size = "sm", className }: JDLogoProps) {
  const iconSize =
    size === "lg" ? "h-11 w-11" : size === "md" ? "h-10 w-10" : "h-9 w-9";
  const primaryText =
    size === "lg"
      ? "text-[22px] tracking-[0.14em]"
      : size === "md"
      ? "text-[19px] tracking-[0.14em]"
      : "text-[17px] tracking-[0.12em]";
  const secondaryText =
    size === "lg"
      ? "text-[9.5px] tracking-[0.22em]"
      : size === "md"
      ? "text-[9px] tracking-[0.2em]"
      : "text-[8px] tracking-[0.19em]";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {/* Bespoke Geometric JD Travel Emblem */}
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(iconSize, "shrink-0")}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="jd-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1c4447" />
            <stop offset="100%" stopColor="#101820" />
          </linearGradient>
          <linearGradient id="jd-gold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f5f3ee" />
            <stop offset="55%" stopColor="#c9b89a" />
            <stop offset="100%" stopColor="#a7926f" />
          </linearGradient>
        </defs>

        {/* Rounded Medallion */}
        <rect
          x="1.5"
          y="1.5"
          width="45"
          height="45"
          rx="14"
          fill="url(#jd-bg)"
          stroke="url(#jd-gold)"
          strokeWidth="1.25"
          strokeOpacity="0.62"
        />

        {/* Subtle Horizon Travel Arc */}
        <path
          d="M9 17.5C15.5 11 32.5 11 39 17.5"
          stroke="#c9b89a"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />

        {/* Sculpted Geometric J */}
        <path
          d="M19.5 16.5V27.8C19.5 31.1 17.2 33 14.3 33C12.7 33 11.4 32.3 10.6 31.2"
          stroke="url(#jd-gold)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Sculpted Geometric D */}
        <path
          d="M25.5 16.5H29.4C34.2 16.5 37.2 19.6 37.2 24.75C37.2 29.9 34.2 33 29.4 33H25.5V16.5Z"
          stroke="#f5f3ee"
          strokeWidth="2.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* North-Star Glint at Flight Apex */}
        <path
          d="M24 7.5L24.9 9.8L27.2 10.7L24.9 11.6L24 13.9L23.1 11.6L20.8 10.7L23.1 9.8L24 7.5Z"
          fill="#c9b89a"
        />
      </svg>

      {/* Stacked Luxury Wordmark */}
      <span className="flex flex-col leading-none">
        <span className={cn("font-semibold text-[#f5f3ee]", primaryText)}>
          JD
        </span>
        <span className={cn("mt-0.5 font-medium text-[#c9b89a]/92 whitespace-nowrap", secondaryText)}>
          TOURS &amp; TRAVELS
        </span>
      </span>
    </span>
  );
}
