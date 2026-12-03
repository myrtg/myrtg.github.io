import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  motionValue,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Browsers,
  Buildings,
  DoorOpen,
  DownloadSimple,
  EnvelopeSimple,
  FolderSimple,
  GraduationCap,
  IdentificationCard,
  Kanban,
  List,
  MapPin,
  Microphone,
  Moon,
  Phone,
  Receipt,
  Sun,
  Wrench,
  Translate,
  X,
  type Icon,
} from "@phosphor-icons/react";
import {
  earlier,
  education,
  features,
  figures,
  jobs,
  languages,
  moreWork,
  profile,
  skills,
  type Feature,
  type Level,
  type SkillGroup,
} from "../data/cv";
import { marks, type MarkName } from "../data/marks";

/*
  Motion, in one place.
  - Arrival: content rises its last few pixels out of a soft blur, once.
  - The name is the page's one authored moment: it arrives word by word.
  - Where you are: one well slides between the header links.
  - Things that measure fill to their value: the experience rail, the skill bars,
    the figures that count up to what they say.
  - The page answers the scroll in a different way in each part: the portrait travels
    a little faster than its card, the work preview holds still while each project's
    picture wipes over the last, a job's year rides down beside its card, and the
    contact card grows to full size as the page ends on it.
  Every element that starts hidden carries data-m, so the page can show it
  without scripts and hold it still for people who ask for less motion. Whatever
  follows the scroll stays where it is for them too.
*/
const EASE = [0.23, 1, 0.32, 1] as const;
const ENTER = { duration: 0.5, ease: EASE };
const GLIDE = { type: "spring", bounce: 0, duration: 0.32 } as const;

// Transforms are written as full strings so the browser can run them off the
// main thread. Once landed, transform and blur are cleared again.
const arrive: Variants = {
  hidden: { opacity: 0, transform: "translateY(10px)", filter: "blur(4px)" },
  show: (delay?: number) => ({
    opacity: 1,
    transform: "translateY(0px)",
    filter: "blur(0px)",
    transition: { ...ENTER, delay: delay ?? 0, delayChildren: (delay ?? 0) + 0.08 },
    transitionEnd: { transform: "none", filter: "none" },
  }),
};

// A heading's key is pressed onto the plate just after the heading lands.
const stamp: Variants = {
  hidden: { opacity: 0, transform: "scale(0.72) rotate(-9deg)" },
  show: {
    opacity: 1,
    transform: "scale(1) rotate(0deg)",
    transition: { type: "spring", duration: 0.5, bounce: 0.34 },
    transitionEnd: { transform: "none" },
  },
};

const heroCard: Variants = {
  hidden: { opacity: 0, transform: "translateY(12px) scale(0.985)" },
  show: {
    opacity: 1,
    transform: "translateY(0px) scale(1)",
    transition: { duration: 0.6, ease: EASE, delayChildren: 0.12 },
    transitionEnd: { transform: "none" },
  },
};

const words: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const word: Variants = {
  hidden: { opacity: 0, transform: "translateY(0.4em)", filter: "blur(8px)" },
  show: {
    opacity: 1,
    transform: "translateY(0em)",
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
    transitionEnd: { transform: "none", filter: "none" },
  },
};

// The hero's scene builds back to front: the keys are pressed in across the wall, the
// portrait rises in front of them, and the three near keys land last.
const wall: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.011, delayChildren: 0.2 } },
};

const cap: Variants = {
  hidden: { opacity: 0, transform: "scale(0.8)" },
  show: {
    opacity: 1,
    transform: "scale(1)",
    transition: { duration: 0.45, ease: EASE },
    transitionEnd: { transform: "none" },
  },
};

const subject: Variants = {
  hidden: { opacity: 0, transform: "translateY(5%) scale(0.985)" },
  show: {
    opacity: 1,
    transform: "translateY(0%) scale(1)",
    transition: { duration: 0.9, ease: EASE, delay: 0.3 },
    transitionEnd: { transform: "none" },
  },
};

