import { useId } from "react";
import { cn } from "@/lib/utils";

/** İkimiz logosu: gül kurusu gradyan üzerine beyaz kalp */
export function HeartLogo({ className, withBg = true }: { className?: string; withBg?: boolean }) {
  // Sayfada birden çok logo var; ortak kimlik, gizli olanın degradesine bağlanıp logoyu boyasız bırakıyordu
  const grad = useId();
  if (!withBg) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={cn("h-6 w-6", className)} aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={cn("h-10 w-10", className)} aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${grad})`} />
      <path
        d="M32 50.5c-1.2-2-12.5-8.8-16.5-14.8-3.4-5.1-2.6-12 2.3-14.8 4.3-2.6 9.1-1.1 14.2 3.7 5.1-4.8 9.9-6.3 14.2-3.7 4.9 2.8 5.7 9.7 2.3 14.8-4 6-15.3 12.8-16.5 14.8z"
        fill="#fff"
      />
    </svg>
  );
}

/** Logo + yazı birlikte */
export function BrandMark({ className, textClassName }: { className?: string; textClassName?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <HeartLogo className="h-9 w-9 shrink-0" />
      <span className={cn("font-display text-2xl font-bold tracking-tight", textClassName)}>
        İkimiz
      </span>
    </div>
  );
}
