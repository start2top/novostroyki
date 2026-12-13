const REVEAL = ".reveal";
const HEADER = ".header";
const SENTINEL = "[data-stuck-sentinel]";
const THRESHOLD = 0.15;

export function initReveal() {
  const nodes = document.querySelectorAll(REVEAL);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach(function (node) {
      node.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: THRESHOLD });

  nodes.forEach(function (node) {
    observer.observe(node);
  });
}

export function initHeaderStuck() {
  const header = document.querySelector(HEADER);
  const sentinel = document.querySelector(SENTINEL);
  if (!header) return;

  if (!sentinel || !("IntersectionObserver" in window)) {
    header.classList.toggle("is-stuck", window.scrollY > 8);
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    const entry = entries[0];
    header.classList.toggle("is-stuck", entry ? !entry.isIntersecting : false);
  });

  observer.observe(sentinel);
}
