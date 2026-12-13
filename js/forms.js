(function () {
  var config = window.SITE_CONFIG || {};
  var endpoint = (config.leadEndpoint || "").trim();
  var dialog = document.querySelector("[data-lead-dialog]");
  var lastTrigger = null;

  var titles = {
    header: "Подобрать квартиру в Оренбурге",
    sticky: "Подобрать квартиру в Оренбурге",
    picker: "Получить варианты под запрос",
    complex: "Узнать цену в этом ЖК"
  };

  var descriptions = {
    header: "Оставьте имя и телефон. Партнёр свяжется и предложит квартиры в новостройках Оренбурга.",
    sticky: "Оставьте имя и телефон. Партнёр свяжется и предложит квартиры в новостройках Оренбурга.",
    picker: "Передадим бюджет, локацию и число комнат. Партнёр предложит квартиры из подходящих комплексов.",
    complex: "Партнёр уточнит актуальную цену и наличие квартир в выбранном комплексе."
  };

  function fieldOf(input) {
    return input.closest(".field") || input.closest(".check") || input.closest("fieldset");
  }

  function clearErrors(form) {
    form.querySelectorAll(".field__error").forEach(function (error) {
      error.hidden = true;
      error.textContent = "";
    });
    form.querySelectorAll("[aria-invalid='true']").forEach(function (field) {
      field.removeAttribute("aria-invalid");
    });
  }

  function showError(input, message) {
    var field = fieldOf(input);
    if (!field) return;
    var error = field.querySelector(".field__error");
    if (!error) return;
    error.hidden = false;
    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
    if (error.id) input.setAttribute("aria-describedby", error.id);
  }

  function phoneOk(value) {
    var digits = (value || "").replace(/\D/g, "");
    if (digits.length === 11 && (digits.charAt(0) === "7" || digits.charAt(0) === "8")) return true;
    return digits.length === 10 && digits.charAt(0) === "9";
  }

  function readValue(form, name) {
    var fields = form.querySelectorAll("[name='" + name + "']");
    if (!fields.length) return "";
    var first = fields[0];
    if (first.type === "radio") {
      var checked = form.querySelector("[name='" + name + "']:checked");
      if (!checked) return "";
      return checked.getAttribute("data-label") || checked.value;
    }
    if (first.type === "checkbox") return first.checked ? "yes" : "";
    return (first.value || "").trim();
  }

  function setStatus(form, type, message) {
    var status = form.querySelector("[data-status]");
    if (!status) return;
    status.className = "form__status" + (type ? " form__status--" + type : "");
    status.textContent = message || "";
  }

  function validate(form) {
    clearErrors(form);
    var valid = true;
    var name = form.querySelector("[name='name']");
    var phone = form.querySelector("[name='phone']");
    var consent = form.querySelector("[name='consent']");
    var budget = form.querySelector("select[name='budget']");

    if (name && name.value.trim().length < 2) {
      showError(name, "Введите имя");
      valid = false;
    }

    if (phone && !phoneOk(phone.value)) {
      showError(phone, "Укажите телефон в формате +7 900 000-00-00");
      valid = false;
    }

    if (budget && !budget.value) {
      showError(budget, "Выберите бюджет");
      valid = false;
    }

    if (consent && !consent.checked) {
      showError(consent, "Нужно согласие на обработку персональных данных");
      valid = false;
    }

    var quizStep = form.querySelector("[data-quiz-step].is-active");
    if (quizStep) {
      var radios = quizStep.querySelectorAll("input[type='radio']");
      if (radios.length && !quizStep.querySelector("input[type='radio']:checked")) {
        var error = quizStep.querySelector(".field__error");
        if (error) {
          error.hidden = false;
          error.textContent = "Выберите вариант";
        }
        valid = false;
      }
    }

    return valid;
  }

  function payload(form) {
    return {
      name: readValue(form, "name"),
      phone: readValue(form, "phone"),
      consent: true,
      source: readValue(form, "source"),
      budget: readValue(form, "budget"),
      rooms: readValue(form, "rooms"),
      location: readValue(form, "location"),
      purchase: readValue(form, "purchase"),
      complex: readValue(form, "complex"),
      page: document.title
    };
  }

  function submitForm(form) {
    if (!validate(form)) return;

    if (!endpoint) {
      setStatus(form, "error", "Приём заявок ещё не подключён. Данные никуда не отправлены.");
      return;
    }

    var button = form.querySelector("[type='submit']");
    var initialText = button ? button.textContent : "";
    if (button) {
      button.disabled = true;
      button.textContent = "Отправляем…";
    }
    setStatus(form, "pending", "Отправляем заявку…");

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload(form)),
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined
    })
      .then(function (response) {
        if (!response.ok) throw new Error("status");
        setStatus(form, "success", "Заявка отправлена. Партнёр свяжется и предложит квартиры из каталога.");
        form.reset();
        form.dispatchEvent(new CustomEvent("lead:success"));
      })
      .catch(function () {
        setStatus(form, "error", "Не удалось отправить заявку. Попробуйте ещё раз.");
      })
      .then(function () {
        if (button) {
          button.disabled = false;
          button.textContent = initialText;
        }
      });
  }

  document.querySelectorAll("[data-lead-form]").forEach(function (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitForm(form);
    });
  });

  function setHidden(form, name, value) {
    var field = form.querySelector("input[type='hidden'][name='" + name + "']");
    if (field) field.value = value || "";
  }

  function openModal(trigger) {
    if (!dialog) return;
    var form = dialog.querySelector("[data-lead-form]");
    if (!form) return;

    var source = trigger.getAttribute("data-source") || "header";
    var complexName = trigger.getAttribute("data-complex") || "";
    var title = dialog.querySelector("[data-modal-title]");
    var text = dialog.querySelector("[data-modal-text]");
    var recap = dialog.querySelector("[data-modal-recap]");
    var complexField = form.querySelector("[name='complex']");
    var draft = window.SITE_LEAD_DRAFT || {};

    clearErrors(form);
    setStatus(form, "", "");
    setHidden(form, "source", source);
    setHidden(form, "budget", "");
    setHidden(form, "rooms", "");
    setHidden(form, "location", "");
    setHidden(form, "purchase", "");
    if (complexField) complexField.value = "";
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

    if (complexName && complexField) complexField.value = complexName;
    if (title) title.textContent = titles[source] || titles.header;
    if (text) text.textContent = descriptions[source] || descriptions.header;

    lastTrigger = trigger;
    if (typeof dialog.showModal === "function") dialog.showModal();
    var name = form.querySelector("[name='name']");
    if (name) name.focus();
  }

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-open-lead]");
    if (!trigger || !dialog) return;
    event.preventDefault();
    openModal(trigger);
  });

  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    });

    var closeButton = dialog.querySelector("[data-close-modal]");
    if (closeButton) {
      closeButton.addEventListener("click", function () {
        dialog.close();
      });
    }
  }
})();
