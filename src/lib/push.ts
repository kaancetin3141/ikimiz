import webpush from "web-push";
import { db } from "@/lib/db";
import type { SessionUser } from "@/lib/session-user";
import type { ViewKey } from "@/lib/app-types";

export interface PushPayload {
  title: string;
  body: string;
  // Aynı etiketli yeni bildirim eskisinin yerine geçer
  tag: string;
  // Dokununca açılacak bölüm
  view: ViewKey;
}

interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

const KEY_NAME = "vapid";

/** Bildirim anahtarları: .env'de varsa o, yoksa sunucu bir kez üretip veritabanında saklar. */
async function vapidKeys(): Promise<VapidKeys> {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey } = process.env;
  if (publicKey && privateKey) return { publicKey, privateKey };
  const saved = await db.appSetting.findUnique({ where: { key: KEY_NAME } });
  if (saved) return JSON.parse(saved.value) as VapidKeys;
  // Aynı anda iki istek üretirse ilk yazılan geçerlidir
  const row = await db.appSetting.upsert({
    where: { key: KEY_NAME },
    create: { key: KEY_NAME, value: JSON.stringify(webpush.generateVAPIDKeys()) },
    update: {},
  });
  return JSON.parse(row.value) as VapidKeys;
}

export async function getPushPublicKey(): Promise<string> {
  return (await vapidKeys()).publicKey;
}

/** Kişinin bütün cihazlarına gönderir; kaç cihaza ulaştığını döndürür. */
export async function sendPush(userId: string, payload: PushPayload): Promise<number> {
  const endpoints = await db.pushEndpoint.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  if (endpoints.length === 0) return 0;

  const keys = await vapidKeys();
  const results = await Promise.all(
    endpoints.map(async (ep) => {
      try {
        await webpush.sendNotification(
          { endpoint: ep.endpoint, keys: { p256dh: ep.p256dh, auth: ep.auth } },
          JSON.stringify(payload),
          {
            TTL: 86_400,
            urgency: "high",
            timeout: 10_000,
            vapidDetails: { subject: process.env.VAPID_CONTACT || "https://ikimiz.gncinc.online", ...keys },
          }
        );
        return 1;
      } catch (err) {
        const { statusCode, body } = err as { statusCode?: number; body?: string };
        if (statusCode === 404 || statusCode === 410) {
          // Cihaz aboneliği kaldırmış
          await db.pushEndpoint.deleteMany({ where: { id: ep.id } });
        } else {
          console.error(
            `[push] gönderilemedi (${new URL(ep.endpoint).host}, HTTP ${statusCode ?? "yok"}):`,
            body?.trim() || (err as Error).message
          );
        }
        return 0;
      }
    })
  );
  return results.reduce<number>((a, b) => a + b, 0);
}

/** Partnere bildirim gönderir. İsteği bekletmez, hatası mesajın kaydını bozmaz. */
export function notifyPartner(user: SessionUser, payload: PushPayload): void {
  const partner = user.couple?.members.find((m) => m.id !== user.id);
  if (!partner) return;
  void sendPush(partner.id, payload).catch((err) => console.error("[push]", err));
}
