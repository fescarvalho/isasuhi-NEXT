"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const SPLASH_SESSION_KEY = "isa-sushi-splash-seen";

export function SplashScreen() {
  const [show, setShow] = useState(false);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY)) {
        return;
      }
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Se sessionStorage não estiver disponível, exibe normalmente uma vez
    }

    setShow(true);
    const fadeTimer = setTimeout(() => setFade(true), 550);
    const hideTimer = setTimeout(() => setShow(false), 850);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      className={`fixed left-0 top-0 flex h-[100dvh] w-screen items-center justify-center bg-white transition-all duration-300 ${
        fade ? "opacity-0 pointer-events-none -z-10" : "opacity-100 z-[9999]"
      }`}
    >
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="relative flex h-56 w-56 items-center justify-center animate-appear">
          <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-sushi-red border-t-transparent" />
          <Image
            src="/logo-transparente.png"
            alt="Isa Sushi"
            width={180}
            height={180}
            className="object-contain"
            priority
          />
        </div>
      </div>
    </div>
  );
}
