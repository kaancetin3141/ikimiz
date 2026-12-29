// Ortak harcama hesapları. Tutarlar kuruş (tam sayı) tutulur; ondalık yuvarlama hatası birikmez.

export const EXPENSE_CATEGORIES = ["yemek", "market", "ev", "eglence", "ulasim", "seyahat", "hediye", "diger"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
/** Ödeşme kaydı: borçlu kişinin yaptığı ödeme. Harcama toplamlarına girmez. */
export const SETTLEMENT = "odesme";

export const MAX_AMOUNT = 1_000_000_00;

interface ExpenseRow {
  amount: number;
  paidById: string;
  otherId: string;
  // "yari": ikiye bölünür, "tam": tamamı diğer kişi adına ödenmiştir
  split: string;
}

/** Diğer kişinin payı. Tek kalan kuruş ödeyene yazılır. */
export const otherShare = (e: ExpenseRow) => (e.split === "tam" ? e.amount : Math.floor(e.amount / 2));

/** Artı: partner sana borçlu. Eksi: sen partnere borçlusun. Başka eşleşmelerin kayıtları sayılmaz. */
export function balanceFor(rows: ExpenseRow[], meId: string, partnerId: string): number {
  let sum = 0;
  for (const e of rows) {
    if (e.paidById === meId && e.otherId === partnerId) sum += otherShare(e);
    else if (e.paidById === partnerId && e.otherId === meId) sum -= otherShare(e);
  }
  return sum;
}

/** "1.250,50", "1250.5", "80" -> kuruş. Anlaşılmayan ya da sıfır tutar null. */
export function parseAmount(text: string): number | null {
  const s = text.replace(/[\s₺]/g, "");
  // Virgül varsa ondalık odur; yoksa ardında üç hane bulunan noktalar binlik ayırıcıdır
  const plain = s.includes(",")
    ? s.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(s)
      ? s.replace(/\./g, "")
      : s;
  if (!/^\d+(\.\d{1,2})?$/.test(plain)) return null;
  const [lira, kurus = ""] = plain.split(".");
  const total = Number(lira) * 100 + Number(kurus.padEnd(2, "0"));
  return total > 0 && total <= MAX_AMOUNT ? total : null;
}

export const formatMoney = (kurus: number) =>
  `${(kurus / 100).toLocaleString("tr-TR", { minimumFractionDigits: kurus % 100 ? 2 : 0, maximumFractionDigits: 2 })} ₺`;
