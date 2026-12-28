"use client";

import { signOut } from "next-auth/react";
import { setLive, deviceId } from "@/lib/live-device";
import { releasePush } from "@/lib/push-client";
import { useIkimizStore } from "@/lib/store";

/** Çıkış: bu cihaz bildirim almayı ve canlı konum göndermeyi bırakır. */
export async function leaveApp(): Promise<void> {
  const liveHere = useIkimizStore.getState().location?.settings.liveDevice === deviceId();
  await Promise.all([releasePush(), liveHere ? setLive(false).catch(() => {}) : null]);
  await signOut({ callbackUrl: "/" });
}
