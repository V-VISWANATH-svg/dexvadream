/* Dexva Dream scroll progress: a thin golden line with a bright glowing tip, just under the sticky header. It fills
   from left to right as the page scrolls and reaches the right edge at the bottom of the page.

   EVERY PAGE ON THE SITE MUST LOAD THIS FILE, new pages included. Add this line just before </body>:
     <script src="assets/js/scroll-progress.js" defer></script>
   (A relative path also lets index.html open straight from the folder.)

   It needs nothing else. It adds its own styles and element, and doesn't depend on styles.css or main.js. It finds
   the page's sticky header and sits on that header's bottom edge, covering its bottom border. The header it uses is
   the element marked data-scroll-progress-anchor, else the one marked data-nav, else the first <header> that is
   position: fixed or sticky. On a page with no sticky header, the line sits at the top of the screen.
   It is decorative, so screen readers skip it. It follows the scroll position directly (nothing animates on its
   own). The page height is re-measured when content grows or shrinks (images loading, an FAQ answer opening). */
(function () {
  "use strict";
  if (window.__dexvaScrollProgress) return;   // included twice: keep one
  window.__dexvaScrollProgress = true;

  /* The element is a 2px line inside an 82px-tall clipping strip (the line sits 40px down it), so the glow has
     room above and below, and nothing can reach past the screen's right edge. */
  const css =
    ".scroll-progress{position:fixed;top:0;left:0;right:0;z-index:9999;height:82px;margin-top:-40px;overflow:hidden;pointer-events:none;transition:opacity .4s ease}" +
    ".scroll-progress.is-empty{opacity:0}" +
    /* The line is as wide as the screen and slides in from the left, so its colour runs the same way behind the tip at
       any point: bright near the tip, easing back to the brand gold. */
    ".scroll-progress__bar{position:absolute;left:0;right:0;top:40px;width:auto;height:2px;transform:translate3d(-100%,0,0);will-change:transform;" +
    "background:linear-gradient(90deg,rgba(233,186,75,.22),rgba(233,186,75,.75) 40%,#e9ba4b 75%,#f4dda5 96%,#faf6ed);" +
    "box-shadow:0 0 8px rgba(233,186,75,.85),0 0 22px rgba(233,186,75,.45)}" +
    /* the tip: a warm flare trailing behind it, which fades out just before the tip instead of stopping there ... */
    ".scroll-progress__bar::after{content:\"\";position:absolute;right:0;top:-14px;width:260px;height:30px;" +
    "background:radial-gradient(ellipse 100% 50% at 100% 50%,rgba(255,248,225,.9),rgba(255,238,185,.55) 16%,rgba(244,221,165,.26) 38%,rgba(233,186,75,.1) 62%,transparent 82%);" +
    "-webkit-mask-image:linear-gradient(90deg,#000 80%,transparent);mask-image:linear-gradient(90deg,#000 80%,transparent)}" +
    /* ... and a round, white-hot point of light centred on the tip: a small bright core inside a wider warm halo,
       both circles. They are gradients that reach nothing inside their box, so the light fades out evenly all round,
       ahead of the tip too, with no edge. */
    ".scroll-progress__bar::before{content:\"\";position:absolute;right:-15px;top:-14px;width:30px;height:30px;" +
    "background:radial-gradient(circle 2.7px at 50% 50%,#fffef8,rgba(255,250,232,.85) 50%,rgba(255,245,215,0))," +
    "radial-gradient(circle 13.2px at 50% 50%,rgba(255,240,190,.75),rgba(244,221,165,.34) 30%,rgba(233,186,75,.12) 62%,transparent)}" +
    "@media print{.scroll-progress{display:none}}";

  // The brand gold: the page's --gold from styles.css (#e2ac00, the brand kit's), else #e2ac00 itself; the
  // line, its glow and its tip all follow it. (233,186,75 and #e9ba4b in the CSS above are only placeholders.)
  function brandGold() {
    let v = "";
    try { v = getComputedStyle(document.body || document.documentElement).getPropertyValue("--gold").trim(); } catch (err) { v = ""; }
    const m = /^#([0-9a-f]{6})$/i.exec(v);
    return m ? { hex: "#" + m[1], rgb: [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(",") } : { hex: "#e2ac00", rgb: "226,172,0" };
  }

  function start() {
    const style = document.createElement("style");
    style.id = "scroll-progress-style";
    const gold = brandGold();
    style.textContent = css.replace(/233,186,75/g, gold.rgb).replace(/#e9ba4b/g, gold.hex);
    document.head.appendChild(style);

    const bar = document.createElement("div");
    bar.className = "scroll-progress is-empty";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = "scroll-progress__bar";
    bar.appendChild(fill);
    document.body.appendChild(bar);

    // the sticky header to sit under
    const header = [document.querySelector("[data-scroll-progress-anchor]"), document.querySelector("[data-nav]")]
      .concat(Array.from(document.querySelectorAll("header")))
      .find((el) => el && /^(fixed|sticky)$/.test(getComputedStyle(el).position)) || null;
    const place = () => {
      let top = 0;
      if (header) {
        const cs = getComputedStyle(header);
        top = Math.max(0, (parseFloat(cs.top) || 0) + header.offsetHeight - (parseFloat(cs.borderBottomWidth) || 0));
      }
      bar.style.top = top + "px";
    };

    let max = 0, shown = -1, queued = false;
    const measure = () => { max = document.documentElement.scrollHeight - innerHeight; };
    const update = () => {
      queued = false;
      const y = scrollY;
      // a page too short to scroll counts as read to the end; within 1px of the bottom counts as the bottom
      const p = max <= 1 || max - y <= 1 ? 1 : Math.min(Math.max(y / max, 0), 1);
      const v = Math.round(p * 10000) / 100;   // percent, in 0.01 steps
      if (v === shown) return;
      shown = v;
      fill.style.transform = "translate3d(" + (v - 100) + "%,0,0)";
      bar.classList.toggle("is-empty", v === 0);
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    const remeasure = () => { place(); measure(); queue(); };

    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", remeasure);
    addEventListener("load", remeasure);
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(remeasure);
      ro.observe(document.body);
      if (header) ro.observe(header);
    }
    place();
    measure();
    update();
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
