import { BUDGET_LABELS, LOCATION_LABELS } from "./data.js";
import { setLeadDraft } from "./draft.js";
import { applyCatalog, matchLead } from "./filters.js";

const PICKER = "[data-picker]";
const SHOW = "[data-show-matches]";
const RESULT_TEXT = "[data-picker-result-text]";
const CATALOG_ID = "novostroyki";

export function initPicker(catalog) {
  if (!catalog) return;

  const picker = document.querySelector(PICKER);
  const show = document.querySelector(SHOW);
  const resultText = document.querySelector(RESULT_TEXT);
  if (!show || !picker) return;

  const { state, cards, count, empty, result } = catalog;

  picker.addEventListener("submit", function (event) {
    event.preventDefault();
    show.click();
  });

  show.addEventListener("click", function () {
    const budgetInput = picker.querySelector("input[name='budget']:checked");
    const locationInput = picker.querySelector("input[name='location']:checked");
    const roomsInput = picker.querySelector("input[name='rooms']:checked");
    state.budget = budgetInput ? budgetInput.value : "any";
    state.location = locationInput ? locationInput.value : "any";
    applyCatalog(state, cards, count, empty);

    const rooms = roomsInput ? roomsInput.getAttribute("data-label") || "" : "";
    const budgetText = BUDGET_LABELS[state.budget] || BUDGET_LABELS.any;
    const locationText = LOCATION_LABELS[state.location] || LOCATION_LABELS.any;
    const visible = cards.filter(function (card) { return !card.hidden; }).length;
    let sentence = visible
      ? matchLead(visible) + " под бюджет " + budgetText + " и локацию «" + locationText + "»."
      : "По этим параметрам в подборке пока нет подходящего комплекса. Оставьте заявку — подберём варианты лично.";
    if (rooms && rooms !== "не важно") sentence += " Комнаты: " + rooms + " — учтём при подборе.";

    setLeadDraft({
      budget: budgetText,
      rooms: rooms,
      location: locationText,
      recap: sentence
    });

    if (resultText) resultText.textContent = sentence;
    if (result) result.hidden = false;

    const catalogNode = document.getElementById(CATALOG_ID);
    if (!catalogNode) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    catalogNode.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}
