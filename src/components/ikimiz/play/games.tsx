"use client";

// İki telefondan oynanan oyunların tanımları: kural, tahta, seçenek

import type { ReactNode } from "react";
import type { ArtName } from "@/lib/art/art";
import { AUCTIONS, DATE_LEVELS } from "@/lib/content/play-content";
import { GUESS_PACKS } from "@/lib/content/games-more";
import { PLAY_GAMES } from "@/lib/play/registry";
import type { GameDef } from "@/lib/play/types";
import { BatakBoard } from "./board-batak";
import { OkeyBoard } from "./board-okey";
import { KingBoard } from "./boards-four";
import { KaleBoard } from "./boards-kale";
import { DominoBoard, GemiBoard, MuzayedeBoard, PistiBoard, SekerBoard, TavlaBoard } from "./boards-two";
import { KekleBoard, TahminBoard, YaziBoard } from "./boards-words";
import { type BoardProps, type Mode, type OptGroup, PlayTable } from "./play-table";

export interface PlayMenuItem {
  key: string;
  art: ArtName;
  desc: string;
  rules: string[];
  modes: Mode[];
  opts?: OptGroup[];
  secret?: boolean;
  section: "Masa Oyunları" | "Partnerinle Düello";
  // Her tahta kendi görünüm tipini bekler; eşleşme oyun kimliğiyle sağlanır
   
  board: (p: BoardProps<any, any>) => ReactNode;
}

const ALL: Mode[] = ["online", "yerel", "bot"];

