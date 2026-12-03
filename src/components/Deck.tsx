import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowsOutSimple, X } from "@phosphor-icons/react";
import type { Slide } from "../data/cv";

type DeckApi = NonNullable<UseEmblaCarouselType[1]>;

type View = { name: string; slides: Slide[]; index: number };

const EASE = [0.23, 1, 0.32, 1] as const;

/** Opens a project's pictures large. The viewer itself is mounted once, at the page's root. */
export const ZoomContext = createContext<(view: View) => void>(() => {});

const captions = (slides: Slide[]) => slides.map((slide) => slide.caption);

/** The pictures of one project in a row that can be dragged or swiped. A click on one
    (a click, not the end of a drag) opens it large. */
function Deck({
  name,
  slides,
  onSelect,
  onApi,
  onOpen,
}: {
  name: string;
  slides: Slide[];
  onSelect: (index: number) => void;
  onApi: (api: DeckApi | null) => void;
  onOpen: (index: number) => void;
}) {
  const [viewport, api] = useEmblaCarousel({ align: "start", duration: 24 });

  useEffect(() => {
    onApi(api ?? null);
    if (!api) return;
    const report = () => onSelect(api.selectedScrollSnap());
    api.on("select", report);
    api.on("reInit", report);
    return () => {
      api.off("select", report);
      api.off("reInit", report);
    };
    // The callbacks are stable for the life of a deck.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  return (
    <div className="deck" role="group" aria-roledescription="carousel" aria-label={`${name}: pictures`}>
      <div className="deck-viewport" ref={viewport}>
        <div className="deck-track">
          {slides.map((slide, index) => (
            <div
              className="deck-slide"
              key={slide.caption}
              role="group"
              aria-roledescription="slide"
              aria-label={`${slide.caption}, ${index + 1} of ${slides.length}`}
              onClick={() => {
                if (!api || api.clickAllowed()) onOpen(index);
              }}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                width={1600}
                height={1000}
                decoding="async"
                loading="lazy"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A row of names with a marker that slides to the chosen one; the arrow keys move along
    the row. It names a project's pictures, and picks the project the map is read for.
    A row of one shows the name alone. `hot` lights names up without choosing them. */
export function Tabs({
  names,
  index,
  onPick,
  label,
  filter = false,
  hot,
}: {
  names: readonly string[];
  index: number;
  onPick: (index: number) => void;
  label: string;
  filter?: boolean;
  hot?: readonly boolean[];
}) {
  const id = useId();
  const strip = useRef<HTMLDivElement>(null);

  // Keep the chosen name in sight when the row is wider than its place.
  useEffect(() => {
    const row = strip.current;
    const tab = row?.children[index] as HTMLElement | undefined;
    if (!row || !tab) return;
    const left = tab.offsetLeft - 3;
    const right = tab.offsetLeft + tab.offsetWidth + 3;
    if (left < row.scrollLeft) row.scrollTo({ left, behavior: "smooth" });
    else if (right > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right - row.clientWidth, behavior: "smooth" });
  }, [index]);

  if (names.length < 2) return <p className="meta deck-only">{names[0]}</p>;

  return (
    <LayoutGroup id={id}>
      <div
        className="tabs"
        role={filter ? "group" : "tablist"}
        aria-label={label}
        ref={strip}
        onKeyDown={(event) => {
          const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
          const next = index + by;
          if (!by || next < 0 || next >= names.length) return;
          event.preventDefault();
          event.stopPropagation();
          onPick(next);
          (strip.current?.children[next] as HTMLElement | undefined)?.focus();
        }}
      >
        {names.map((name, at) => (
          <button
            type="button"
            role={filter ? undefined : "tab"}
            aria-selected={filter ? undefined : at === index}
            aria-pressed={filter ? at === index : undefined}
            tabIndex={at === index ? 0 : -1}
            className="tab"
            data-on={at === index}
            data-hot={hot?.[at] ? "true" : undefined}
            key={name}
            onClick={() => onPick(at)}
          >
            {at === index && (
              <motion.span
                className="tab-pill"
                layoutId="pill"
                transition={{ type: "spring", duration: 0.35, bounce: 0.12 }}
              />
            )}
            <span>{name}</span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  );
}

/** A project's pictures inside its own card: the deck, then their names and the key
    that opens them large. */
export function Gallery({ name, slides }: { name: string; slides: Slide[] }) {
  const zoom = useContext(ZoomContext);
  const api = useRef<DeckApi | null>(null);
  const [index, setIndex] = useState(0);

  return (
    <div className="gallery">
      <div className="gallery-frame">
        <Deck
          name={name}
          slides={slides}
          onSelect={setIndex}
          onApi={(next) => (api.current = next)}
          onOpen={(at) => zoom({ name, slides, index: at })}
        />
      </div>
      <div className="gallery-bar">
        <Tabs label="Pictures" names={captions(slides)} index={index} onPick={(at) => api.current?.scrollTo(at)} />
        <button
          type="button"
          className="key deck-zoom"
          aria-label="Open larger"
          onClick={() => zoom({ name, slides, index })}
        >
          <ArrowsOutSimple size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** The large view: one picture at a time, with the same names above it. Escape, the
    key or a click outside closes it; the arrow keys step through the pictures. */
export function Viewer({ view, onClose }: { view: View | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (view && !node.open) {
      node.showModal();
      node.querySelector<HTMLElement>(".viewer-close")?.focus();
    } else if (!view && node.open) {
      node.close();
    }
  }, [view]);

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={view ? `${view.name}: pictures` : undefined}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      {view && <ViewerPanel key={`${view.name}-${view.index}`} view={view} onClose={onClose} />}
    </dialog>
  );
}

function ViewerPanel({ view, onClose }: { view: View; onClose: () => void }) {
  const [index, setIndex] = useState(view.index);
  const count = view.slides.length;
  const slide = view.slides[Math.min(index, count - 1)];

  return (
    <motion.div
      className="card viewer-panel"
      initial={{ opacity: 0, transform: "scale(0.97)" }}
      animate={{ opacity: 1, transform: "scale(1)" }}
      transition={{ duration: 0.28, ease: EASE }}
      onKeyDown={(event) => {
        const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (by) setIndex((at) => Math.min(Math.max(at + by, 0), count - 1));
      }}
    >
      <header className="viewer-head">
        <p className="viewer-name">{view.name}</p>
        <Tabs label="Pictures" names={captions(view.slides)} index={index} onPick={setIndex} />
        <button type="button" className="key viewer-close" aria-label="Close" onClick={onClose}>
          <X size={16} weight="bold" aria-hidden="true" />
        </button>
      </header>
      <div className="viewer-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={slide.caption}
            className="viewer-slide"
            src={slide.src}
            alt={slide.alt}
            width={1600}
            height={1000}
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.22, ease: EASE }}
          />
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
