import Link from "next/link";

export default function Header() {
  return (
    <header className="top shell">
      <Link href="/" className="brand" aria-label="Zumbi — início">
        <i>‹</i> zumbi
      </Link>
      <nav className="nav" aria-label="Navegação">
        <Link href="/busca?q=racismo">Acervo</Link>
        <Link href="/sobre">Sobre</Link>
      </nav>
    </header>
  );
}
