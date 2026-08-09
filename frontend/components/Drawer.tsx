"use client";

import { useEffect, useRef } from "react";
import type { Article } from "@/lib/types";
import { Highlight } from "@/components/Highlight";
import { formatDate } from "@/lib/format";
import EntityTags from "./EntityTags";

export default function Drawer({
  article,
  term,
  onClose,
}: {
  article: Article | null;
  term: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = article !== null;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div className={"scrim" + (open ? " on" : "")} onClick={onClose} />
      <aside
        className={"drawer" + (open ? " on" : "")}
        aria-label="Detalhe da matéria"
        aria-hidden={!open}
      >
        {article && (
          <>
            <div className="drawer-head">
              <div className="meta">
                {article.siteName} · {formatDate(article.publishedTime)}
              </div>
              <button
                ref={closeRef}
                className="close"
                aria-label="Fechar"
                onClick={onClose}
              >
                ×
              </button>
            </div>
            <div className="drawer-body">
              <h2>{article.title}</h2>
              <div className="drawer-text">
                <p>
                  <Highlight text={article.content} term={term} />
                </p>
              </div>
              <div className="match">
                <b>Correspondência</b> — “{term || "—"}” no título ou trecho
              </div>
              <div className="label">Entidades reconhecidas</div>
              <EntityTags entities={article.entities} />
            </div>
            <div className="drawer-foot">
              <a
                className="primary"
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ler em {article.siteName} ↗
              </a>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