const nearCap: Variants = {
  hidden: { opacity: 0, transform: "translateY(16px) scale(0.78)" },
  show: (index: number) => ({
    opacity: 1,
    transform: "translateY(0px) scale(1)",
    transition: { type: "spring", duration: 0.6, bounce: 0.32, delay: 0.85 + index * 0.09 },
    transitionEnd: { transform: "none" },
  }),
};

// The wall behind the portrait: seven keys to a row, a logo on each key that shows
// beside the head and above the shoulders. The keys the body covers stay blank. The top
// row starts above the plate and comes into view as the wall falls behind the page.
const _ = null;
const WALL: (MarkName | null)[] = [
  "angular", "php", _, _, _, "openstack", "github",
  "typescript", "nextdotjs", _, _, _, "tailwindcss", "fastapi",
  "nodedotjs", "amazondynamodb", _, _, _, "terraform", "docker",
  "githubactions", "postgresql", _, _, _, "shopify", "microsoftazure",
  "kubernetes", "grafana", _, _, _, "prometheus", "ansible",
  _, _, _, _, _, _, _,
  _, _, _, _, _, _, _,
];

// In front of the portrait: the three tools the introduction names.
const NEAR: MarkName[] = ["react", "amazonwebservices", "python"];

const NAV = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];
const NAV_IDS = NAV.map((item) => item.id);

/** Content that arrives the first time it enters the viewport. */
function Arrive({
  children,
  className,
  delay = 0,
  as = "div",
  amount = 0.2,
  ...data
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "ul" | "article" | "header" | "dl";
  amount?: number;
  [state: `data-${string}`]: string | boolean | undefined;
}) {
  const Tag = motion[as];
  return (
    <Tag
      data-m=""
      {...data}
      className={className}
      variants={arrive}
      custom={delay}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </Tag>
  );
}

/** An official brand mark (Simple Icons), drawn in the colour of the text beside it. */
function Mark({ name }: { name: MarkName }) {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={marks[name]} />
    </svg>
  );
}

/** A region of the page: one tray that groups its cards. */
function Tray({
  id,
  label,
  delay = 0,
  children,
}: {
  id?: string;
  label?: string;
  delay?: number;
  children: ReactNode;
}) {
  return (
    <section className="section" id={id} aria-label={label}>
      <div className="wrap">
        <motion.div
          data-m=""
          className="tray"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ ...ENTER, delay }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

/** The raised square a heading's mark stands on. */
function Key({ icon: Glyph, large }: { icon: Icon; large?: boolean }) {
  return (
    <span className={large ? "key key-lg" : "key"} aria-hidden="true">
      <Glyph size={large ? 22 : 18} weight="fill" />
    </span>
  );
}

/** A section's head, printed on its plate: mark, title, and what counts the section. */
function Head({
  title,
  icon: Glyph,
  delay,
  children,
}: {
  title: string;
  icon: Icon;
  delay?: number;
  children?: ReactNode;
}) {
  return (
    <Arrive as="header" className="head" amount={0.6} delay={delay}>
      <motion.span data-m="" className="key key-lg" variants={stamp} aria-hidden="true">
        <Glyph size={22} weight="fill" />
      </motion.span>
      <h2>{title}</h2>
      {children && <div className="head-aside">{children}</div>}
    </Arrive>
  );
}

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "dark" ? "dark" : "light");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
    };
    // The whole page cross-fades, so graded surfaces change together with the text.
    const page = document as Document & { startViewTransition?: (update: () => void) => unknown };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (page.startViewTransition && !calm) page.startViewTransition(apply);
    else apply();
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
    setTheme(next);
  };

  return { theme, toggle };
}

