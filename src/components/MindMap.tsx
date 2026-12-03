import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, type Variants } from "motion/react";
import {
  Cloud,
  Database,
  EnvelopeSimple,
  Layout,
  Lightbulb,
  MagnifyingGlass,
  Microphone,
  PhoneCall,
  Plugs,
  RocketLaunch,
  Scan,
  Sparkle,
  Truck,
  type Icon,
} from "@phosphor-icons/react";
import { branches, mapProjects, type Branch, type BranchGlyph, type LeafGlyph, type ProjectId } from "../data/map";
import { marks } from "../data/marks";
import { Tabs } from "./Deck";

// A tool with no logo of its own takes a solid glyph from the page's icon set.
const LEAF_ICON: Record<LeafGlyph, Icon> = {
  scan: Scan,
  search: MagnifyingGlass,
  mic: Microphone,
  truck: Truck,
  call: PhoneCall,
  mail: EnvelopeSimple,
};

const BRANCH_ICON: Record<BranchGlyph, Icon> = {
  interface: Layout,
  data: Database,
  ai: Sparkle,
  cloud: Cloud,
  delivery: RocketLaunch,
  links: Plugs,
};

const EASE = [0.23, 1, 0.32, 1] as const;

const NAMES = ["All", ...mapProjects.map((project) => project.name)];
const nameOf = (id: ProjectId) => mapProjects.find((project) => project.id === id)?.name ?? id;

const board: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, transform: "translateY(10px) scale(0.97)" },
  shown: { opacity: 1, transform: "translateY(0px) scale(1)", transition: { duration: 0.5, ease: EASE } },
};

const fade: Variants = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.5, ease: EASE, delay: 0.55 } },
};

type Line = { key: string; d: string; trunk: boolean };

/** Where a part of the map sits inside the board. Offsets are read instead of the
    drawn box, so a part that is still arriving is measured where it will land. */
function place(node: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let at: HTMLElement | null = node;
  while (at && at !== root) {
    x += at.offsetLeft;
    y += at.offsetTop;
    at = at.offsetParent as HTMLElement | null;
  }
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}

const n = (value: number) => Number(value.toFixed(1));

/** A line that leaves and arrives level, bending in between. */
function sweep(x1: number, y1: number, x2: number, y2: number) {
  const pull = (x2 - x1) * 0.55;
  return `M${n(x1)} ${n(y1)} C${n(x1 + pull)} ${n(y1)} ${n(x2 - pull)} ${n(y2)} ${n(x2)} ${n(y2)}`;
}

