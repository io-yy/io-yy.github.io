import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Theme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral/built";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Lightbox } from "@astryxdesign/core/Lightbox";
import { Badge } from "@astryxdesign/core/Badge";
import { Blockquote } from "@astryxdesign/core/Blockquote";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { categories } from "./content.js";
import { safeUrl } from "./schema.js";

// Every book shelf lives in the same React root; each zone swaps what it shows.
let root;

const src = (p) => (p && p.startsWith("/assets/") ? new URL(import.meta.env.BASE_URL + p.slice(1), document.baseURI).href : p);
const stars = (n) => (n ? "★".repeat(n) + "☆".repeat(5 - n) : "");

function NoteCover({ book, large }) {
  // Handwritten notes become text that writes itself in, line by line.
  const lines = (book.quote || book.summary).split(/(?<=[，。？！；])/).filter(Boolean);
  return (
    <div className={`cover cover-ink${large ? " large" : ""}`} aria-hidden="true">
      <p>
        {lines.map((l, i) => (
          <span key={i} style={{ "--d": `${i * 0.9}s` }}>{l}</span>
        ))}
      </p>
      <small>— 讀書筆記</small>
    </div>
  );
}

function Cover({ book, large }) {
  if (book.handwritten && !book.image) return <NoteCover book={book} large={large} />;
  if (book.status === "draft" || !book.image) {
    return (
      <div className={`cover cover-cells${large ? " large" : ""}`} aria-hidden="true">
        <span>{book.title}</span>
      </div>
    );
  }
  return (
    <div
      className={`cover${book.handwritten ? " cover-note" : ""}${large ? " large" : ""}`}
      style={{ "--img": `url("${src(book.image)}")` }}
    >
      <img src={src(book.image)} alt={book.alt || book.title} loading="lazy" />
    </div>
  );
}

function BookDialog({ books, index, onIndex, onClose }) {
  const [zoom, setZoom] = useState(false);
  const book = books[index];
  if (!book) return null;
  const go = (step) => onIndex((index + step + books.length) % books.length);
  const url = safeUrl(book.url);
  return (
    <>
      <Dialog isOpen onOpenChange={(open) => !open && onClose()} width={760} maxHeight="88vh" className="book-dialog">
        <DialogHeader title={book.title} subtitle={book.author} onOpenChange={(open) => !open && onClose()} />
        <div className="book-detail">
          <button className="detail-cover" type="button" onClick={() => book.image && setZoom(true)} aria-label={book.image ? `放大：${book.alt || book.title}` : book.title}>
            <Cover book={book} large />
            {book.image && <span className="zoom-hint">點一下放大</span>}
          </button>
          <div className="detail-copy">
            <div className="detail-meta">
              <Badge variant="neutral" label={book.kicker} />
              {book.handwritten && <Badge variant="orange" label="讀書筆記" />}
              {book.status === "draft" && <Badge variant="gray" label="書評準備中" />}
            </div>
            {book.rating && <p className="stars" aria-label={`${book.rating} 顆星`}>{stars(book.rating)}</p>}
            <dl className="facts">
              {book.translator && (<><dt>譯者</dt><dd>{book.translator}</dd></>)}
              {book.publisher && (<><dt>出版社</dt><dd>{book.publisher}</dd></>)}
            </dl>
            {book.quote && <Blockquote>{book.quote}</Blockquote>}
            {(book.review || []).filter((p, i) => !(i === 0 && p === book.quote)).map((p, i) => (
              <Text key={i} as="p" className="review-p">{p}</Text>
            ))}
            {book.status === "draft" && (
              <Text as="p" color="secondary">這本書已經讀完，書評還在醞釀中。</Text>
            )}
            <div className="detail-actions">
              {url && <Button label="閱讀全文" variant="primary" href={url} target="_blank" />}
              {books.length > 1 && (
                <>
                  <Button label="上一本" variant="secondary" onClick={() => go(-1)} />
                  <Button label="下一本" variant="secondary" onClick={() => go(1)} />
                </>
              )}
            </div>
          </div>
        </div>
      </Dialog>
      {book.image && (
        <Lightbox isOpen={zoom} onOpenChange={setZoom} media={{ src: src(book.image), alt: book.alt || book.title, caption: book.title }} hasZoom />
      )}
    </>
  );
}

function Shelf({ module }) {
  const [open, setOpen] = useState(-1);
  const books = module.items;
  if (!books.length) {
    return (
      <EmptyState
        className="shelf-empty"
        title="書評準備中"
        description="這一區的書還在路上，下一篇也許就是它。"
        headingLevel={3}
        icon={<span className="cells-icon" aria-hidden="true" />}
      />
    );
  }
  const full = books.map((b, i) => [b, i]).filter(([b]) => b.status !== "draft");
  const drafts = books.map((b, i) => [b, i]).filter(([b]) => b.status === "draft");
  return (
    <>
      {full.length > 0 && (
        <div className="shelf">
          {full.map(([b, i], n) => (
            <ClickableCard
              key={b.id || b.title}
              label={`打開《${b.title}》`}
              onClick={() => setOpen(i)}
              padding={0}
              className="book-card"
              style={{ "--i": n }}
            >
              <Cover book={b} />
              <div className="card-copy">
                <Text size="sm" color="secondary">{b.kicker}</Text>
                <Heading level={3} type="title" maxLines={2}>{b.title}</Heading>
                <Text size="sm" color="secondary" maxLines={1}>{b.author}</Text>
                <span className="stars" aria-label={`${b.rating} 顆星`}>{stars(b.rating)}</span>
                <Text as="p" size="sm" maxLines={2} className="card-line">{b.summary}</Text>
              </div>
            </ClickableCard>
          ))}
        </div>
      )}
      {drafts.length > 0 && (
        <section className="drafts" aria-label="書評準備中">
          <p className="drafts-title">今年也讀過 · 書評準備中 <b>{drafts.length}</b></p>
          <div className="draft-grid">
            {drafts.map(([b, i], n) => (
              <ClickableCard key={b.title} label={`《${b.title}》書評準備中`} onClick={() => setOpen(i)} padding={0} className="draft-card" style={{ "--i": n }}>
                <span className="dot" aria-hidden="true" />
                <span className="draft-copy">
                  <b>{b.title}</b>
                  <small>{b.author}</small>
                </span>
              </ClickableCard>
            ))}
          </div>
        </section>
      )}
      {open >= 0 && <BookDialog books={books} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />}
    </>
  );
}

export function mountShelf(host, id) {
  const module = categories.find((c) => c.id === id);
  if (!module) return;
  if (!root || !host.contains(root.__host)) {
    host.innerHTML = "";
    const el = document.createElement("div");
    el.className = "astryx-host";
    host.append(el);
    root = createRoot(el);
    root.__host = el;
  }
  root.render(
    <Theme theme={neutralTheme}>
      <div className="idunno-ui">
        <Shelf key={id} module={module} />
      </div>
    </Theme>,
  );
}
