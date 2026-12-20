"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function CertificatesRedirectPage() {
  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    window.location.replace(`${base}/#certificates`);
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f4f0] px-6 text-center text-[#171412]">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#ff4829]">
        Redirecting
      </p>
      <h1 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em]">
        Certificates are now on the main page.
      </h1>
      <Link
        href="/#certificates"
        className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[#171412] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#f6f4f0] transition hover:bg-[#ff4829]"
      >
        Open Certificates Section
      </Link>
    </main>
  );
}
