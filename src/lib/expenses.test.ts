import { expect, test } from "bun:test";
import { balanceFor, formatMoney, parseAmount } from "./expenses";

const row = (paidById: string, otherId: string, amount: number, split = "yari") => ({ paidById, otherId, amount, split });

test("bakiye iki taraftan bakınca birbirinin tersi", () => {
  const rows = [row("a", "b", 10_000), row("b", "a", 3_000), row("a", "b", 500, "tam")];
  expect(balanceFor(rows, "a", "b")).toBe(5_000 - 1_500 + 500);
  expect(balanceFor(rows, "b", "a")).toBe(-4_000);
});
test("tek kuruş ödeyende kalır", () => {
  expect(balanceFor([row("a", "b", 101)], "a", "b")).toBe(50);
});
test("ödeşme kaydı bakiyeyi sıfırlar", () => {
  const rows = [row("a", "b", 10_001)];
  const owed = balanceFor(rows, "a", "b");
  expect(balanceFor([...rows, row("b", "a", owed, "tam")], "a", "b")).toBe(0);
});
test("eski partnerle olan hesap yeni bakiyeye girmez", () => {
  expect(balanceFor([row("a", "eski", 9_000)], "a", "b")).toBe(0);
});
test("tutar Türkçe yazımla okunur", () => {
  for (const [text, want] of [["250", 25_000], ["250,5", 25_050], ["1.250,50", 125_050], ["1250.50", 125_050], ["1.250", 125_000], ["12.500.000", null], [" 80 ₺", 8_000]] as const) {
    expect(parseAmount(text)).toBe(want);
  }
  for (const bad of ["", "0", "-5", "abc", "1,2,3", "5,555", "1e3"]) expect(parseAmount(bad)).toBeNull();
});
test("para yazımı", () => {
  expect(formatMoney(125_050)).toBe("1.250,50 ₺");
  expect(formatMoney(8_000)).toBe("80 ₺");
});
