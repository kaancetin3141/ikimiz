"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { AuthScreen } from "@/components/ikimiz/auth-screen";
import { PairScreen } from "@/components/ikimiz/pair-screen";
import { AppShell } from "@/components/ikimiz/app-shell";
import { HeartLogo } from "@/components/ikimiz/heart-logo";
import { useIkimizStore } from "@/lib/store";

function Splash() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-gradient-to-b from-rose-50 to-background dark:from-rose-950/30 dark:to-background">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <HeartLogo className="h-16 w-16" />
      </motion.div>
      <div className="text-center">
        <p className="font-display text-3xl font-bold">İkimiz</p>
        <p className="text-sm text-muted-foreground mt-1">İkinizin ortak alanı</p>
      </div>
    </div>
  );
}

function AppRoot() {
  const { bootstrapped, couple, bootstrap } = useIkimizStore();

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (!bootstrapped || bootstrapped === undefined) return <Splash />;
  if (!couple) return <PairScreen />;
  return <AppShell />;
}

export default function Home() {
  const { status } = useSession();
  const reset = useIkimizStore((s) => s.reset);

  useEffect(() => {
    if (status === "unauthenticated") {
      reset();
    }
  }, [status, reset]);

  if (status === "loading") return <Splash />;
  if (status === "unauthenticated") return <AuthScreen />;
  return <AppRoot />;
}
