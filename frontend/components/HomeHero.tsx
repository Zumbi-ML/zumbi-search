"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import SearchBar from "./SearchBar";

const EXAMPLES = [
  "racismo",
  "cotas raciais",
  "George Floyd",
  "Marielle Franco",
  "Black Lives Matter",
  "caso Carrefour",
];

export default function HomeHero() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <section className="home">
      <div className="hero fade">
        <h1 className="home-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-zumbi-escuro.png" alt="Zumbi" />
        </h1>
        <p className="home-tagline">A população negra na imprensa brasileira</p>

        <SearchBar autoFocus />

        <div className="examples">
          <button
            type="button"
            className="ex-toggle"
            aria-expanded={open}
            aria-controls="ex-list"
            onClick={() => setOpen((o) => !o)}
          >
            Exemplos de busca <span className="car">▾</span>
          </button>
          {open && (
            <div className="ex-list" id="ex-list">
              {EXAMPLES.map((x) => (
                <button
                  key={x}
                  type="button"
                  onClick={() => router.push(`/busca?q=${encodeURIComponent(x)}`)}
                >
                  {x}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="archive-note">5.389 matérias&nbsp;&nbsp;·&nbsp;&nbsp;2011—2022</p>
      </div>
    </section>
  );
}
