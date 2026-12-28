"use client";

import { api } from "@/lib/api";

// Bu cihazın telefon bildirimi aboneliği.

export type PushState = "unsupported" | "ios-install" | "blocked" | "off" | "on";

const isIos = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function keyBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
}

async function currentSubscription(): Promise<PushSubscription | null> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return (await reg?.pushManager.getSubscription()) ?? null;
}

async function forget(sub: PushSubscription): Promise<void> {
  await api(`/api/push?endpoint=${encodeURIComponent(sub.endpoint)}`, { method: "DELETE" }).catch(() => {});
}

/** Aboneliği sunucunun güncel anahtarıyla kurar ve bu hesaba kaydeder. */
async function register(reg: ServiceWorkerRegistration): Promise<void> {
  const { publicKey } = await api<{ publicKey: string }>("/api/push");
  const key = keyBytes(publicKey);
  let sub = await reg.pushManager.getSubscription();
  const current = sub?.options.applicationServerKey;
  if (sub && current && String(new Uint8Array(current)) !== String(key)) {
    // Sunucu anahtarı değişmiş: eski abonelikle bildirim gelmez
    await forget(sub);
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api("/api/push", { method: "POST", body: JSON.stringify(sub.toJSON()) });
}

/** Cihazın gerçek durumu; açık olan aboneliği sunucuyla eşitler, yeni izin istemez. */
export async function syncPush(): Promise<PushState> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    return isIos() ? "ios-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg || Notification.permission !== "granted" || !(await currentSubscription())) return "off";
  try {
    await register(reg);
    return "on";
  } catch {
    // Geçici ağ hatası: abonelik duruyorsa açık say, sonraki açılışta yeniden eşitlenir
    return (await currentSubscription()) ? "on" : "off";
  }
}

export async function enablePush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "blocked" : "off";
  await navigator.serviceWorker.register("/sw.js");
  await register(await navigator.serviceWorker.ready);
  return "on";
}

export async function disablePush(): Promise<void> {
  const sub = await currentSubscription();
  if (!sub) return;
  await forget(sub);
  await sub.unsubscribe();
}

/** Çıkışta: cihaz bu hesabın bildirimlerini almayı bırakır, tekrar girişte bağlanır. */
export async function releasePush(): Promise<void> {
  const sub = await currentSubscription().catch(() => null);
  if (sub) await forget(sub);
}
