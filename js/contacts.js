const PHONE = "[data-phone-slot]";
const EMAIL = "[data-email-slot]";

export function initContacts(config) {
  const phone = (config.phoneDisplay || "").trim();
  const phoneHref = (config.phoneHref || "").trim();
  const email = (config.email || "").trim();

  if (phone && phoneHref) {
    document.querySelectorAll(PHONE).forEach(function (slot) {
      slot.hidden = false;
      slot.textContent = phone;
      if (slot.tagName === "A") slot.setAttribute("href", phoneHref);
    });
  }

  if (!email) return;

  document.querySelectorAll(EMAIL).forEach(function (slot) {
    slot.textContent = "";
    const link = document.createElement("a");
    link.href = "mailto:" + email;
    link.textContent = email;
    slot.appendChild(link);
  });
}
