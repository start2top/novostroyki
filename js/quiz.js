import { COPY } from "./copy.js";

const QUIZ = "[data-quiz]";
const STEP = "[data-quiz-step]";
const PROGRESS = "[data-quiz-progress]";
const BACK = "[data-quiz-back]";
const NEXT = "[data-quiz-next]";
const SUBMIT = "[data-quiz-submit]";

export function initQuiz() {
  const quiz = document.querySelector(QUIZ);
  if (!quiz) return;

  const steps = Array.prototype.slice.call(quiz.querySelectorAll(STEP));
  const progress = quiz.querySelector(PROGRESS);
  const back = quiz.querySelector(BACK);
  const next = quiz.querySelector(NEXT);
  const submit = quiz.querySelector(SUBMIT);
  let current = 1;

  function clearStepError(step) {
    const error = step.querySelector(".field__error");
    if (!error) return;
    error.hidden = true;
    error.textContent = "";
    step.removeAttribute("aria-invalid");
  }

  function showStep(step) {
    current = step;
    quiz.setAttribute("data-step", String(step));
    steps.forEach(function (item, index) {
      item.classList.toggle("is-active", index + 1 === step);
    });
    if (progress) progress.textContent = "Шаг " + step + " из " + steps.length;
    if (back) back.hidden = step === 1;
    if (next) next.hidden = step === steps.length;
    if (submit) submit.hidden = step !== steps.length;
  }

  function stepIsValid(step) {
    const radios = step.querySelectorAll("input[type='radio']");
    if (!radios.length) return true;
    const name = radios[0].name;
    const checked = step.querySelector("input[name='" + name + "']:checked");
    const error = step.querySelector(".field__error");
    if (checked) {
      clearStepError(step);
      return true;
    }
    if (error) {
      error.hidden = false;
      error.textContent = COPY.quizError;
    }
    step.setAttribute("aria-invalid", "true");
    return false;
  }

  if (next) {
    next.addEventListener("click", function () {
      const step = steps[current - 1];
      if (!stepIsValid(step)) return;
      if (current < steps.length) showStep(current + 1);
    });
  }

  if (back) {
    back.addEventListener("click", function () {
      if (current > 1) showStep(current - 1);
    });
  }

  quiz.addEventListener("lead:success", function () {
    quiz.reset();
    showStep(1);
  });

  showStep(1);
}
