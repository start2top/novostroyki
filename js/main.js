(function () {
  var config = window.SITE_CONFIG || {};
  var phone = (config.phoneDisplay || "").trim();
  var phoneHref = (config.phoneHref || "").trim();
  var email = (config.email || "").trim();

  if (phone && phoneHref) {
    document.querySelectorAll("[data-phone-slot]").forEach(function (slot) {
      slot.hidden = false;
      slot.textContent = phone;
      if (slot.tagName === "A") slot.setAttribute("href", phoneHref);
    });
  }

  if (email) {
    document.querySelectorAll("[data-email-slot]").forEach(function (slot) {
      slot.textContent = "";
      var link = document.createElement("a");
      link.href = "mailto:" + email;
      link.textContent = email;
      slot.appendChild(link);
    });
  }

  var nodes = document.querySelectorAll(".reveal");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach(function (node) {
      node.classList.add("is-visible");
    });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  nodes.forEach(function (node) {
    observer.observe(node);
  });
})();
