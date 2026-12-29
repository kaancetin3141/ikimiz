"use client";

import { useState } from "react";
import { Art } from "@/components/ikimiz/art/art";
import { Burc2027Page, GrupBurcPage, KaderPage, RuyaPage, TarotPage } from "@/components/ikimiz/discover/fal";
import { ProgramsPage } from "@/components/ikimiz/discover/programs";
import { PAGES, PollsPage, SharePage, SuggestPage } from "@/components/ikimiz/discover/social";
import { SurprisePage } from "@/components/ikimiz/discover/surprises";
import { TestsPage } from "@/components/ikimiz/discover/tests";
import type { ArtName } from "@/lib/art/art";
import type { PageKind } from "@/lib/shared-page";

interface Item {
  title: string;
  art: ArtName;
  desc: string;
  Page: React.ComponentType<{ onBack: () => void }>;
}
const shared = (kind: PageKind): Item => ({ ...PAGES[kind], Page: (p) => <SharePage kind={kind} {...p} /> });

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "Birlikte ilerleyin",
    items: [{ title: "Programlar", art: "filiz", desc: "5-7 günlük rehberli adımlar", Page: ProgramsPage }],
  },
  {
    title: "Partnerine sürpriz",
    items: [
      { title: "Aşk Kavanozu", art: "kavanoz", desc: "Her gün açılan bir not", Page: (p) => <SurprisePage kind="kavanoz" {...p} /> },
      { title: "Kediyi Kurtar", art: "kedi-kafes", desc: "Seni tanıyorsa kafes açılır", Page: (p) => <SurprisePage kind="kedi" {...p} /> },
      { title: "Hatırlıyor musun?", art: "mektup", desc: "Fotoğraflı anı testi", Page: (p) => <SurprisePage kind="hatira" {...p} /> },
      { title: "Ne Yapsak?", art: "biletler", desc: "Film, dizi, etkinlik, evde date", Page: SuggestPage },
    ],
  },
  {
    title: "Testler ve anketler",
    items: [
      { title: "Testler", art: "test", desc: "Aşk, kıskançlık, mantık ve fazlası", Page: TestsPage },
      { title: "Anketler", art: "anket", desc: "Herkes ne diyor, partnerin ne diyor?", Page: PollsPage },
    ],
  },
  {
    title: "Fal ve yıldızlar",
    items: [
      { title: "Tarot", art: "tarot", desc: "78 kart, üç açılım", Page: TarotPage },
      { title: "Rüya Yorumu", art: "ruya", desc: "Rüyanı yaz, sembolleri bul", Page: RuyaPage },
      { title: "Kader Matrisi", art: "matris", desc: "Doğum tarihinden harita", Page: KaderPage },
      { title: "2027 Burçlar", art: "galaksi", desc: "On iki burç için yıl yorumu", Page: Burc2027Page },
      { title: "Grubun Burç Uyumu", art: "aile", desc: "Kim kiminle uyumlu?", Page: GrupBurcPage },
    ],
  },
  { title: "Arkadaşlarınla", items: (["agac", "pasta", "yil", "enler", "test"] as const).map(shared) },
];

export function DiscoverView() {
  const [open, setOpen] = useState<Item | null>(null);
  if (open) return <open.Page onBack={() => setOpen(null)} />;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Keşfet</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sürprizler, testler, fal ve arkadaşlarınla paylaşacakların.</p>
      </div>
      {SECTIONS.map((s) => (
        <section key={s.title} className="space-y-3">
          <h2 className="font-display text-lg font-bold">{s.title}</h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {s.items.map((i) => (
              <button key={i.title} onClick={() => setOpen(i)} className="flex flex-col rounded-2xl border bg-card p-4 text-left transition-colors hover:border-primary/40">
                <Art name={i.art} className="h-14 w-14" />
                <span className="mt-2.5 font-semibold leading-tight">{i.title}</span>
                <span className="mt-1 text-xs leading-relaxed text-muted-foreground">{i.desc}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