export const PLAY_MENU: PlayMenuItem[] = [
  { key: "gemi", art: "gemi", section: "Masa Oyunları", desc: "Filonu gizle, partnerinin gemilerini bul ve batır.", rules: ["Gemilerini diz, sırayla ateş edin.", "İsabet ettirirsen bir atış daha yaparsın.", "Bütün gemileri batıran kazanır."], modes: ALL, secret: true, board: (p) => <GemiBoard {...p} /> },
  { key: "tavla", art: "tavla", section: "Masa Oyunları", desc: "Klasik tavla: kır, kapı al, önce toplayan kazansın.", rules: ["Zar at, taşlarını kendi evine taşı.", "Tek kalan taşı kırabilirsin.", "On beş taşını önce toplayan kazanır."], modes: ALL, board: (p) => <TavlaBoard {...p} /> },
  { key: "okey", art: "istaka", section: "Masa Oyunları", desc: "Dört kişilik masa: ikiniz ve iki bot. Üç el.", rules: ["Her tur bir taş çek, bir taş at.", "101 puanlık perle ya da 5 çiftle el açılır.", "Üç elin sonunda en düşük puan kazanır."], modes: ALL, secret: true, board: (p) => <OkeyBoard {...p} /> },
  { key: "batak", art: "iskambil", section: "Masa Oyunları", desc: "Aynı takımdasınız: ihaleyi alın, iki botu yenin.", rules: ["Kaç el alacağınızı söyleyin, kozu seçin.", "Renge uy, uyamıyorsan koz at.", "Beş elin sonunda çok puan kazanır."], modes: ALL, secret: true, board: (p) => <BatakBoard {...p} /> },
  { key: "king", art: "tac", section: "Masa Oyunları", desc: "Her el başka bir ceza: Rıfkı'yı alan yanar.", rules: ["Sırası gelen elin oyununu seçer.", "Cezalarda el almamaya çalış.", "Koz elinde aldığın her el artı puandır."], modes: ALL, secret: true, board: (p) => <KingBoard {...p} /> },
  { key: "pisti", art: "iskambil", section: "Masa Oyunları", desc: "Tek kart varken yakala, pişti yap.", rules: ["Yerdeki kartla aynı sayıyı at, yeri al.", "Vale her şeyi alır.", "Yerde tek kart varken alırsan pişti olur."], modes: ALL, secret: true, board: (p) => <PistiBoard {...p} /> },
  { key: "domino", art: "domino", section: "Masa Oyunları", desc: "Uçları eşleştir, elini önce bitir.", rules: ["Uçlardan birine uyan taşı koy.", "Uyan taşın yoksa yerden çek.", "Elini bitiren rakibinin puanını alır."], modes: ALL, secret: true, board: (p) => <DominoBoard {...p} /> },
  { key: "seker", art: "seker", section: "Partnerinle Düello", desc: "Aynı tahtada sırayla şeker patlatın.", rules: ["İki şekeri değiştir, üçlü yap.", "Dört ve üstü eşleşme enerji verir.", "Enerjiyle patlat ya da rakibini dondur."], modes: ALL, board: (p) => <SekerBoard {...p} /> },
  { key: "kale", art: "kale", section: "Partnerinle Düello", desc: "Taş çağından geleceğe: ordunu kur, kaleyi yık.", rules: ["Altınla asker çıkar, kuleni güçlendir.", "Deneyimin dolunca çağ atla.", "Karşı kaleyi yıkan kazanır."], modes: ["online", "bot"], board: (p) => <KaleBoard {...p} /> },
  { key: "muzayede", art: "cekic", section: "Partnerinle Düello", desc: "Paranı iyi yönet, daha değerli sepeti kur.", rules: ["Her madde için sırayla artırın.", "Değerler oyun bitince açılır.", "Toplam değeri yüksek olan kazanır."], modes: ALL, opts: [{ key: "paket", label: "Konu", items: AUCTIONS }], board: (p) => <MuzayedeBoard {...p} /> },
  { key: "secer", art: "yuz-dusunen", section: "Partnerinle Düello", desc: "Biri seçer, diğeri tahmin eder. Ne kadar tanıyorsun?", rules: ["Sırası gelen kendi cevabını seçer.", "Diğeri onun cevabını tahmin eder.", "Her doğru 100 puan."], modes: ["online", "yerel"], secret: true, opts: [{ key: "paket", label: "Konu", items: [{ id: "hepsi", title: "Karışık" }, ...GUESS_PACKS] }, { key: "uzunluk", label: "Uzunluk", items: [{ id: "kisa", title: "10 soru" }, { id: "uzun", title: "20 soru" }] }], board: (p) => <TahminBoard {...p} /> },
  { key: "date-oyunu", art: "kalpler", section: "Partnerinle Düello", desc: "Buluşmada oynanacak sorular, üç seviye.", rules: ["Cevabını gizlice seç.", "Partnerin seni tahmin etsin.", "Her doğru 200 puan."], modes: ["online", "yerel"], secret: true, opts: [{ key: "paket", label: "Seviye", items: DATE_LEVELS }], board: (p) => <TahminBoard {...p} /> },
  { key: "kac-para", art: "para", section: "Partnerinle Düello", desc: "Bunu kaç paraya yapardı? Fiyatını tahmin et.", rules: ["Her soruda biri fiyatını seçer.", "Diğeri o fiyatı tahmin eder."], modes: ["online", "yerel"], secret: true, board: (p) => <TahminBoard {...p} /> },
  { key: "kekle", art: "maske", section: "Partnerinle Düello", desc: "İnandırıcı bir yalan uydur, partnerini kandır.", rules: ["Soruya sahte bir cevap uydur.", "Sonra gerçek cevabı bulmaya çalış.", "Doğruyu bulmak 1, kandırmak 2 puan."], modes: ALL, secret: true, board: (p) => <KekleBoard {...p} /> },
  { key: "itiraz", art: "itiraz", section: "Partnerinle Düello", desc: "Konuya uyan her şeyi yaz, uymayana itiraz et.", rules: ["Süre bitene kadar konuya uyan şeyler yaz.", "Partnerinin listesine itiraz edebilirsin.", "Kabul edilen her yazı 1 puan."], modes: ["online"], opts: [{ key: "sure", label: "Süre", items: [{ id: "60", title: "60 saniye" }, { id: "45", title: "45 saniye" }, { id: "90", title: "90 saniye" }] }], board: (p) => <YaziBoard {...p} /> },
  { key: "isim-sehir", art: "sehir", section: "Partnerinle Düello", desc: "Dört harf, altı sütun. Biten diğerini sıkıştırır.", rules: ["Harfle başlayan kelimeleri yaz.", "İlk bitirince diğerine 10 saniye kalır.", "Tek 15, farklı 10, aynı kelime 5 puan."], modes: ["online"], board: (p) => <YaziBoard {...p} /> },
];

export function PlayGame({ id, onBack }: { id: string; onBack: () => void }) {
  const m = PLAY_MENU.find((x) => x.key === id)!;
  return <PlayTable def={PLAY_GAMES[id] as GameDef} art={m.art} desc={m.desc} rules={m.rules} modes={m.modes} opts={m.opts} secret={m.secret} board={m.board} onBack={onBack} />;
}
