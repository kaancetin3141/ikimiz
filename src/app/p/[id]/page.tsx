import type { Metadata } from "next";
import { PublicPage } from "@/components/ikimiz/discover/public-page";

// Bağlantıyı bilen açar; arama motorlarına girmez
export const metadata: Metadata = { title: "İkimiz'den sana bir davet", description: "Aç, bir iz bırak.", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PublicPage id={(await params).id} />;
}
