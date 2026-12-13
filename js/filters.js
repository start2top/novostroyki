import { BUDGET_RANGES } from "./data.js";

const SELECTORS = {
  grid: "[data-catalog]",
  count: "[data-count]",
  empty: "[data-empty]",
  reset: "[data-filter-reset]",
  result: "[data-picker-result]"
};

function examplesWord(n) {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return "пример";
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "примера";
  return "примеров";
}

function countText(n) {
  const n10 = n % 10;
  const n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return "Показан " + n + " пример";
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "Показаны " + n + " примера";
  return "Показано " + n + " примеров";
}

export function matchLead(n) {
  if (n % 10 === 1 && n % 100 !== 11) return "Подходит " + n + " " + examplesWord(n);
  return "Подходят " + n + " " + examplesWord(n);
}

export function applyCatalog(state, cards, count, empty) {
  let visible = 0;
  cards.forEach(function (card) {
    const min = Number(card.getAttribute("data-price-min"));
    const max = Number(card.getAttribute("data-price-max"));
    const location = card.getAttribute("data-location");
    const range = BUDGET_RANGES[state.budget];
    const budgetOk = state.budget === "any" || (min <= range[1] && range[0] <= max);
    const locationOk = state.location === "any" || location === state.location;
    card.hidden = !(budgetOk && locationOk);
    if (!card.hidden) visible += 1;
  });
  if (count) count.textContent = countText(visible);
  if (empty) empty.hidden = visible !== 0;
  return visible;
}

export function initFilters() {
  const grid = document.querySelector(SELECTORS.grid);
  if (!grid) return null;

  const cards = Array.prototype.slice.call(grid.querySelectorAll("[data-price-min]"));
  const count = document.querySelector(SELECTORS.count);
  const empty = document.querySelector(SELECTORS.empty);
  const result = document.querySelector(SELECTORS.result);
  const state = { budget: "any", location: "any" };

  const reset = document.querySelector(SELECTORS.reset);
  if (reset) {
    reset.addEventListener("click", function () {
      state.budget = "any";
      state.location = "any";
      if (result) result.hidden = true;
      applyCatalog(state, cards, count, empty);
    });
  }

  applyCatalog(state, cards, count, empty);
  return { state, cards, count, empty, result };
}
