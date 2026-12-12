"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Michroma } from "next/font/google";
import type { RunwayLook } from "@/lib/runway";

const michroma = Michroma({ subsets: ["latin"], weight: "400" });

const MODELS =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_042056_1a704ff7-b0e5-4a9f-bbda-62392b819fb6.png&w=3840&q=85";
const PIECES =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261102_042057_080e85b0-b4aa-4072-8eb9-2304c7baf42b.png&w=2400&q=85";

// each model's box on the 960 x 540 sheet: x0, x1
const LOOKS: [number, number][] = [
  [12, 176],
  [178, 330],
  [331, 470],
  [476, 633],
  [634, 767],
  [767, 956],
];
const Y0 = 48;
const Y1 = 496;
const FIRST = 15;

// each piece's box on the 960 x 720 sheet: x0, x1, y0, y1, name, price
const ITEMS: [number, number, number, number, string, string][] = [
  [26, 224, 28, 214, "Feather Jacket", "$2,900"],
  [304, 412, 22, 236, "Satin Wide Leg Trousers", "$1,450"],
  [530, 666, 12, 242, "Pleated Dress", "$2,200"],
  [752, 922, 100, 146, "Gold Waist Belt", "$420"],
  [70, 176, 246, 466, "Satin Trench Dress", "$2,350"],
  [294, 422, 294, 432, "Top Handle Bag", "$980"],
  [508, 688, 240, 452, "Billow Sleeve Blouse", "$860"],
  [780, 890, 252, 466, "Tie Waist Trousers", "$740"],
  [64, 178, 484, 698, "Powder Long Coat", "$1,980"],
  [316, 396, 482, 698, "Ivory Straight Trousers", "$690"],
  [530, 672, 508, 682, "Sculpted Ruffle Top", "$1,120"],
  [754, 916, 484, 700, "Pleated Maxi Skirt", "$1,340"],
];

// depth stops from d = -1 (leaving past the rail) to d = 5 (arriving out of the haze)
const KX = [1.2, 0.744, 0.496, 0.346, 0.235, 0.15, 0.085];
const KF = [1.14, 0.89, 0.777, 0.704, 0.651, 0.616, 0.59];
const KH = [1.18, 0.832, 0.574, 0.436, 0.334, 0.258, 0.19];
const KB = [0, 0, 1.5, 4, 8, 12, 17];
const KO = [1, 1, 1, 1, 0.86, 0.5, 0];

const wrap = (x: number, n: number) => ((x % n) + n) % n;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

