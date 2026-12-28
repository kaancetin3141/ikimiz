"use client";

import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";

const KEY = "ikimiz_device";

/** Bu cihazın rastgele kimliği: canlı konumu yalnızca paylaşımın açıldığı cihaz gönderir. */
export function deviceId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, id);
  }
  return id;
}

export async function setLive(on: boolean): Promise<void> {
  await api("/api/presence", { method: "PATCH", body: JSON.stringify({ liveDevice: on ? deviceId() : null }) });
  await useIkimizStore.getState().refreshLocation();
}
