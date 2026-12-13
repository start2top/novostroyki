import { COPY } from "./copy.js";

function fieldOf(input) {
  return input.closest(".field") || input.closest(".check") || input.closest("fieldset");
}

export function clearErrors(form) {
  form.querySelectorAll(".field__error").forEach(function (error) {
    error.hidden = true;
    error.textContent = "";
  });
  form.querySelectorAll("[aria-invalid='true']").forEach(function (field) {
    field.removeAttribute("aria-invalid");
  });
}

export function showError(input, message) {
  const field = fieldOf(input);
  if (!field) return;
  const error = field.querySelector(".field__error");
  if (!error) return;
  error.hidden = false;
  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
  if (error.id) input.setAttribute("aria-describedby", error.id);
}

export function phoneOk(value) {
  const digits = (value || "").replace(/\D/g, "");
  if (digits.length === 11 && (digits.charAt(0) === "7" || digits.charAt(0) === "8")) return true;
  return digits.length === 10 && digits.charAt(0) === "9";
}

export function readValue(form, name) {
  const fields = form.querySelectorAll("[name='" + name + "']");
  if (!fields.length) return "";
  const first = fields[0];
  if (first.type === "radio") {
    const checked = form.querySelector("[name='" + name + "']:checked");
    if (!checked) return "";
    return checked.getAttribute("data-label") || checked.value;
  }
  if (first.type === "checkbox") return first.checked ? "yes" : "";
  return (first.value || "").trim();
}

export function setStatus(form, type, message) {
  form.classList.remove("is-pending", "is-success", "is-error");
  if (type) form.classList.add("is-" + type);
  const status = form.querySelector("[data-status]");
  if (!status) return;
  status.className = "form__status" + (type ? " form__status--" + type : "");
  status.textContent = message || "";
}

export function validate(form) {
  clearErrors(form);
  let valid = true;
  const name = form.querySelector("[name='name']");
  const phone = form.querySelector("[name='phone']");
  const consent = form.querySelector("[name='consent']");

  if (name && name.value.trim().length < 2) {
    showError(name, COPY.nameError);
    valid = false;
  }

  if (phone && !phoneOk(phone.value)) {
    showError(phone, COPY.phoneError);
    valid = false;
  }

  if (consent && !consent.checked) {
    showError(consent, COPY.consentError);
    valid = false;
  }

  const quizStep = form.querySelector("[data-quiz-step].is-active");
  if (quizStep) {
    const radios = quizStep.querySelectorAll("input[type='radio']");
    if (radios.length && !quizStep.querySelector("input[type='radio']:checked")) {
      const error = quizStep.querySelector(".field__error");
      if (error) {
        error.hidden = false;
        error.textContent = COPY.quizError;
      }
      valid = false;
    }
  }

  return valid;
}