const CSS = `
.rv{--u:min(calc(100vw/1600),calc(100vh/900));--ink:#3b2a22;--mid:#8a7568;--dim:#b3a396;--bg:#fbf7f1;--bg2:#f3ebe1;--line:rgba(59,42,34,.12);--coral:#c98b76;
  position:relative;height:100svh;min-height:520px;display:grid;grid-template-columns:1fr calc(372*var(--u));
  background:var(--bg);color:var(--ink);overflow:hidden;-webkit-font-smoothing:antialiased}
.rv *{box-sizing:border-box;margin:0;padding:0}
.rv button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
.rv a{color:inherit;text-decoration:none}
.rv .inter{font-family:var(--font-inter),Inter,system-ui,sans-serif}
.rv-stage{position:relative;overflow:hidden;min-width:0;touch-action:pan-y;user-select:none;-webkit-user-select:none;outline:none;
  background:linear-gradient(transparent 60%,rgba(255,255,255,.72) 100%),linear-gradient(90deg,#f7f0e7 0%,#eee2d4 38%,#f4ebe0 62%,#fbf7f1 100%)}
.rv-line{position:absolute;inset:0}
.rv-m{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,filter}
.rv-m svg{display:block;position:relative;width:100%;height:100%}
.rv-m:before{content:"";position:absolute;left:8%;right:8%;bottom:-1.6%;height:3.6%;border-radius:50%;background:radial-gradient(closest-side,rgba(92,62,46,.26),transparent)}
.rv-intro{position:absolute;z-index:2;left:calc(46*var(--u));top:calc(36*var(--u));width:calc(390*var(--u));pointer-events:none}
.rv-intro h2{font-weight:400;font-size:calc(22*var(--u));line-height:1.2;letter-spacing:.16em;white-space:nowrap;text-transform:uppercase}
.rv-intro p{margin-top:calc(16*var(--u));font-size:calc(14*var(--u));line-height:1.62;letter-spacing:.012em;color:var(--mid)}
.rv-tag{position:absolute;z-index:2;left:calc(46*var(--u));bottom:calc(44*var(--u))}
.rv-look{display:flex;font-size:calc(29*var(--u));line-height:calc(38*var(--u));letter-spacing:.14em;gap:.5em;pointer-events:none;text-transform:uppercase}
.rv-win{height:calc(38*var(--u));overflow:hidden}
.rv-roll{display:block;will-change:transform}
.rv-roll b{display:block;font-weight:400;height:calc(38*var(--u))}
.rv-shop{display:inline-block;margin-top:calc(13*var(--u));font-size:calc(9.5*var(--u));letter-spacing:.14em;padding-bottom:calc(4*var(--u));border-bottom:1px solid currentColor;text-transform:uppercase}
.rv-rail{position:relative;overflow:hidden;background:var(--bg2);min-height:0}
.rv-card{position:absolute;left:0;top:0;width:100%;display:flex;flex-direction:column;padding:calc(18*var(--u)) calc(24*var(--u)) calc(18*var(--u));will-change:transform;background:var(--bg2)}
.rv-card.alt{background:#fff}
.rv-fav{position:absolute;left:calc(22*var(--u));top:calc(18*var(--u));width:calc(22*var(--u));height:calc(22*var(--u));z-index:1;color:var(--ink)}
.rv-fav svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.4;transition:fill .2s}
.rv-fav[aria-pressed=true] svg{fill:var(--coral);stroke:var(--coral)}
.rv-fav:hover,.rv-shop:hover{color:var(--coral)}
.rv-add:hover:before,.rv-add:hover:after{background:var(--coral)}
.rv-shot{flex:1;min-height:0;display:block;position:relative}
.rv button.rv-zoom{position:absolute;inset:0;width:100%;height:100%;cursor:zoom-in}
.rv dialog.rv-view{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:56px 16px 16px;background:rgba(20,14,11,.94);color:#fff;cursor:zoom-out}
.rv dialog.rv-view::backdrop{background:transparent}
.rv-view img,.rv-view svg{display:block;width:100%;height:100%;object-fit:contain}
.rv button.rv-close{position:absolute;right:16px;top:10px;width:40px;height:40px;font-size:30px;line-height:40px;color:#fff}
.rv .rv-view button:focus-visible{outline-color:#fff}
html:has(.rv-view[open]){overflow:hidden}
.rv-shot svg{display:block;width:100%;height:100%}
.rv-m img{display:block;position:relative;width:100%;height:100%;object-fit:contain;object-position:50% 50%;pointer-events:none;-webkit-user-drag:none}
.rv-m:has(img):before{display:none}
.rv-shot img{display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none}
.rv-meta{display:grid;grid-template-columns:1fr auto;align-items:end;margin-top:calc(8*var(--u))}
.rv-meta h3{font-weight:400;font-size:calc(9.5*var(--u));letter-spacing:.14em;text-transform:uppercase}
.rv-meta span{display:block;grid-column:1;margin-top:calc(6*var(--u));font-size:calc(12.5*var(--u));color:var(--mid);letter-spacing:.03em}
.rv-add{grid-column:2;grid-row:1/3;width:calc(26*var(--u));height:calc(26*var(--u));position:relative;transition:transform .2s}
.rv-add:before,.rv-add:after{content:"";position:absolute;left:50%;top:50%;width:calc(15*var(--u));height:1.5px;margin:-.75px 0 0 calc(-7.5*var(--u));background:var(--ink)}
.rv-add:after{transform:rotate(90deg)}
.rv-add:hover{transform:rotate(90deg)}
.rv-wait{position:absolute;inset:0;z-index:9;background:var(--bg);transition:opacity .5s;pointer-events:none}
.rv-wait.gone{opacity:0}
.rv button:focus-visible,.rv a:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.rv-stage:focus-visible{box-shadow:inset 0 0 0 2px var(--ink)}
@media (max-width:820px){
  .rv{--u:1px;grid-template-columns:1fr;grid-template-rows:1fr 190px}
  .rv-intro{left:16px;top:18px;width:calc(100% - 32px)}
  .rv-intro h2{font-size:17px}
  .rv-intro p{display:none}
  .rv-tag{left:16px;bottom:18px}
  .rv-look{font-size:22px;line-height:30px}.rv-win,.rv-roll b{height:30px}
  .rv-card{width:160px;height:100%;padding:12px}
  .rv-fav{left:10px;top:10px}
}
`;