/** The section in view, for the well behind the matching header link. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // The last section in page order that crosses the reading line wins.
        setActive(ids.filter((id) => visible.has(id)).pop() ?? "");
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    const nodes = ids.map((id) => document.getElementById(id)).filter((n) => n !== null);
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

function Header() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [raised, setRaised] = useState(false);
  const [past, setPast] = useState(false);
  const active = useActiveSection(NAV_IDS);
  const { scrollY } = useScroll();

  // The bar lifts a level once the page starts moving under it.
  useMotionValueEvent(scrollY, "change", (y) => setRaised(y > 12));

  // Once the large portrait has gone under the bar, a small one stands beside the name.
  useEffect(() => {
    const large = document.querySelector(".scene");
    if (!large) return;
    const observer = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting), {
      rootMargin: "-76px 0px 0px 0px",
    });
    observer.observe(large);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className="header" data-raised={raised}>
      <div className="wrap">
        <motion.div
          data-m=""
          className="header-bar"
          layoutRoot
          initial={{ opacity: 0, transform: "translateY(-10px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          transition={ENTER}
        >
          <a className="brand" href="#top" aria-label={`${profile.name}, back to top`}>
            <AnimatePresence initial={false}>
              {past && (
                <motion.img
                  key="face"
                  className="brand-face"
                  src="/images/portrait-small.webp"
                  alt=""
                  width={32}
                  height={32}
                  initial={{ opacity: 0, transform: "scale(0.6)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  exit={{ opacity: 0, transform: "scale(0.6)", transition: { duration: 0.14, ease: EASE } }}
                  transition={GLIDE}
                />
              )}
            </AnimatePresence>
            <motion.span layout="position" transition={GLIDE}>
              {profile.name}
            </motion.span>
          </a>

          <nav className="nav" aria-label="Sections">
            {NAV.map((item) => (
              <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined}>
                {item.label}
                {active === item.id && <motion.span className="nav-pill" layoutId="nav-pill" transition={GLIDE} />}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a className="btn btn-primary btn-sm" href={profile.cvFile} download>
              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
              Download CV
            </a>
            <button
              type="button"
              className="icon-btn"
              onClick={toggle}
              aria-label={theme === "dark" ? "Switch to the light theme" : "Switch to the dark theme"}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  style={{ display: "grid" }}
                  initial={{ opacity: 0, transform: "translateY(12px) rotate(-35deg)" }}
                  animate={{ opacity: 1, transform: "translateY(0px) rotate(0deg)" }}
                  exit={{ opacity: 0, transform: "translateY(-12px) rotate(35deg)" }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
                </motion.span>
              </AnimatePresence>
            </button>
            <button
              type="button"
              className="icon-btn menu-btn"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Close the menu" : "Open the menu"}
            >
              {open ? <X size={18} /> : <List size={18} />}
            </button>
          </div>
        </motion.div>

        {/* The menu leaves by the edge it came from, faster than it arrived. */}
        <AnimatePresence>
          {open && (
            <motion.div
              id="menu"
              className="card sheet"
              style={{ transformOrigin: "100% 0%" }}
              initial={{ opacity: 0, transform: "translateY(-8px) scale(0.98)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transition: { duration: 0.26, ease: EASE } }}
              exit={{ opacity: 0, transform: "translateY(-6px) scale(0.98)", transition: { duration: 0.16, ease: EASE } }}
            >
              <ul>
                {NAV.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} onClick={() => setOpen(false)}>
                      {item.label}
                      <ArrowRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
                <li>
                  <a href={profile.cvFile} download onClick={() => setOpen(false)}>
                    Download CV
                    <DownloadSimple size={16} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/** A line of the name, set word by word so each word can arrive on its own. */
function Words({ text, className }: { text: string; className: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((item, index) => (
        <span key={`${item}-${index}`}>
          {index > 0 && " "}
          <motion.span data-m="" className="word" variants={word}>
            {item}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** The hero's picture is a small scene in three planes: a wall of keys carrying the
    stack's logos, the portrait cut out in front of it, and three keys nearer still.
    As the page moves the wall falls behind, the portrait comes forward and the near keys
    run ahead, so the planes slide past each other. A mouse shifts them the same way. */
function Hero() {
  const hero = useRef<HTMLElement>(null);
  const calm = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });

  // Where the pointer is over the card, from -0.5 to 0.5, eased so the planes glide.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const glideX = useSpring(pointerX, { stiffness: 120, damping: 20 });
  const glideY = useSpring(pointerY, { stiffness: 120, damping: 20 });

  const farX = useTransform(glideX, (x) => `${(x * -2.4).toFixed(3)}%`);
  const farY = useTransform([scrollYProgress, glideY], ([page, y]: number[]) => `${(page * 13.4 - y * 2).toFixed(3)}%`);
  const midX = useTransform(glideX, (x) => `${(x * 1.2).toFixed(3)}%`);
  const midScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const nearX = useTransform(glideX, (x) => `${(x * 4.2).toFixed(3)}%`);
  const nearY = useTransform([scrollYProgress, glideY], ([page, y]: number[]) => `${(page * -14 + y * 3.4).toFixed(3)}%`);

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || calm) return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  };
  const settle = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section className="hero" id="top" ref={hero}>
      <div className="wrap">
        <motion.div
          data-m=""
          className="card hero-card"
          variants={heroCard}
          initial="hidden"
          animate="show"
          onPointerMove={follow}
          onPointerLeave={settle}
        >
          <div className="hero-copy">
            <motion.h1 className="hero-title" variants={words}>
              <Words className="name" text={profile.name} /> <Words className="trade" text={profile.tagline} />
            </motion.h1>
            <motion.p data-m="" className="hero-intro" variants={arrive} custom={0.52}>
              {profile.intro}
            </motion.p>
            <motion.div data-m="" className="hero-cta" variants={arrive} custom={0.62}>
              <a className="btn btn-primary" href={profile.cvFile} download>
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                Download CV
              </a>
              <a className="btn btn-key" href="#contact">
                Get in touch
              </a>
            </motion.div>
          </div>

          <div className="scene">
            <div className="scene-plate" aria-hidden="true">
              <motion.ul className="wall" variants={wall} style={{ x: farX, y: farY }}>
                {WALL.map((name, index) => (
                  <motion.li data-m="" className="cap" key={index} variants={cap}>
                    {name && <Mark name={name} />}
                  </motion.li>
                ))}
              </motion.ul>
            </div>

            <div className="scene-subject">
              <motion.div style={{ x: midX, scale: midScale }}>
                <motion.img
                  data-m=""
                  variants={subject}
                  src="/images/portrait-cut.webp"
                  alt={`Portrait of ${profile.name}`}
                  width={600}
                  height={600}
                  fetchPriority="high"
                />
              </motion.div>
            </div>

            <motion.ul className="near" aria-hidden="true" style={{ x: nearX, y: nearY }}>
              {NEAR.map((name, index) => (
                <motion.li data-m="" className="cap" key={name} variants={nearCap} custom={index}>
                  <Mark name={name} />
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/** A figure that counts up to its value once it is on screen. The page is written with
    the final value, so it reads the same without scripts or with less motion. */
function Count({ value, run }: { value: string; run: boolean }) {
  const digits = useRef<HTMLSpanElement>(null);
  const calm = useReducedMotion();
  const parts = value.match(/^(\D*)([\d,]*\.?\d+)(.*)$/);
  const before = parts?.[1] ?? "";
  const number = parts?.[2] ?? value;
  const after = parts?.[3] ?? "";

  useEffect(() => {
    const node = digits.current;
    if (!node || !run || calm || !parts) return;
    const decimals = number.includes(".") ? number.split(".")[1].length : 0;
    const write = (n: number) => {
      node.textContent = n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: number.includes(","),
      });
    };
    // Most of the distance goes by early and the last digits settle slowly.
    const controls = animate(0, Number(number.replace(/,/g, "")), {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: write,
      onComplete: () => {
        node.textContent = number;
      },
    });
    return () => {
      controls.stop();
      node.textContent = number;
    };
    // The parts all come from `value`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, calm, value]);

  return (
    <>
      {before}
      <span ref={digits}>{number}</span>
      {after && <span className="stat-unit">{after}</span>}
    </>
  );
}

function About() {
  const facts: { term: string; value: string; icon: Icon; open?: boolean }[] = [
    { term: "Based in", value: profile.location, icon: MapPin },
    { term: "Status", value: profile.status, icon: DoorOpen, open: true },
    { term: "Experience", value: profile.since, icon: Briefcase },
    { term: "Languages", value: languages.map((l) => l.name).join(", "), icon: Translate },
  ];
  const stats = useRef<HTMLUListElement>(null);
  const seen = useInView(stats, { once: true, amount: 0.35 });

  return (
    <Tray id="about" delay={0.45}>
      <Head title="About" icon={IdentificationCard} delay={0.55} />
      <div className="about-grid">
        <Arrive className="about-text" delay={0.62}>
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Arrive>
        <Arrive as="dl" className="card facts" delay={0.7}>
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt>
                <fact.icon className="mark" weight="fill" aria-hidden="true" />
                {fact.term}
              </dt>
              <dd>{fact.open ? <span className="state">{fact.value}</span> : fact.value}</dd>
            </div>
          ))}
        </Arrive>
      </div>

      <motion.ul
        data-m=""
        ref={stats}
        className="card stats"
        variants={arrive}
        initial="hidden"
        animate={seen ? "show" : "hidden"}
      >
        {figures.map((figure) => (
          <li className="stat" key={figure.value}>
            <p className="stat-value">
              <Count value={figure.value} run={seen} />
            </p>
            <p className="stat-label">{figure.label}</p>
          </li>
        ))}
      </motion.ul>
    </Tray>
  );
}

function Shot({ feature }: { feature: Feature }) {
  // The frame is what gets watched: a picture that is fully clipped never counts
  // as on screen, so it would neither load nor reveal itself.
  const frame = {
    className: "shot",
    initial: "hidden",
    whileInView: "shown",
    viewport: { once: true, amount: 0.2 },
  } as const;
  const image = (
    <motion.img
      data-m=""
      src={feature.image}
      alt={feature.imageAlt}
      width={1600}
      height={1000}
      decoding="async"
      variants={{
        hidden: { clipPath: "inset(0% 0% 100% 0%)" },
        shown: { clipPath: "inset(0% 0% 0% 0%)" },
      }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.14 }}
    />
  );
  const primary = feature.links[0];
  return primary ? (
    <motion.a {...frame} href={primary.href} target="_blank" rel="noreferrer">
      {image}
    </motion.a>
  ) : (
    <motion.div {...frame}>{image}</motion.div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <Arrive as="article" className="card feature" amount={0.12}>
      <Shot feature={feature} />
      <div className="feature-lead">
        <p className="meta">{feature.period}</p>
        <h3>{feature.name}</h3>
        <p className="feature-kind">{feature.kind}</p>
        <p className="feature-summary">{feature.summary}</p>
        {feature.links.length > 0 && (
          <div className="link-set">
            {feature.links.map((link) => (
              <a className="link" key={link.href} href={link.href} target="_blank" rel="noreferrer">
                {link.label}
                <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
      <ul className="points">
        {feature.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <ul className="chips foot">
        {feature.stack.map((item) => (
          <li className="chip" key={item}>
            {item}
          </li>
        ))}
      </ul>
    </Arrive>
  );
}

/** One project in the list. It reports how far its top has travelled through the middle
    of the screen; the preview on the stage wipes by exactly that much. */
function StagePanel({
  feature,
  first,
  current,
  progress,
  onChange,
}: {
  feature: Feature;
  first: boolean;
  current: boolean;
  progress: MotionValue<number>;
  onChange: () => void;
}) {
  const panel = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({ target: panel, offset: ["start 0.74", "start 0.42"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (first) return;
    progress.set(value);
    onChange();
  });

  return (
    <li ref={panel} data-current={current}>
      <FeatureCard feature={feature} />
    </li>
  );
}

/** A project's picture on the stage. It rises over the one before it like a sheet, and
    settles from slightly large as it does. With less motion the stylesheet drops the
    wipe and the picture simply swaps, which is what `data-shown` is for. */
function ScreenImage({
  feature,
  first,
  shown,
  progress,
}: {
  feature: Feature;
  first: boolean;
  shown: boolean;
  progress: MotionValue<number>;
}) {
  const eased = useSpring(progress, { stiffness: 260, damping: 34, restDelta: 0.001 });
  const clipPath = useTransform(eased, (value) => `inset(${((1 - value) * 100).toFixed(2)}% 0% 0% 0%)`);
  const scale = useTransform(eased, [0, 1], [1.07, 1]);

  return (
    <motion.img
      src={feature.image}
      alt=""
      width={1600}
      height={1000}
      decoding="async"
      data-shown={shown}
      style={first ? undefined : { clipPath, scale }}
    />
  );
}

function Stage() {
  // One value per project: 0 while its text is below the middle of the screen, 1 once it
  // has risen through it. The first project is on the stage from the start.
  const progress = useMemo(() => features.map((_, index) => motionValue(index === 0 ? 1 : 0)), []);
  const [active, setActive] = useState(0);
  const sync = useCallback(() => {
    let last = 0;
    progress.forEach((value, index) => {
      if (value.get() >= 0.5) last = index;
    });
    setActive(last);
  }, [progress]);

  const current = features[active];
  const primary = current.links[0];

  return (
    <div className="stage">
      <ol className="stage-list">
        {features.map((feature, index) => (
          <StagePanel
            key={feature.id}
            feature={feature}
            first={index === 0}
            current={index === active}
            progress={progress[index]}
            onChange={sync}
          />
        ))}
      </ol>

      <Arrive className="stage-screen" amount={0.1}>
        <div className="card screen">
          <a
            className="screen-frame"
            href={primary.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${current.name}: open ${primary.label}`}
          >
            {features.map((feature, index) => (
              <ScreenImage
                key={feature.id}
                feature={feature}
                first={index === 0}
                shown={index <= active}
                progress={progress[index]}
              />
            ))}
          </a>
          <div className="screen-foot" aria-hidden="true">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={current.id}
                className="screen-now"
                initial={{ opacity: 0, transform: "translateY(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)" }}
                exit={{ opacity: 0, transform: "translateY(-6px)", transition: { duration: 0.1, ease: EASE } }}
                transition={{ duration: 0.2, ease: EASE }}
              >
                <strong>{current.name}</strong>
                <span>{current.kind}</span>
              </motion.p>
            </AnimatePresence>
            <span className="ticks">
              {features.map((feature, index) => (
                <i key={feature.id} data-on={index === active} />
              ))}
            </span>
          </div>
        </div>
      </Arrive>
    </div>
  );
}

// What each smaller project is, as the mark on its key.
const ROW_ICON: Record<string, Icon> = {
  Wasl: Buildings,
  Clarto: Receipt,
  "Bazillion BO": Kanban,
  "Voice assistant for farmers": Microphone,
};

function Work() {
  return (
    <Tray id="work">
      <Head title="Selected work" icon={Browsers}>
        <span className="meta">{features.length + moreWork.length} projects</span>
      </Head>
      <div className="stack">
        <Stage />

        <Arrive className="card more" amount={0.08}>
          <header className="card-head">
            <h3>More projects</h3>
          </header>
          <ul>
            {moreWork.map((entry) => (
              <li className="more-row" key={entry.name}>
                <Key icon={ROW_ICON[entry.name] ?? FolderSimple} />
                <div>
                  <h4>{entry.name}</h4>
                  <p className="kind">{entry.kind}</p>
                  {entry.link && (
                    <a className="link" href={entry.link.href} target="_blank" rel="noreferrer">
                      {entry.link.label}
                      <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <div className="more-body">
                  <p className="text">{entry.text}</p>
                  <ul className="chips">
                    {entry.stack.map((item) => (
                      <li className="chip" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="meta">{entry.period}</p>
              </li>
            ))}
          </ul>
        </Arrive>
      </div>
    </Tray>
  );
}

/** One entry on the rail: the year it began, its stop, its card. The entry counts as
    reached from the moment its stop rises past the reading line, and stays so for
    everything above that line. */
function JobRow({ year, amount, children }: { year: string; amount?: number; children: ReactNode }) {
  const stop = useRef<HTMLSpanElement>(null);
  const reached = useInView(stop, { margin: "100000px 0px -28% 0px" });
  return (
    <Arrive as="article" className="job" amount={amount} data-reached={reached}>
      <p className="job-year">{year}</p>
      <span ref={stop} className="stop" aria-hidden="true" />
      {children}
    </Arrive>
  );
}

const startYear = (period: string) => period.match(/\d{4}/)?.[0] ?? "";

function Experience() {
  const list = useRef<HTMLDivElement>(null);
  // The rail fills as the reading line moves down the list of jobs.
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.72", "end 0.72"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  // A year is written once, on the first job that began in it.
  const years = jobs.map((job, index) => {
    const year = startYear(job.period);
    return index > 0 && startYear(jobs[index - 1].period) === year ? "" : year;
  });

  return (
    <Tray id="experience">
      <Head title="Experience" icon={Briefcase}>
        <span className="meta">Since {startYear(earlier.period)}</span>
      </Head>
      <div className="jobs" ref={list}>
        <div className="rail" aria-hidden="true">
          <motion.div data-m="" className="rail-fill" style={{ scaleY: fill }} />
        </div>

        {jobs.map((job, index) => (
          <JobRow key={job.company} year={years[index]} amount={0.15}>
            <div className="card job-card">
              <header className="job-head">
                <div className="job-title">
                  <h3>{job.company}</h3>
                  <p className="role">{job.role}</p>
                </div>
                <p className="job-when">
                  <span className="meta">{job.period}</span>
                  <span className="place">{job.place}</span>
                </p>
              </header>
              <p className="job-context">{job.context}</p>
              <ul className="points">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <ul className="chips foot">
                {job.stack.map((item) => (
                  <li className="chip" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </JobRow>
        ))}

        <JobRow year={startYear(earlier.period)}>
          <div className="card job-card">
            <header className="job-head">
              <div className="job-title">
                <h3>Earlier internships</h3>
              </div>
              <p className="job-when">
                <span className="meta">{earlier.period}</span>
              </p>
            </header>
            <p className="job-context">{earlier.text.replace("Internships at ", "")}</p>
          </div>
        </JobRow>
      </div>
    </Tray>
  );
}

const LEVELS: { level: Level; meaning: string }[] = [
  { level: "Strong", meaning: "Used daily in production" },
  { level: "Working", meaning: "Shipped with it" },
  { level: "Familiar", meaning: "Used on a project" },
];

const FILLED: Record<Level, number> = { Strong: 3, Working: 2, Familiar: 1 };

const skillList: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.15 } },
};

const skillRow: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const bar: Variants = {
  hidden: { transform: "scaleX(0)" },
  show: { transform: "scaleX(1)", transition: { duration: 0.5, ease: EASE } },
};

/** Three bars for a level. Inside a list they fill as the list arrives. */
function Meter({ level, still }: { level: Level; still?: boolean }) {
  return (
    <span className="meter" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <i key={index}>{index < FILLED[level] && (still ? <b /> : <motion.b data-m="" variants={bar} />)}</i>
      ))}
    </span>
  );
}

/** A group of technologies keeps a column for their logos; a group of practices has none. */
function SkillGroupList({ group }: { group: SkillGroup }) {
  const marked = group.items.some((item) => item.mark);
  return (
    <div className="skill-group" data-marked={marked}>
      <header className="card-head">
        <h3>{group.title}</h3>
        <span className="meta">{group.items.length}</span>
      </header>
      <motion.ul variants={skillList} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
        {group.items.map((item) => (
          <motion.li key={item.name} data-level={item.level} variants={skillRow}>
            {marked && (item.mark ? <Mark name={item.mark} /> : <span className="mark" aria-hidden="true" />)}
            <span>
              {item.name}
              <span className="sr-only">, {item.level}</span>
            </span>
            <Meter level={item.level} />
          </motion.li>
        ))}
      </motion.ul>
    </div>
  );
}

function Skills() {
  return (
    <Tray id="skills">
      <Head title="Skills" icon={Wrench}>
        <div className="legend">
          {LEVELS.map((item) => (
            <span key={item.level}>
              <Meter level={item.level} still />
              {item.meaning}
            </span>
          ))}
        </div>
      </Head>

      <Arrive className="card skills" amount={0.1}>
        {skills.map((group) => (
          <SkillGroupList group={group} key={group.title} />
        ))}
      </Arrive>
    </Tray>
  );
}

// A spoken language's level on the same three bars as a skill.
const spoken = (level: string): Level => (/native|c1|c2/i.test(level) ? "Strong" : /b1|b2/i.test(level) ? "Working" : "Familiar");

function Study() {
  return (
    <Tray label="Education and languages">
      <div className="study-grid">
        <Arrive className="card study-card">
          <header className="card-head">
            <Key icon={GraduationCap} />
            <h2>Education</h2>
          </header>
          {education.map((item) => (
            <div className="school" key={item.school}>
              <p className="school-when">
                <span className="meta">{item.period}</span>
                <span className="place">{item.place}</span>
              </p>
              <div>
                <h3>{item.school}</h3>
                <p>{item.degree}</p>
                {item.note && <p className="note">{item.note}</p>}
              </div>
            </div>
          ))}
        </Arrive>
        <Arrive className="card study-card" delay={0.08}>
          <header className="card-head">
            <Key icon={Translate} />
            <h2>Languages</h2>
          </header>
          <ul className="langs">
            {languages.map((item) => (
              <li key={item.name}>
                <span>{item.name}</span>
                <span>{item.level}</span>
                <Meter level={spoken(item.level)} still />
              </li>
            ))}
          </ul>
        </Arrive>
      </div>
    </Tray>
  );
}

function Contact() {
  const rows = [
    { href: `mailto:${profile.email}`, label: profile.email, icon: <EnvelopeSimple className="mark" weight="fill" /> },
    { href: profile.linkedin, label: profile.linkedinLabel, icon: <Mark name="linkedin" /> },
    { href: profile.github, label: profile.githubLabel, icon: <Mark name="github" /> },
    { href: `tel:${profile.phoneHref}`, label: profile.phone, icon: <Phone className="mark" weight="fill" /> },
  ];

  // The page ends on this card: it grows to its full size as the last of the page arrives.
  const close = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: close, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);

  return (
    <section className="contact" id="contact" ref={close}>
      <div className="wrap">
        <motion.div className="contact-rise" style={{ scale }}>
        <Arrive className="contact-card">
          <div>
            <h2>Get in touch</h2>
            <p>I am open to roles in the EU and to projects that need someone to carry them to production.</p>
            <a className="btn btn-light" href={profile.cvFile} download>
              <DownloadSimple size={18} weight="bold" aria-hidden="true" />
              Download CV
            </a>
          </div>
          <ul className="contact-list">
            {rows.map((row) => (
              <li key={row.href}>
                <a href={row.href} target={row.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                  {row.icon}
                  <span className="label">{row.label}</span>
                  <ArrowUpRight className="arrow" size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </Arrive>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          {profile.name}, {profile.location}
        </p>
        <nav aria-label="Elsewhere">
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="/cv/">Printable CV</a>
        </nav>
      </div>
    </footer>
  );
}

export default function Site() {
  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Experience />
        <Skills />
        <Study />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
