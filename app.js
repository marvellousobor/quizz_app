"use strict"; //prevents accidental global variables and typos

/* DATA — Questions Bank */

const QUESTIONS = [
  {
    question: "In what year did Nigeria gain independence from British rule?",
    options: ["1958", "1960", "1962", "1966"],
    correctIndex: 1,
  },
  {
    question: "Who was Nigeria's first President after independence?",
    options: [
      "Nnamdi Azikiwe",
      "Aguiyi Ironsi",
      "Yakubu Gowon",
      "Shehu Shagari",
    ],
    correctIndex: 0,
  },
  {
    question: "Which ethnic group is dominant in Northern Nigeria?",
    options: ["Yoruba", "Igbo", "Hausa-Fulani", "Ijaw"],
    correctIndex: 2,
  },
  {
    question: "How long did the Nigerian-Biafran War last?",
    options: ["1 year", "2 years", "3 years", "5 years"],
    correctIndex: 2,
  },
  {
    question: "What was the capital of Nigeria before Abuja?",
    options: ["Kano", "Lagos", "Ibadan", "Port Harcourt"],
    correctIndex: 1,
  },
  {
    question: "In what year was Abuja officially made the capital city?",
    options: ["1976", "1982", "1991", "1993"],
    correctIndex: 2,
  },
  // {
  //   question:
  //     'Which military ruler introduced the "Structural Adjustment Program" in Nigeria?',
  //   options: [
  //     "Yakubu Gowon",
  //     "Ibrahim Babangida",
  //     "Sani Abacha",
  //     "Ernest Shonekan",
  //   ],
  //   correctIndex: 1,
  // },
  // {
  //   question: "What was the name of Nigeria's first Republic?",
  //   options: [
  //     "First Nigerian Republic",
  //     "Federal Republic of Nigeria",
  //     "Nigerian Federation",
  //     "Republic of Nigeria",
  //   ],
  //   correctIndex: 0,
  // },
  // {
  //   question: "How many regions did Nigeria have at independence in 1960?",
  //   options: ["2", "3", "4", "5"],
  //   correctIndex: 1,
  // },
  // {
  //   question: "Who was Nigeria's first Prime Minister after independence?",
  //   options: [
  //     "Nnamdi Azikiwe",
  //     "Abubakar Tafawa Balewa",
  //     "Aguiyi Ironsi",
  //     "Gowon",
  //   ],
  //   correctIndex: 1,
  // },
  // {
  //   question:
  //     "In which year did Nigeria return to democracy after military rule?",
  //   options: ["1992", "1993", "1999", "2003"],
  //   correctIndex: 2,
  // },
  // {
  //   question:
  //     'Which Nigerian leader is known for the "War Against Indiscipline" campaign?',
  //   options: [
  //     "Yakubu Gowon",
  //     "Muhammadu Buhari",
  //     "Ibrahim Babangida",
  //     "Ernest Shonekan",
  //   ],
  //   correctIndex: 1,
  // },
  // {
  //   question: "What was the main cause of the Nigerian-Biafran War?",
  //   options: [
  //     "Oil disputes",
  //     "Secession attempt by the Southeast",
  //     "Religious conflict",
  //     "Colonial borders",
  //   ],
  //   correctIndex: 1,
  // },
  // {
  //   question: "How many states did Nigeria have when it gained independence?",
  //   options: ["12", "19", "21", "30"],
  //   correctIndex: 0,
  // },
  // {
  //   question: 'Which Nigerian city is known as the "Centre of Excellence"?',
  //   options: ["Kano", "Port Harcourt", "Lagos", "Enugu"],
  //   correctIndex: 2,
  // },
];

const TIMER_SECONDS = 15;
const QUESTIONS_PER_GAME = 10;
const OPTION_LABELS = ["A", "B", "C", "D"];

/* STATE — Single source of truth */

let state = {
  questions: [], // shuffled subset of QUESTIONS
  currentIndex: 0, // index into state.questions
  score: 0, // number of correct answers
  timeRemaining: TIMER_SECONDS,
  timerId: null, // setInterval handle
  answered: [], // array of { question, options, correctIndex, selectedIndex, wasCorrect }
  isAnswered: false, // whether current question has been answered
};

function resetState() {
  clearInterval(state.timerId);
  state.questions = shuffle(QUESTIONS).slice(0, QUESTIONS_PER_GAME);
  state.currentIndex = 0;
  state.score = 0;
  state.timeRemaining = TIMER_SECONDS;
  state.timerId = null;
  state.answered = [];
  state.isAnswered = false;
}

/* UTILITIES */

/** * This Fisher-Yates
 */
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Show a screen by removing 'hidden' from it,
 * and hiding all other screens. Uses classList only.
 */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((screen) => {
    if (screen.id === id) {
      screen.classList.remove("hidden");
    } else {
      screen.classList.add("hidden");
    }
  });
}

