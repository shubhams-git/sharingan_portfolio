"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const SplashScreen = dynamic(
  () => import("@/components/splash/SplashScreen"),
  { ssr: false }
);

export default function Home() {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <>
      {!splashDone && (
        <SplashScreen onComplete={() => setSplashDone(true)} />
      )}

      {splashDone && (
        <main className="min-h-screen flex flex-col items-center justify-center px-8">
          <h1 className="text-5xl font-bold tracking-tight text-[#e8e0e0] mb-4">
            Shubham Sharma
          </h1>
          <p className="text-lg text-[#cc1a1a] tracking-widest uppercase">
            Full-Stack Developer
          </p>
        </main>
      )}
    </>
  );
}