function BranchBlock({
  branch,
  chosen,
  onHot,
}: {
  branch: Branch;
  chosen: ProjectId | null;
  onHot: (projects: readonly ProjectId[] | null) => void;
}) {
  const Glyph = BRANCH_ICON[branch.glyph];
  return (
    <motion.section data-m="" className="branch" data-side={branch.side} variants={rise} aria-label={branch.label}>
      <div className="branch-node">
        <span className="key" aria-hidden="true">
          <Glyph size={18} weight="fill" />
        </span>
        <h3>{branch.label}</h3>
      </div>
      <div className="branch-leaves">
        <ul className="twigs" aria-label="Used">
          {branch.used.map((twig) => {
            const Leaf = twig.glyph ? LEAF_ICON[twig.glyph] : null;
            return (
              <li
                className="twig"
                key={twig.label}
                data-off={chosen !== null && !twig.in.includes(chosen)}
                title={twig.in.map(nameOf).join(", ")}
                onPointerEnter={() => onHot(twig.in)}
                onPointerLeave={() => onHot(null)}
              >
                {twig.mark ? (
                  <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d={marks[twig.mark]} />
                  </svg>
                ) : (
                  Leaf && <Leaf className="mark" weight="fill" aria-hidden="true" />
                )}
                {twig.label}
                <span className="twig-count" aria-label={`in ${twig.in.length} of ${mapProjects.length} projects`}>
                  {twig.in.length}
                </span>
              </li>
            );
          })}
        </ul>
        <ul className="lessons" aria-label="Learned">
          {branch.learned.map((lesson) => (
            <li
              className="lesson"
              key={lesson.text}
              data-off={chosen !== null && !lesson.in.includes(chosen)}
              onPointerEnter={() => onHot(lesson.in)}
              onPointerLeave={() => onHot(null)}
            >
              <Lightbulb className="lesson-mark" weight="fill" aria-hidden="true" />
              <p>
                {lesson.text} <span className="meta">{lesson.in.map(nameOf).join(", ")}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </motion.section>
  );
}

/** What was used and learned across the projects, as a map: the projects at the centre,
    six branches around them, and on each branch the tools (with the number of projects
    that use them) and the lessons. Choosing a project leaves only its own leaves lit;
    resting on a leaf lights the projects it comes from. The lines are measured from the
    page, so they follow the layout at any width; on a narrow screen the map folds into
    one column and needs none. */
export function MindMap() {
  const frame = useRef<HTMLDivElement>(null);
  const seen = useInView(frame, { once: true, amount: 0.15 });
  const calm = useReducedMotion();
  const [pick, setPick] = useState(0);
  const [hot, setHot] = useState<readonly ProjectId[] | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const chosen = pick === 0 ? null : mapProjects[pick - 1].id;
  const count = useMemo(
    () =>
      chosen === null
        ? mapProjects.length
        : branches.reduce((sum, branch) => sum + branch.used.filter((twig) => twig.in.includes(chosen)).length, 0),
    [chosen],
  );
  const lit = useMemo(
    () => (hot ? [false, ...mapProjects.map((project) => hot.includes(project.id))] : undefined),
    [hot],
  );

  useEffect(() => {
    const root = frame.current;
    if (!root) return;

    const measure = () => {
      const core = root.querySelector<HTMLElement>(".map-core");
      // Folded into one column there is no centre, and nothing to join.
      if (!core || core.offsetParent === null) {
        setLines([]);
        return;
      }
      const hub = place(core, root);
      const radius = hub.w / 2 + 5;
      const next: Line[] = [];
      root.querySelectorAll<HTMLElement>(".branch").forEach((branch, index) => {
        const right = branch.dataset.side === "right";
        const node = place(branch.querySelector<HTMLElement>(".branch-node")!, root);
        const midY = node.y + node.h / 2;
        // Trunk: from the rim of the centre to the near side of the branch. Each leaves
        // the rim at its own height, so the three on a side do not run as one line.
        const siblings = [...branch.parentElement!.children];
        const lift = (siblings.indexOf(branch) - (siblings.length - 1) / 2) * radius * 0.62;
        const reach = Math.sqrt(radius * radius - lift * lift);
        const fromX = hub.x + hub.w / 2 + (right ? reach : -reach);
        const fromY = hub.y + hub.h / 2 + lift;
        next.push({
          key: `trunk-${index}`,
          trunk: true,
          d: sweep(fromX, fromY, right ? node.x - 6 : node.x + node.w + 6, midY),
        });
        // Twigs: from the far side of the branch to what was used and what was learned.
        branch.querySelectorAll<HTMLElement>(".twigs, .lessons").forEach((block, leaf) => {
          const box = place(block, root);
          next.push({
            key: `leaf-${index}-${leaf}`,
            trunk: false,
            d: right
              ? sweep(node.x + node.w + 5, midY, box.x - 8, box.y + box.h / 2)
              : sweep(node.x - 5, midY, box.x + box.w + 8, box.y + box.h / 2),
          });
        });
      });
      setSize({ w: root.offsetWidth, h: root.offsetHeight });
      setLines(next);
    };

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(root);
    document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, []);

  const left = branches.filter((branch) => branch.side === "left");
  const right = branches.filter((branch) => branch.side === "right");

  return (
    <>
      <div className="map-top">
        <Tabs label="Read the map for one project" names={NAMES} index={pick} onPick={setPick} filter hot={lit} />
        <p className="map-key" aria-hidden="true">
          <span className="twig-count">3</span> projects using it
          <Lightbulb className="lesson-mark" weight="fill" /> learned
        </p>
      </div>

      <motion.div
        ref={frame}
        className="map"
        variants={board}
        initial="hidden"
        animate={seen ? "shown" : "hidden"}
      >
        {size.w > 0 && (
          <svg className="map-lines" viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true" focusable="false">
            {lines.map((line, index) =>
              line.trunk ? (
                <motion.path
                  key={line.key}
                  className="map-line map-line-trunk"
                  d={line.d}
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={seen ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                  transition={
                    calm
                      ? { duration: 0 }
                      : {
                          pathLength: { duration: 0.7, ease: EASE, delay: 0.15 + index * 0.02 },
                          opacity: { duration: 0.1, delay: 0.15 + index * 0.02 },
                        }
                  }
                />
              ) : (
                <motion.path data-m="" key={line.key} className="map-line" d={line.d} variants={fade} />
              ),
            )}
          </svg>
        )}

        <div className="map-side">
          {left.map((branch) => (
            <BranchBlock key={branch.id} branch={branch} chosen={chosen} onHot={setHot} />
          ))}
        </div>

        <motion.div data-m="" className="map-core" variants={rise} aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={chosen ?? "all"}
              initial={{ opacity: 0, transform: "scale(0.94)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              exit={{ opacity: 0, transform: "scale(0.94)", transition: { duration: 0.1, ease: EASE } }}
              transition={{ duration: 0.22, ease: EASE }}
            >
              <strong>{count}</strong>
              <span>{chosen === null ? "projects" : `in ${nameOf(chosen)}`}</span>
            </motion.p>
          </AnimatePresence>
        </motion.div>

        <div className="map-side">
          {right.map((branch) => (
            <BranchBlock key={branch.id} branch={branch} chosen={chosen} onHot={setHot} />
          ))}
        </div>
      </motion.div>
    </>
  );
}
