(function () {
  var quiz = document.querySelector("[data-quiz]");
  if (!quiz) return;

  var steps = Array.prototype.slice.call(quiz.querySelectorAll("[data-quiz-step]"));
  var progress = quiz.querySelector("[data-quiz-progress]");
  var back = quiz.querySelector("[data-quiz-back]");
  var next = quiz.querySelector("[data-quiz-next]");
  var submit = quiz.querySelector("[data-quiz-submit]");
  var current = 1;

  function clearStepError(step) {
    var error = step.querySelector(".field__error");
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
    var radios = step.querySelectorAll("input[type='radio']");
    if (!radios.length) return true;
    var name = radios[0].name;
    var checked = step.querySelector("input[name='" + name + "']:checked");
    var error = step.querySelector(".field__error");
    if (checked) {
      clearStepError(step);
      return true;
    }
    if (error) {
      error.hidden = false;
      error.textContent = "Выберите вариант";
    }
    step.setAttribute("aria-invalid", "true");
    return false;
  }

  if (next) {
    next.addEventListener("click", function () {
      var step = steps[current - 1];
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
})();
