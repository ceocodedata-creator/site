// codedata5: landing page interactions
// Everything here is progressive: the page reads fine without JS, and
// visitors who ask for reduced motion get the final state with no animation.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- mobile menu ----------
const toggle = document.getElementById("navToggle");
const links = document.getElementById("navLinks");

toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});

links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// ---------- count-up prices ----------
const fmtINR = (n) => Math.round(n).toLocaleString("en-IN");

function countUp(el) {
  const target = Number(el.dataset.count);
  if (!target || reduceMotion) return;
  const start = performance.now();
  const dur = 1100;
  const from = target * 0.35;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = fmtINR(from + (target - from) * eased);
    if (t < 1) requestAnimationFrame(tick);
    else el.textContent = fmtINR(target);
  };
  requestAnimationFrame(tick);
}

// ---------- reveal on scroll (+ count-up and line drawing) ----------
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      entry.target.querySelectorAll(".num[data-count]").forEach(countUp);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal, .draw").forEach((el) => observer.observe(el));

// ---------- scroll progress bar and compact nav ----------
const bar = document.getElementById("progress");
const nav = document.querySelector(".nav");
let ticking = false;

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? window.scrollY / max : 0;
  if (bar) bar.style.transform = `scaleX(${p})`;
  nav.classList.toggle("scrolled", window.scrollY > 24);
  ticking = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true }
);
onScroll();

// ---------- highlight the nav link of the section in view ----------
const navMap = new Map();
links.querySelectorAll('a[href^="#"]:not(.btn)').forEach((a) => {
  const sec = document.querySelector(a.getAttribute("href"));
  if (sec) navMap.set(sec, a);
});
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const a = navMap.get(entry.target);
      if (!a) return;
      if (entry.isIntersecting) {
        navMap.forEach((l) => l.removeAttribute("aria-current"));
        a.setAttribute("aria-current", "true");
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navMap.forEach((_, sec) => spy.observe(sec));

// ---------- code card: type the lines in one by one ----------
const code = document.querySelector(".code-card code");
if (code && !reduceMotion) {
  const lines = code.innerHTML.split("\n");
  code.innerHTML = lines
    .map((l, i) => `<span class="ln" style="--i:${i};--n:${Math.max(4, l.replace(/<[^>]+>/g, "").length)}">${l}</span>`)
    .join("\n");
  code.classList.add("typing");
}

// ---------- pointer effects (desktop only) ----------
if (finePointer && !reduceMotion) {
  // hero parallax: shapes drift with the mouse
  const art = document.getElementById("heroArt");
  if (art) {
    const layers = art.querySelectorAll("[data-depth]");
    window.addEventListener("mousemove", (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      layers.forEach((el) => {
        const d = parseFloat(el.dataset.depth) * 30;
        // use the `translate` property so it doesn't fight CSS rotate animations
        el.style.translate = `${x * d}px ${y * d}px`;
      });
    });
  }

  // spotlight that follows the pointer on cards
  document.querySelectorAll(".card, .price, .work-card").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // gentle 3D tilt on price and work cards
  document.querySelectorAll(".tilt").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", `${x * 8}deg`);
      el.style.setProperty("--rx", `${-y * 8}deg`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--rx", "0deg");
    });
  });

  // buttons lean towards the pointer
  document.querySelectorAll(".btn").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      btn.style.translate = `${x}px ${y}px`;
    });
    btn.addEventListener("pointerleave", () => (btn.style.translate = ""));
  });
}
