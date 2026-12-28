import { ART, type ArtName } from "@/lib/art/art";
import { cn } from "@/lib/utils";

/** Uygulamanın kendi çizimi. Varsayılan boyu yazı boyudur (1em); className ile değişir. */
export function Art({ name, className, title }: { name: ArtName | undefined; className?: string; title?: string }) {
  if (!name) return null;
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("inline-block h-[1em] w-[1em] shrink-0 align-[-0.125em]", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      // İçerik yalnızca kendi sabit çizimlerimizden gelir
      dangerouslySetInnerHTML={{ __html: ART[name] }}
    />
  );
}
