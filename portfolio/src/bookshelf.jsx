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
import { t, pick } from "./i18n.js";

// Every book shelf lives in the same React root; each zone swaps what it shows.
let root;

const src = (p) => (p && p.startsWith("/assets/") ? new URL(import.meta.env.BASE_URL + p.slice(1), document.baseURI).href : p);
const stars = (n) => (n ? "★".repeat(n) + "☆".repeat(5 - n) : "");

function NoteCover({ book, large }) {
  // Handwritten notes become text that writes itself in, line by line.
  const lines = (pick(book, "quote") || pick(book, "summary")).split(/(?<=[，。？！；.?!;,])/).filter((l) => l.trim());
  return (
    <div className={`cover cover-ink${large ? " large" : ""}`} aria-hidden="true">
      <p>
        {lines.map((l, i) => (
          <span key={i} style={{ "--d": `${i * 0.9}s` }}>{l}</span>
        ))}
      </p>
      <small>— {t("讀書筆記", "Reading note")}</small>
    </div>
  );
}

function Cover({ book, large }) {
  if (book.handwritten && !book.image) return <NoteCover book={book} large={large} />;
  if (!book.image) {
    return (
      <div className={`cover cover-cells${large ? " large" : ""}`} aria-hidden="true">
        <span>{pick(book, "title")}</span>
      </div>
    );
  }
  return (
    <div
      className={`cover${book.handwritten ? " cover-note" : ""}${large ? " large" : ""}`}
      style={{ "--img": `url("${src(book.image)}")` }}
    >
      <img src={src(book.image)} alt={pick(book, "alt") || pick(book, "title")} loading="lazy" />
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
        <DialogHeader title={pick(book, "title")} subtitle={pick(book, "author")} onOpenChange={(open) => !open && onClose()} />
        <div className="book-detail">
          <button className="detail-cover" type="button" onClick={() => book.image && setZoom(true)} aria-label={book.image ? t(`放大：${book.title}`, `Enlarge: ${pick(book, "title")}`) : pick(book, "title")}>
            <Cover book={book} large />
            {book.image && <span className="zoom-hint">{t("點一下放大", "Tap to enlarge")}</span>}
          </button>
          <div className="detail-copy">
            <div className="detail-meta">
              <Badge variant="neutral" label={pick(book, "kicker")} />
              {book.handwritten && <Badge variant="orange" label={t("讀書筆記", "Reading note")} />}
              {book.status === "draft" && <Badge variant="gray" label={t("書評準備中", "Review coming")} />}
            </div>
            {book.rating && <p className="stars" aria-label={t(`${book.rating} 顆星`, `${book.rating} stars`)}>{stars(book.rating)}</p>}
            <dl className="facts">
              {book.translator && (<><dt>{t("譯者", "Translator")}</dt><dd>{pick(book, "translator")}</dd></>)}
              {book.publisher && (<><dt>{t("出版社", "Publisher")}</dt><dd>{pick(book, "publisher")}</dd></>)}
            </dl>
            {book.quote && <Blockquote>{pick(book, "quote")}</Blockquote>}
            {(pick(book, "review") || []).filter((p, i) => !(i === 0 && p === pick(book, "quote"))).map((p, i) => (
              <Text key={i} as="p" className="review-p">{p}</Text>
            ))}
            {book.status === "draft" && (
              <Text as="p" color="secondary">{t("這本書已經讀完，書評還在醞釀中。", "Finished reading; the review is still brewing.")}</Text>
            )}
            <div className="detail-actions">
              {url && <Button label={t("閱讀全文", "Full review (in Chinese)")} variant="primary" href={url} target="_blank" />}
              {books.length > 1 && (
                <>
                  <Button label={t("上一本", "Previous")} variant="secondary" onClick={() => go(-1)} />
                  <Button label={t("下一本", "Next")} variant="secondary" onClick={() => go(1)} />
                </>
              )}
            </div>
          </div>
        </div>
      </Dialog>
      {book.image && (
        <Lightbox isOpen={zoom} onOpenChange={setZoom} media={{ src: src(book.image), alt: pick(book, "alt") || pick(book, "title"), caption: pick(book, "title") }} hasZoom />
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
        title={t("書評準備中", "Reviews coming")}
        description={t("這一區的書還在路上，下一篇也許就是它。", "Books for this shelf are on their way.")}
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
              label={t(`打開《${b.title}》`, `Open ${pick(b, "title")}`)}
              onClick={() => setOpen(i)}
              padding={0}
              className="book-card"
              style={{ "--i": n }}
            >
              <Cover book={b} />
              <div className="card-copy">
                <Text size="sm" color="secondary">{pick(b, "kicker")}</Text>
                <Heading level={3} type="title" maxLines={2}>{pick(b, "title")}</Heading>
                <Text size="sm" color="secondary" maxLines={1}>{pick(b, "author")}</Text>
                <span className="stars" aria-label={t(`${b.rating} 顆星`, `${b.rating} stars`)}>{stars(b.rating)}</span>
                <Text as="p" size="sm" maxLines={2} className="card-line">{pick(b, "summary")}</Text>
              </div>
            </ClickableCard>
          ))}
        </div>
      )}
      {drafts.length > 0 && (
        <section className="drafts" aria-label={t("書評準備中", "Reviews coming")}>
          <p className="drafts-title">{t("今年也讀過 · 書評準備中", "Also read this year · reviews coming")} <b>{drafts.length}</b></p>
          <div className="draft-grid">
            {drafts.map(([b, i], n) => (
              <ClickableCard key={b.title} label={t(`《${b.title}》書評準備中`, `${pick(b, "title")}: review coming`)} onClick={() => setOpen(i)} padding={0} className="draft-card" style={{ "--i": n }}>
                {b.image ? (
                  <img className="draft-thumb" src={src(b.image)} alt="" loading="lazy" />
                ) : (
                  <span className="dot" aria-hidden="true" />
                )}
                <span className="draft-copy">
                  <b>{pick(b, "title")}</b>
                  <small>{pick(b, "author")}</small>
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
