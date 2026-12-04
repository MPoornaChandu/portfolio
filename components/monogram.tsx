import { useId } from "react";

export function Monogram({ className }: { className?: string }) {
  const chrome = useId();

  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 112 64" fill="none">
      <defs>
        <linearGradient id={chrome} x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".35" stopColor="#D9D9DE" />
          <stop offset=".60" stopColor="#8E8E96" />
          <stop offset=".78" stopColor="#F2F2F4" />
          <stop offset="1" stopColor="#A7A7AF" />
        </linearGradient>
      </defs>
      <path fill={`url(#${chrome})`} fillRule="evenodd" d="M4 10h31l10 10v18L35 48H18v6H4V10Zm14 12v14h13l3-3v-8l-3-3H18ZM60 10h21l10 10v7H77v-3l-2-2h-9l-3 3v14l3 3h9l2-2v-3h14v7L81 54H60L49 43V21l11-11Z" />
      <circle cx="103" cy="47" r="7" fill="var(--volt, #C8FF3D)" />
    </svg>
  );
}
