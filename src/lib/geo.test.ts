import { expect, test } from "bun:test";
import { speedKmh, speedLabel, type Fix } from "./geo";
import { isPushEndpoint } from "./push-hosts";

const fix = (o: Partial<Fix>): Fix => ({ lat: 41, lng: 29, accuracy: 10, at: 0, speed: null, ...o });

test("telefonun verdiği hız km/sa'e çevrilir", () => {
  expect(speedKmh(null, fix({ speed: 10 }))).toBe(36);
});
test("telefon hız vermezse iki konumdan hesaplanır", () => {
  // 0,001 derece enlem ≈ 111 m; 10 saniyede ≈ 40 km/sa
  expect(speedKmh(fix({}), fix({ lat: 41.001, at: 10_000 }))).toBeCloseTo(40, 0);
});
test("GPS oynaması hız sayılmaz, güvenilmez konumdan hız çıkarılmaz", () => {
  expect(speedKmh(fix({}), fix({ lat: 41.00005, at: 10_000 }))).toBe(0);
  expect(speedKmh(fix({ accuracy: 900 }), fix({ lat: 41.01, at: 10_000 }))).toBeNull();
  expect(speedKmh(null, fix({}))).toBeNull();
  expect(speedLabel(1.2)).toBe("Duruyor");
});
test("yalnızca gerçek bildirim sunucularına izin verilir", () => {
  expect(isPushEndpoint("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
  expect(isPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
  expect(isPushEndpoint("https://127.0.0.1:3001/")).toBe(false);
  expect(isPushEndpoint("https://evilpush.apple.com.example.com/")).toBe(false);
  expect(isPushEndpoint("http://fcm.googleapis.com/x")).toBe(false);
});
