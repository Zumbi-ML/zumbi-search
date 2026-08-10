"use client";

import { useState } from "react";
import type { Article } from "@/lib/types";
import { Highlight } from "@/components/Highlight";
import { formatDate } from "@/lib/format";
import EntityTags from "./EntityTags";

export default function ResultCard({
  article,
  term,
  onOpen,
}: {
  article: Article;
  term: string;
  onOpen: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className="item"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen();
      }}
    >
      <h2 onClick={onOpen}>
        <Highlight text={article.title} term={term} />
      </h2>
      <div className="meta">
        <span className="source">{article.siteName}</span> ·{" "}
        {formatDate(article.publishedTime)}
      </div>
      <p className={"snippet" + (expanded ? " expanded" : "")}>
        <Highlight text={article.content} term={term} />
      </p>
      <button
        className="more"
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        {expanded ? "[–]" : "[+]"}
      </button>
      <EntityTags entities={article.entities} limit={6} />
      <div className="item-foot">
        <a
          className="source-link"
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Abrir fonte ↗
        </a>
      </div>
    </article>
  );
}
