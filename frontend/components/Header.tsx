import Link from "next/link";

export default function Header() {
  return (
    <header className="top shell">
      <Link href="/" className="brand" aria-label="Zumbi — início">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-punho.png" alt="" className="brand-mark" width={16} height={22} />
        zumbi
      </Link>
      <nav className="nav" aria-label="Navegação">
        <Link href="/busca?q=racismo">Acervo</Link>
        <Link href="/sobre">Sobre</Link>
      </nav>
    </header>
  );
}
