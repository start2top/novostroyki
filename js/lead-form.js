import { COPY } from "./copy.js";
import { readValue, setStatus, validate } from "./validate.js";

const FORM = "[data-lead-form]";
const TIMEOUT = 20000;

function payload(form) {
  return {
    name: readValue(form, "name"),
    phone: readValue(form, "phone"),
    consent: true,
    source: readValue(form, "source") || form.getAttribute("data-purpose") || "",
    budget: readValue(form, "budget"),
    rooms: readValue(form, "rooms"),
    location: readValue(form, "location"),
    purchase: readValue(form, "purchase"),
    complex: readValue(form, "complex"),
    page: document.title
  };
}

function successText(form) {
  const purpose = form.getAttribute("data-purpose") || readValue(form, "source") || "default";
  return COPY.success[purpose] || COPY.success.default;
}

function submitForm(form, endpoint) {
  if (!validate(form)) return;

  if (!endpoint) {
    setStatus(form, "error", COPY.noEndpoint);
    return;
  }

  const button = form.querySelector("[type='submit']");
  const initialText = button ? button.textContent : "";
  if (button) {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = COPY.sendButton;
  }
  setStatus(form, "pending", COPY.sending);

  fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    body: JSON.stringify(payload(form)),
    signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(TIMEOUT) : undefined
  })
    .then(function (response) {
      if (!response.ok) throw new Error("status");
      setStatus(form, "success", successText(form));
      form.reset();
      form.dispatchEvent(new CustomEvent("lead:success"));
    })
    .catch(function () {
      setStatus(form, "error", COPY.fail);
    })
    .then(function () {
      if (button) {
        button.disabled = false;
        button.removeAttribute("aria-busy");
        button.textContent = initialText;
      }
    });
}

export function initLeadForms(config) {
  const endpoint = (config.leadEndpoint || "").trim();
  document.querySelectorAll(FORM).forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitForm(form, endpoint);
    });
  });
}
