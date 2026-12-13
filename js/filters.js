(function () {
  var grid = document.querySelector("[data-catalog]");
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-price-min]"));
  var count = document.querySelector("[data-count]");
  var empty = document.querySelector("[data-empty]");
  var result = document.querySelector("[data-picker-result]");
  var resultText = document.querySelector("[data-picker-result-text]");
  var picker = document.querySelector("[data-picker]");
  var state = { budget: "any", location: "any" };

  var budgetLabels = {
    any: "любой бюджет",
    to5: "до 5 млн ₽",
    mid: "5–8 млн ₽",
    from8: "от 8 млн ₽"
  };

  var locationLabels = {
    any: "любая локация",
    naberezhnaya: "к набережной Урала",
    lipovaya: "ул. Липовая",
    leninsky: "Ленинский район",
    gagarina: "пр. Гагарина"
  };

  var budgets = {
    to5: [0, 5000000],
    mid: [5000000, 8000000],
    from8: [8000000, Infinity]
  };

  function complexesWord(n) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "комплекс";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "комплекса";
    return "комплексов";
  }

  function countText(n) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return "Показан " + n + " комплекс";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "Показаны " + n + " комплекса";
    return "Показано " + n + " комплексов";
  }

  function matchLead(n) {
    if (n % 10 === 1 && n % 100 !== 11) return "Подходит " + n + " " + complexesWord(n);
    return "Подходят " + n + " " + complexesWord(n);
  }

  function selectedLabel(name) {
    if (!picker) return "";
    var input = picker.querySelector("input[name='" + name + "']:checked");
    if (!input) return "";
    return input.getAttribute("data-label") || "";
  }

  function syncPressed() {
    document.querySelectorAll("[data-budget]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-budget") === state.budget ? "true" : "false");
    });
    document.querySelectorAll("[data-location]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-location") === state.location ? "true" : "false");
    });
  }

  function apply() {
    var visible = 0;
    cards.forEach(function (card) {
      var min = Number(card.getAttribute("data-price-min"));
      var max = Number(card.getAttribute("data-price-max"));
      var location = card.getAttribute("data-location");
      var budgetOk = state.budget === "any" || (min <= budgets[state.budget][1] && budgets[state.budget][0] <= max);
      var locationOk = state.location === "any" || location === state.location;
      var show = budgetOk && locationOk;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (count) count.textContent = countText(visible);
    if (empty) empty.hidden = visible !== 0;
  }

  document.querySelectorAll("[data-budget]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.budget = button.getAttribute("data-budget");
      if (result) result.hidden = true;
      syncPressed();
      apply();
    });
  });

  document.querySelectorAll("[data-location]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.location = button.getAttribute("data-location");
      if (result) result.hidden = true;
      syncPressed();
      apply();
    });
  });

  var reset = document.querySelector("[data-filter-reset]");
  if (reset) {
    reset.addEventListener("click", function () {
      state.budget = "any";
      state.location = "any";
      if (result) result.hidden = true;
      syncPressed();
      apply();
    });
  }

  var show = document.querySelector("[data-show-matches]");
  if (show && picker) {
    picker.addEventListener("submit", function (event) {
      event.preventDefault();
      show.click();
    });

    show.addEventListener("click", function () {
      var budgetInput = picker.querySelector("input[name='budget']:checked");
      var locationInput = picker.querySelector("input[name='location']:checked");
      state.budget = budgetInput ? budgetInput.value : "any";
      state.location = locationInput ? locationInput.value : "any";
      syncPressed();
      apply();

      var rooms = selectedLabel("rooms");
      var budgetText = budgetLabels[state.budget] || "любой бюджет";
      var locationText = locationLabels[state.location] || "любая локация";
      var visible = cards.filter(function (card) { return !card.hidden; }).length;
      var sentence = visible
        ? matchLead(visible) + " — бюджет: " + budgetText + ", локация: " + locationText + "."
        : "В каталоге нет комплекса с таким бюджетом и локацией.";
      if (rooms) sentence += " Комнаты: " + rooms + ". Это пожелание уйдёт партнёру, в карточках комнаты не указаны.";

      window.SITE_LEAD_DRAFT = {
        budget: budgetText,
        rooms: rooms,
        location: locationText,
        recap: sentence
      };

      if (resultText) resultText.textContent = sentence;
      if (result) result.hidden = false;

      var catalog = document.getElementById("novostroyki");
      if (catalog) {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        catalog.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    });
  }

  apply();
})();