/* TIMER */

function startTimer() {
  state.timeRemaining = TIMER_SECONDS;
  renderTimer();

  state.timerId = setInterval(() => {
    state.timeRemaining -= 1;
    renderTimer();

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerId);
      handleTimeout();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(state.timerId);
  state.timerId = null;
}

function renderTimer() {
  const el = document.getElementById("timerDisplay");
  el.textContent = state.timeRemaining;
  el.setAttribute("aria-label", `${state.timeRemaining} seconds remaining`);

  // Remove all urgency classes first
  el.classList.remove("warn", "danger");

  if (state.timeRemaining <= 5) {
    el.classList.add("danger");
  } else if (state.timeRemaining <= 9) {
    el.classList.add("warn");
  }
}

function handleTimeout() {
  // Record as incorrect with no selection
  recordAnswer(-1);
  highlightCorrectAnswer();
  disableAnswerButtons();

  // Brief pause so the user sees the correct answer, then advance
  setTimeout(advanceQuestion, 1200);
}

/* SCORE */

function updateScoreDisplay() {
  const el = document.getElementById("scoreDisplay");
  el.textContent = state.score;
  el.setAttribute("aria-label", `Score: ${state.score}`);

  // Bump animation — remove then re-add to restart
  el.classList.remove("bump");
  void el.offsetWidth; // force reflow
  el.classList.add("bump");
}

/* DOM — QUESTION SCREEN */

function renderQuestion() {
  const q = state.questions[state.currentIndex];
  const totalQ = state.questions.length;
  const qNumber = state.currentIndex + 1;

  // Question text
  document.getElementById("questionHeading").textContent = q.question;

  // HUD — counter
  const counter = document.getElementById("questionCounter");
  document.getElementById("qCurrent").textContent = qNumber;
  document.getElementById("qTotal").textContent = totalQ;
  counter.setAttribute("aria-label", `Question ${qNumber} of ${totalQ}`);

  // HUD — score
  document.getElementById("scoreDisplay").textContent = state.score;

  // Progress bar
  const pct = (state.currentIndex / totalQ) * 100;
  const progressFill = document.getElementById("progressFill");
  progressFill.style.width = `${pct}%`;
  const progressBar = progressFill.parentElement;
  progressBar.setAttribute("aria-valuenow", Math.round(pct));

  // Render answer buttons
  const grid = document.getElementById("answersGrid");
  grid.innerHTML = ""; // Clear previous buttons

  q.options.forEach((option, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer-btn";
    btn.setAttribute("data-index", idx);
    btn.setAttribute("aria-label", `Option ${OPTION_LABELS[idx]}: ${option}`);

    const label = document.createElement("span");
    label.className = "answer-btn__label";
    label.textContent = OPTION_LABELS[idx];
    label.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.className = "answer-btn__text";
    text.textContent = option;

    btn.appendChild(label);
    btn.appendChild(text);

    btn.addEventListener("click", () => handleAnswerClick(idx));
    grid.appendChild(btn);
  });

  state.isAnswered = false;
}

function disableAnswerButtons() {
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    btn.disabled = true;
  });
}

function highlightCorrectAnswer() {
  const q = state.questions[state.currentIndex];
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    const idx = parseInt(btn.getAttribute("data-index"), 10);
    if (idx === q.correctIndex) {
      btn.classList.add("correct");
    }
  });
}

/* ANSWER EVALUATION */

function handleAnswerClick(selectedIndex) {
  if (state.isAnswered) return; // guard against double-click
  state.isAnswered = true;

  stopTimer();

  const q = state.questions[state.currentIndex];
  const wasCorrect = selectedIndex === q.correctIndex;

  // Increment score
  if (wasCorrect) {
    state.score += 1;
    updateScoreDisplay();
  }

  // Record the answer
  recordAnswer(selectedIndex);

  // Highlight buttons
  document.querySelectorAll(".answer-btn").forEach((btn) => {
    const idx = parseInt(btn.getAttribute("data-index"), 10);
    btn.disabled = true;

    if (idx === q.correctIndex) {
      btn.classList.add("correct");
    } else if (idx === selectedIndex) {
      btn.classList.add("incorrect");
    }
  });

  // Advance after short delay
  setTimeout(advanceQuestion, 1000);
}

function recordAnswer(selectedIndex) {
  const q = state.questions[state.currentIndex];
  state.answered.push({
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    selectedIndex, // -1 if timed out
    wasCorrect: selectedIndex === q.correctIndex,
  });
}

/* NAVIGATION — Advance / End */

function advanceQuestion() {
  state.currentIndex += 1;

  if (state.currentIndex >= state.questions.length) {
    showResults();
  } else {
    renderQuestion();
    startTimer();
  }
}

/* RESULTS SCREEN */

