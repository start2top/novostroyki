import { COPY } from "./copy.js";
import { getLeadDraft } from "./draft.js";
import { clearErrors, setStatus } from "./validate.js";

const DIALOG = "[data-lead-dialog]";
const OPEN = "[data-open-lead]";
const CLOSE = "[data-close-modal]";
const HIDDEN = ["source", "budget", "rooms", "location", "purchase", "complex"];

function setHidden(form, name, value) {
  const field = form.querySelector("input[type='hidden'][name='" + name + "']");
  if (field) field.value = value || "";
}

export function initModal() {
  const dialog = document.querySelector(DIALOG);
  if (!dialog) return;

  let lastTrigger = null;

  function openModal(trigger) {
    const form = dialog.querySelector("[data-lead-form]");
    if (!form) return;

    const source = trigger.getAttribute("data-source") || "header";
    const complexName = trigger.getAttribute("data-complex") || "";
    const title = dialog.querySelector("[data-modal-title]");
    const text = dialog.querySelector("[data-modal-text]");
    const recap = dialog.querySelector("[data-modal-recap]");
    const submit = form.querySelector("[type='submit']");
    const draft = getLeadDraft();

    clearErrors(form);
    setStatus(form, "", "");
    HIDDEN.forEach(function (name) {
      setHidden(form, name, "");
    });
    setHidden(form, "source", source);
    form.setAttribute("data-purpose", source);
    if (recap) {
      recap.hidden = true;
      recap.textContent = "";
    }

    if (source === "picker") {
      setHidden(form, "budget", draft.budget || "");
      setHidden(form, "rooms", draft.rooms || "");
      setHidden(form, "location", draft.location || "");
      if (recap && draft.recap) {
        recap.hidden = false;
        recap.textContent = draft.recap;
      }
    }

    if (complexName) setHidden(form, "complex", complexName);
    if (title) title.textContent = COPY.titles[source] || COPY.titles.header;
    if (text) text.textContent = COPY.descriptions[source] || COPY.descriptions.header;
    if (submit) submit.textContent = COPY.buttons[source] || COPY.buttons.header;

    lastTrigger = trigger;
    if (typeof dialog.showModal === "function") dialog.showModal();
    const name = form.querySelector("[name='name']");
    if (name) name.focus();
  }

  document.addEventListener("click", function (event) {
    const trigger = event.target.closest(OPEN);
    if (!trigger) return;
    event.preventDefault();
    openModal(trigger);
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  });

  const closeButton = dialog.querySelector(CLOSE);
  if (closeButton) {
    closeButton.addEventListener("click", function () {
      dialog.close();
    });
  }
}
