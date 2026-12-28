"use client";

import { signOut } from "next-auth/react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export function DeleteAccountButton({ className }: { className?: string }) {
  const { toast } = useToast();

  async function deleteAccount() {
    try {
      await api("/api/account", { method: "DELETE" });
    } catch (err) {
      toast({
        title: "Hesap silinemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
      return;
    }
    await signOut({ callbackUrl: "/" });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className={className}>
          <Trash2 className="h-4 w-4" />
          Hesabımı Sil
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hesabını silmek istiyor musun?</AlertDialogTitle>
          <AlertDialogDescription>
            Hesabın, yazdığın mesajlar ve notlar, eklediğin anılar ve fotoğraflar kalıcı olarak silinir. Partnerin
            varsa onun ekledikleri ve ortak listeleriniz onda kalır. Bu işlem geri alınamaz.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction onClick={deleteAccount}>Hesabımı Sil</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