function showResults() {
  showScreen("resultsScreen");

  const total = state.questions.length;
  const score = state.score;
  const percent = Math.round((score / total) * 100);

  // Score percentage display
  document.getElementById("finalPercent").textContent = `${percent}%`;
  document.getElementById("finalScore").textContent = `${score} / ${total}`;

  // Animate the SVG ring
  // Circumference = 2π × 52 ≈ 326.7
  const circumference = 2 * Math.PI * 52;
  const offset = circumference - (percent / 100) * circumference;
  const ring = document.getElementById("ringFill");

  // Small delay so the transition plays after screen is visible
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      ring.style.strokeDashoffset = offset;
    });
  });

  // Colour the ring based on score
  if (percent >= 80) {
    ring.style.stroke = "var(--clr-correct)";
  } else if (percent >= 50) {
    ring.style.stroke = "var(--clr-brand)";
  } else {
    ring.style.stroke = "var(--clr-incorrect)";
  }

  // Performance message
  const msg = getPerformanceMessage(percent);
  document.getElementById("performanceMsg").textContent = msg;

  // Render breakdown list
  renderBreakdown();
}

function getPerformanceMessage(percent) {
  if (percent === 100) return "🏆 Perfect score! Absolutely flawless!";
  if (percent >= 80) return "🔥 Brilliant! You really know your stuff.";
  if (percent >= 60) return "👍 Solid performance — well done!";
  if (percent >= 40) return "📚 Not bad, but there's room to grow.";
  return "💪 Keep studying — you'll smash it next time!";
}

function renderBreakdown() {
  const list = document.getElementById("breakdownList");
  list.innerHTML = ""; // Clear previous results

  state.answered.forEach((record, i) => {
    const li = document.createElement("li");
    li.className = `breakdown-item ${record.wasCorrect ? "breakdown-item--correct" : "breakdown-item--incorrect"}`;
    li.style.animationDelay = `${i * 50}ms`;

    const icon = document.createElement("span");
    icon.className = "breakdown-item__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = record.wasCorrect ? "✓" : "✗";

    const textWrap = document.createElement("div");
    textWrap.className = "breakdown-item__text";

    const qText = document.createElement("p");
    qText.className = "breakdown-item__q";
    qText.textContent = `Q${i + 1}: ${record.question}`;

    const answerLine = document.createElement("p");
    answerLine.className = "breakdown-item__answer";

    if (record.selectedIndex === -1) {
      // Timed out
      const timeoutSpan = document.createElement("span");
      timeoutSpan.textContent = "Time out!";
      answerLine.append("No answer — correct: ");
      const correctSpan = document.createElement("span");
      correctSpan.textContent = record.options[record.correctIndex];
      answerLine.appendChild(correctSpan);
    } else if (record.wasCorrect) {
      answerLine.append("Your answer: ");
      const correctSpan = document.createElement("span");
      correctSpan.textContent = record.options[record.selectedIndex];
      answerLine.appendChild(correctSpan);
    } else {
      answerLine.append("Your answer: ");
      const wrongSpan = document.createElement("span");
      wrongSpan.textContent = record.options[record.selectedIndex];
      answerLine.appendChild(wrongSpan);
      answerLine.append(" · Correct: ");
      const correctSpan = document.createElement("span");
      correctSpan.style.color = "var(--clr-correct)";
      correctSpan.textContent = record.options[record.correctIndex];
      answerLine.appendChild(correctSpan);
    }

    textWrap.appendChild(qText);
    textWrap.appendChild(answerLine);
    li.appendChild(icon);
    li.appendChild(textWrap);
    list.appendChild(li);
  });
}

/* THEME TOGGLE */

function initTheme() {
  // Prefer saved theme, default to dark
  const saved = localStorage.getItem("quizblitz-theme") || "dark";
  setTheme(saved);
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("quizblitz-theme", theme);

  const icon = document.getElementById("themeIcon");
  // In dark mode, show sun (click to go light); in light mode, show moon (click to go dark)
  icon.textContent = theme === "dark" ? "⚪️" : "☾";
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
}

/* EVENT LISTENERS  */

function initEventListeners() {
  // Start button
  document.getElementById("startBtn").addEventListener("click", () => {
    resetState();
    showScreen("questionScreen");
    renderQuestion();
    startTimer();
  });

  // Restart button
  document.getElementById("restartBtn").addEventListener("click", () => {
    // Reset ring animation before going back
    const ring = document.getElementById("ringFill");
    ring.style.transition = "none";
    ring.style.strokeDashoffset = "327";

    resetState();
    showScreen("startScreen");
  });

  // Theme toggle
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
}

/* INIT — Entry point */

function init() {
  initTheme();
  initEventListeners();
  showScreen("startScreen");
}

// Run after DOM is ready (defer attribute on <script> handles this,
// but DOMContentLoaded ensures safety regardless)
document.addEventListener("DOMContentLoaded", init);