// Shows one box of a sprite sheet. The inner <svg> clips, so nothing outside
// the box can ever show.
function Crop({
  href,
  x0,
  y0,
  w,
  h,
  sheetW,
  sheetH,
}: {
  href: string;
  x0: number;
  y0: number;
  w: number;
  h: number;
  sheetW: number;
  sheetH: number;
}) {
  const vb = `${x0} ${y0} ${w} ${h}`;
  return (
    <svg viewBox={vb} aria-hidden="true">
      <svg x={x0} y={y0} width={w} height={h} viewBox={vb}>
        <image href={href} width={sheetW} height={sheetH} />
      </svg>
    </svg>
  );
}

const HEART =
  "M12 20S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.6 4.6 4.6 0 0 1 20.5 9C20.5 15 12 20 12 20Z";

interface Piece {
  key: string;
  name: string;
  price: string;
  node: ReactNode;
}
interface Model {
  key: string;
  ratio: number;
  node: ReactNode;
}

// Uploaded looks are a loose image with an unknown shape, so every model box
// uses one portrait ratio and the image is shown "contain" inside it.
const UPLOAD_RATIO = 0.62;

/**
 * With no looks uploaded yet this shows the built-in Maison Vell sheets.
 * Once looks exist in the dashboard, each look is one big model image plus
 * three detail images, which exactly fill the three-card rail.
 */
