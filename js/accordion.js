const ROOT = "[data-accordion]";

export function initAccordion() {
  const items = Array.prototype.slice.call(document.querySelectorAll(ROOT + " details"));
  if (!items.length) return;

  items.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      items.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });
}
