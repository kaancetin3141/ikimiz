"use client";

import { MessagesSquare, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";

export type Back = { onBack: () => void };

export function useShare() {
  const { toast } = useToast();
  return async (text: string, url?: string) => {
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(url ?? text);
        toast({ title: url ? "Bağlantı kopyalandı" : "Kopyalandı" });
      }
    } catch (err) {
      if (!(err instanceof Error && err.name === "AbortError")) toast({ title: "Paylaşılamadı", description: url, variant: "destructive" });
    }
  };
}

/** Sonucu partnerle sohbette ya da dışarıda paylaş */
export function ShareRow({ text }: { text: string }) {
  const { toast } = useToast();
  const share = useShare();
  const { couple, partnerName } = useIkimizStore();
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {couple?.partner && (
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            try {
              await api("/api/chat", { method: "POST", body: JSON.stringify({ kind: "text", text }) });
              toast({ title: `${partnerName()} sohbette görecek` });
            } catch (err) {
              toast({ title: err instanceof Error ? err.message : "Gönderilemedi", variant: "destructive" });
            }
          }}
        >
          <MessagesSquare className="h-4 w-4" />
          Sohbete gönder
        </Button>
      )}
      <Button variant="outline" size="sm" onClick={() => void share(text)}>
        <Share2 className="h-4 w-4" />
        Paylaş
      </Button>
    </div>
  );
}