export default function RunwayShowcase({ looks = [] }: { looks?: RunwayLook[] }) {
  const custom = looks.length > 0;
  const models: Model[] = custom
    ? looks.map((look, i) => ({
        key: look.id,
        ratio: UPLOAD_RATIO,
        node: (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={look.mainImageUrl}
            alt={look.title || `Look ${i + 1}`}
            draggable={false}
            decoding="async"
          />
        ),
      }))
    : LOOKS.map(([a, b], i) => ({
        key: `m${i}`,
        ratio: (b - a) / (Y1 - Y0),
        node: (
          <Crop href={MODELS} x0={a} y0={Y0} w={b - a} h={Y1 - Y0} sheetW={960} sheetH={540} />
        ),
      }));
  const pieces: Piece[] = custom
    ? looks.flatMap((look) =>
        look.pieces.map((piece, j) => ({
          key: `${look.id}-${j}`,
          name: piece.name,
          price: piece.price,
          node: (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={piece.imageUrl}
              alt={piece.name}
              draggable={false}
              decoding="async"
            />
          ),
        })),
      )
    : ITEMS.map(([a, b, c, d, name, price], i) => ({
        key: `p${i}`,
        name,
        price,
        node: (
          <Crop href={PIECES} x0={a} y0={c} w={b - a} h={d - c} sheetW={960} sheetH={720} />
        ),
      }));
  const N = models.length;
  const perLook = custom ? 3 : 2;
  const first = custom ? 1 : FIRST;
  const preload = custom
    ? looks.flatMap((l) => [l.mainImageUrl, ...l.pieces.map((p) => p.imageUrl)])
    : [MODELS, PIECES];
  const preloadKey = preload.join("|");
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const rollRef = useRef<HTMLSpanElement>(null);
  const peopleRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Record<number, boolean>>({});
  const viewRef = useRef<HTMLDialogElement>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const viewed = viewing === null ? undefined : pieces[viewing];

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      preloadKey.split("|").map((u) => {
        const i = new Image();
        i.src = u;
        return i.decode().catch(() => {});
      }),
    )
      .then(() => document.fonts.ready)
      .then(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [preloadKey]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const rail = railRef.current;
    const roll = rollRef.current;
    if (!root || !stage || !rail || !roll) return;

    const people = peopleRef.current.filter(Boolean) as HTMLDivElement[];
    const cards = cardsRef.current.filter(Boolean) as HTMLElement[];
    const ratios = models.map((m) => m.ratio);
    const fx = people.map(() => ({ f: "", o: "" }));
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

    let W = 0;
    let H = 0;
    let base = 0;
    let cardS = 0;
    let side = false;
    let dirty = true;
    let p = 0;
    let target = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let down = false;
    let sx = 0;
    let st = 0;
    let moved = 0;
    let wheelT: ReturnType<typeof setTimeout> | undefined;

    function size() {
      W = stage!.clientWidth;
      H = stage!.clientHeight;
      base = H * 1.2;
      side = innerWidth <= 820;
      people.forEach((m, i) => {
        m.style.width = base * ratios[i] + "px";
        m.style.height = base + "px";
      });
      cardS = side ? 160 : rail!.clientHeight / 3;
      cards.forEach((c) => {
        c.style.height = side ? "100%" : cardS + "px";
      });
      dirty = true;
    }

    function paint() {
      people.forEach((el, i) => {
        let d = wrap(i - p, N);
        if (d > N - 1) d -= N;
        const k = clamp(d + 1, 0, 6);
        const a = Math.floor(k);
        const b = Math.min(6, a + 1);
        const t = k - a;
        const mix = (A: number[]) => A[a] + (A[b] - A[a]) * t;
        const h = mix(KH) * H;
        const s = h / base;
        const w = h * ratios[i];
        const x = mix(KX) * W - w / 2;
        const y = mix(KF) * H - h;
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        const f = mix(KB) / s;
        const fs = f < 0.2 ? "none" : `blur(${f.toFixed(1)}px)`;
        const o = mix(KO).toFixed(3);
        const e = fx[i];
        if (fs !== e.f) {
          e.f = fs;
          el.style.filter = fs;
        }
        if (o !== e.o) {
          e.o = o;
          el.style.opacity = o;
        }
        el.style.zIndex = String(100 - Math.round(d * 10));
      });

      const all = cardS * cards.length;
      cards.forEach((c, i) => {
        let y = wrap(i * cardS - p * perLook * cardS, all);
        if (y > all - cardS) y -= all;
        c.style.transform = side
          ? `translate3d(${y.toFixed(1)}px,0,0)`
          : `translate3d(0,${y.toFixed(1)}px,0)`;
      });

      const line = (roll!.firstChild as HTMLElement | null)?.offsetHeight ?? 0;
      roll!.style.transform = `translate3d(0,${(-wrap(p, N) * line).toFixed(1)}px,0)`;
    }

    function frame(now: number) {
      const dt = Math.min(50, now - last) || 16;
      last = now;
      const was = p;
      if (calm) p = target;
      else p += (target - p) * (1 - Math.exp(-dt * 0.0072));
      if (Math.abs(target - p) < 0.0004) p = target;
      if (p !== was || dirty) {
        dirty = false;
        paint();
      }
    }

    function loop(t: number) {
      if (!visible) {
        raf = 0;
        return;
      }
      frame(t);
      raf = requestAnimationFrame(loop);
    }

    const pull = () => Math.max(150, W * 0.2);

    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      target = st + dx / pull();
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element).closest("a")) return;
      down = true;
      sx = e.clientX;
      st = target;
      moved = 0;
      stage.setPointerCapture(e.pointerId);
    };
    const release = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (moved < 6) {
        const hit = document
          .elementsFromPoint(e.clientX, e.clientY)
          .find((x) => x.classList?.contains("rv-m")) as HTMLElement | undefined;
        if (hit) {
          const d = Math.round(wrap(Number(hit.dataset.i) - target, N));
          if (d > 0 && d < N) target = Math.round(target) + d;
        }
      } else {
        target = Math.round(target);
      }
    };
    // This section is full-screen inside a longer page, so plain vertical wheel
    // is left to the page (otherwise it could never be scrolled past). Sideways
    // trackpad swipes and shift+wheel walk the line.
    const onWheel = (e: WheelEvent) => {
      const delta = e.shiftKey ? e.deltaY + e.deltaX : e.deltaX;
      if (!delta || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY))) return;
      e.preventDefault();
      target += clamp(delta, -120, 120) / 420;
      clearTimeout(wheelT);
      wheelT = setTimeout(() => {
        target = Math.round(target);
      }, 150);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        target = Math.round(target) + 1;
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        target = Math.round(target) - 1;
      }
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("keydown", onKey);
    addEventListener("resize", size);

    // Only animate while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(root);

    size();
    paint();

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(wheelT);
      removeEventListener("resize", size);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerup", release);
      stage.removeEventListener("pointercancel", release);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [N, perLook, preloadKey]);

  return (
    <section
      ref={rootRef}
      className={`rv ${michroma.className}`}
      aria-label="Showcase Gallery"
    >
      <style>{CSS}</style>

      <div
        ref={stageRef}
        className="rv-stage"
        tabIndex={0}
        aria-label="Runway looks. Drag, scroll or use the arrow keys to change look."
      >
        <div className="rv-line">
          {models.map((m, i) => (
            <div
              key={m.key}
              ref={(el) => {
                peopleRef.current[i] = el;
              }}
              className="rv-m"
              data-i={i}
            >
              {m.node}
            </div>
          ))}
        </div>

        <div className="rv-intro">
          <h2>Spring Summer 2027</h2>
          <p className="inter">
            A study in softness and strength. The new season collection from
            Maison Vell blends delicate textures and modern silhouettes, crafted
            for a more beautiful tomorrow.
          </p>
        </div>

        <div className="rv-tag">
          <div className="rv-look" aria-live="polite">
            <span>Look</span>
            <span className="rv-win">
              <span ref={rollRef} className="rv-roll">
                {Array.from({ length: N + 1 }, (_, i) => (
                  <b key={i}>{first + (i % N)}</b>
                ))}
              </span>
            </span>
          </div>
          <a className="rv-shop" href="#">
            Shop the look
          </a>
        </div>

      </div>

      <aside ref={railRef} className="rv-rail" aria-label="Pieces in this look">
        {pieces.map(({ key, name, price, node }, i) => (
          <article
            key={key}
            ref={(el) => {
              cardsRef.current[i] = el;
            }}
            className={`rv-card${i % 2 ? " alt" : ""}`}
          >
            <button
              type="button"
              className="rv-fav"
              aria-pressed={!!saved[i]}
              aria-label={`Save ${name}`}
              onClick={() => setSaved((s) => ({ ...s, [i]: !s[i] }))}
            >
              <svg viewBox="0 0 24 24">
                <path d={HEART} />
              </svg>
            </button>
            <span className="rv-shot">
              {node}
              <button
                type="button"
                className="rv-zoom"
                aria-label={`View ${name} full screen`}
                onClick={() => {
                  setViewing(i);
                  viewRef.current?.showModal();
                }}
              />
            </span>
            <div className="rv-meta">
              <h3>{name}</h3>
              <span className="inter">{price}</span>
              <button
                type="button"
                className="rv-add"
                aria-label={`Add ${name} to cart`}
              />
            </div>
          </article>
        ))}
      </aside>

      {/* Native dialog: Esc closes it and focus returns to the photo. */}
      <dialog
        ref={viewRef}
        className="rv-view"
        aria-label={viewed?.name || "Photo"}
        onClick={() => viewRef.current?.close()}
        onClose={() => setViewing(null)}
      >
        <button type="button" className="rv-close" aria-label="Close full screen view">
          ×
        </button>
        {viewed?.node}
      </dialog>

      <div className={`rv-wait${ready ? " gone" : ""}`} aria-hidden="true" />
    </section>
  );
}
