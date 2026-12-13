const TOGGLE = "[data-nav-toggle]";
const NAV = "[data-nav]";
const MAIN = "#content";
const FOOTER = ".footer";
const FOCUSABLE = "a[href], button:not([disabled])";

export function initMenu() {
  const toggle = document.querySelector(TOGGLE);
  const nav = document.querySelector(NAV);
  if (!toggle || !nav) return;

  const main = document.querySelector(MAIN);
  const footer = document.querySelector(FOOTER);

  function focusables() {
    return [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll(FOCUSABLE)));
  }

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (main) main.inert = open;
    if (footer) footer.inert = open;
  }

  function closeMenu() {
    if (!nav.classList.contains("is-open")) return;
    setOpen(false);
    toggle.focus();
  }

  toggle.addEventListener("click", function () {
    const open = !nav.classList.contains("is-open");
    setOpen(open);
    if (open) {
      const first = nav.querySelector(FOCUSABLE);
      if (first) first.focus();
    }
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a, [data-open-lead]")) closeMenu();
  });

  document.addEventListener("keydown", function (event) {
    if (!nav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;

    const items = focusables();
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}
