/** Sunucu açılışında özel gün hatırlatmalarını başlatır (derleme sırasında değil). */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { startScheduler } = await import("@/lib/scheduler");
  startScheduler();
}
