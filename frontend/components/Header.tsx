"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const isHome = usePathname() === "/";

  return (
    <header className="top shell">
      {/* Na home o logo grande é o herói (estilo Google) — o wordmark do header some. */}
      {isHome ? (
        <span aria-hidden="true" />
      ) : (
        <Link href="/" className="brand" aria-label="Zumbi — início">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-punho-escuro.png" alt="" className="brand-mark" width={16} height={22} />
          zumbi
        </Link>
      )}
      <nav className="nav" aria-label="Navegação">
        <Link href="/busca?q=racismo">Acervo</Link>
        <Link href="/sobre">Sobre</Link>
      </nav>
    </header>
  );
}
