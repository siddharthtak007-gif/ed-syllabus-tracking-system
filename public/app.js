const syllabusCatalog = {
  "SSC CHSL": {
    targetDate: "2026-09-15",
    subjects: [
      {
        name: "General Intelligence",
        weight: 32,
        topics: [
          "Analogy basics",
          "Classification sets",
          "Coding-decoding",
          "Series completion",
          "Blood relation",
          "Direction sense"
        ]
      },
      {
        name: "Quantitative Aptitude",
        weight: 28,
        topics: [
          "Number system",
          "Percentage",
          "Ratio and proportion",
          "Simple interest",
          "Time and work",
          "Data interpretation"
        ]
      },
      {
        name: "English Language",
        weight: 20,
        topics: [
          "Error spotting",
          "Cloze test",
          "Vocabulary blocks",
          "Para jumbles"
        ]
      },
      {
        name: "General Awareness",
        weight: 20,
        topics: [
          "Static GK capsules",
          "Polity quick facts",
          "Science snapshots",
          "Current affairs revision"
        ]
      }
    ]
  },
  "SSC CGL": {
    targetDate: "2026-10-20",
    subjects: [
      {
        name: "General Intelligence & Reasoning",
        weight: 30,
        topics: [
          "Syllogism",
          "Seating arrangement",
          "Statement-conclusion",
          "Venn logic",
          "Non-verbal reasoning",
          "Matrix analogy"
        ]
      },
      {
        name: "Quantitative Aptitude",
        weight: 35,
        topics: [
          "Algebra",
          "Geometry",
          "Mensuration",
          "Profit and loss",
          "Average",
          "Data sufficiency"
        ]
      },
      {
        name: "English Comprehension",
        weight: 20,
        topics: [
          "Reading comprehension",
          "Sentence improvement",
          "Idioms and phrases",
          "Active/passive voice"
        ]
      },
      {
        name: "General Awareness",
        weight: 15,
        topics: [
          "Economy basics",
          "History capsules",
          "Geography mapping",
          "Current affairs drill"
        ]
      }
    ]
  },
  UPSC: {
    targetDate: "2026-08-30",
    subjects: [
      {
        name: "Polity",
        weight: 24,
        topics: [
          "Constitution framework",
          "Parliament",
          "Fundamental rights",
          "Judiciary",
          "Federalism"
        ]
      },
      {
        name: "History",
        weight: 20,
        topics: [
          "Ancient India",
          "Medieval India",
          "Modern freedom struggle",
          "Art and culture"
        ]
      },
      {
        name: "Geography & Environment",
        weight: 24,
        topics: [
          "Indian geography",
          "World maps",
          "Climate systems",
          "Ecology basics",
          "Biodiversity"
        ]
      },
      {
        name: "CSAT Aptitude",
        weight: 16,
        topics: [
          "Logical reasoning",
          "Basic numeracy",
          "Decision making",
          "Data interpretation"
        ]
      },
      {
        name: "Economy & Current Affairs",
        weight: 16,
        topics: [
          "Budget and survey",
          "Inflation and banking",
          "Schemes and reports",
          "Current affairs revision"
        ]
      }
    ]
  }
};

const state = {
  exam: "SSC CHSL",
  selectedTopic: "",
  focusArea: "Reasoning",
  difficulty: "Medium",
  questionCount: 5,
  dailyMinutes: 150
};

const examSelect = document.querySelector("#examSelect");
const goalDateInput = document.querySelector("#goalDate");
const studyMinutesInput = document.querySelector("#studyMinutes");
const studyMinutesValue = document.querySelector("#studyMinutesValue");
const todayMiniGoals = document.querySelector("#todayMiniGoals");
const statsGrid = document.querySelector("#statsGrid");
const syllabusBoard = document.querySelector("#syllabusBoard");
const weeklyPlan = document.querySelector("#weeklyPlan");
const topicStrip = document.querySelector("#topicStrip");
const aiStatus = document.querySelector("#aiStatus");
const practiceMeta = document.querySelector("#practiceMeta");
const practiceList = document.querySelector("#practiceList");
const focusAreaSelect = document.querySelector("#focusAreaSelect");
const difficultySelect = document.querySelector("#difficultySelect");
const questionCountSelect = document.querySelector("#questionCountSelect");
const generatePracticeBtn = document.querySelector("#generatePracticeBtn");
const resetProgressBtn = document.querySelector("#resetProgressBtn");

function storageKey() {
  return `prep-pilot-state-${state.exam}`;
}

function safeDomId(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9_-]+/g, "-");
}

function loadProgress() {
  const raw = localStorage.getItem(storageKey());
  return raw ? JSON.parse(raw) : { completedTopics: [], practiceHistory: [] };
}

function saveProgress(progress) {
  localStorage.setItem(storageKey(), JSON.stringify(progress));
}

function getExamData() {
  return syllabusCatalog[state.exam];
}

function getGoalDate() {
  return goalDateInput.value || getExamData().targetDate;
}

function flattenTopics() {
  return getExamData().subjects.flatMap((subject) =>
    subject.topics.map((topic, index) => ({
      id: `${subject.name}-${topic}`.replace(/\s+/g, "-").toLowerCase(),
      subject: subject.name,
      topic,
      weight: Number((subject.weight / subject.topics.length).toFixed(1)),
      estimatedMinutes: Math.max(35, Math.round((subject.weight / subject.topics.length) * 7)),
      order: index
    }))
  );
}

function getDaysRemaining() {
  const today = new Date();
  const target = new Date(getGoalDate());
  const diff = target.getTime() - today.setHours(0, 0, 0, 0);
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function computePlan() {
  const progress = loadProgress();
  const topics = flattenTopics();
  const completedSet = new Set(progress.completedTopics);
  const completed = topics.filter((item) => completedSet.has(item.id));
  const pending = topics.filter((item) => !completedSet.has(item.id));
  const daysRemaining = getDaysRemaining();
  const goalsPerDay = Math.max(1, Math.ceil(pending.length / daysRemaining));
  const todayGoals = pending.slice(0, goalsPerDay);
  const percentComplete = Math.round((completed.length / topics.length) * 100) || 0;
  const avgMinutes = pending.length
    ? Math.round(pending.reduce((sum, item) => sum + item.estimatedMinutes, 0) / pending.length)
    : 0;

  return {
    progress,
    topics,
    completed,
    pending,
    completedSet,
    daysRemaining,
    goalsPerDay,
    todayGoals,
    percentComplete,
    avgMinutes
  };
}

function renderExamPicker() {
  examSelect.innerHTML = Object.keys(syllabusCatalog)
    .map((exam) => `<option ${exam === state.exam ? "selected" : ""}>${exam}</option>`)
    .join("");
  goalDateInput.value = getExamData().targetDate;
  studyMinutesInput.value = state.dailyMinutes;
  studyMinutesValue.textContent = `${state.dailyMinutes} min`;
}

function renderStats(plan) {
  const streak = Math.min(plan.completed.length, 9);
  const atRisk = Math.max(0, plan.pending.length - plan.daysRemaining * plan.goalsPerDay);
  const cards = [
    {
      label: "Syllabus done",
      value: `${plan.percentComplete}%`,
      detail: `${plan.completed.length} of ${plan.topics.length} micro-goals completed`
    },
    {
      label: "Daily target",
      value: `${plan.goalsPerDay}`,
      detail: `${state.dailyMinutes} study minutes mapped into focused tasks`
    },
    {
      label: "Days left",
      value: `${plan.daysRemaining}`,
      detail: `Target date locked for ${getGoalDate()}`
    },
    {
      label: "Momentum",
      value: `${streak} day`,
      detail: atRisk ? `${atRisk} topics need recovery this week` : "Current pace is healthy"
    }
  ];

  statsGrid.innerHTML = cards
    .map(
      (card) => `
        <article class="stat-card">
          <p class="eyebrow">${card.label}</p>
          <h3>${card.value}</h3>
          <p>${card.detail}</p>
        </article>
      `
    )
    .join("");
}

function renderTodayMiniGoals(plan) {
  todayMiniGoals.innerHTML = plan.todayGoals
    .map(
      (goal) => `
        <div class="mini-goal">
          <strong>${goal.topic}</strong>
          <p class="muted">${goal.subject}</p>
        </div>
      `
    )
    .join("");
}

function renderSyllabusBoard(plan) {
  syllabusBoard.innerHTML = plan.topics
    .map((topic) => {
      const isDone = plan.completedSet.has(topic.id);
      const priority = plan.todayGoals.some((goal) => goal.id === topic.id)
        ? "Today"
        : topic.order < 2
          ? "Next up"
          : "Upcoming";

      return `
        <article class="goal-card ${isDone ? "done" : ""}">
          <div class="goal-top">
            <div>
              <p class="eyebrow">${topic.subject}</p>
              <h4>${topic.topic}</h4>
            </div>
            <span class="pill ${isDone ? "primary" : priority === "Today" ? "warning" : "neutral"}">${isDone ? "Done" : priority}</span>
          </div>
          <p>${topic.estimatedMinutes} minute block with roughly ${topic.weight}% exam weight influence.</p>
          <div class="goal-meta">
            <span class="muted">Recommended for ${state.exam}</span>
            <span class="muted">${Math.max(1, Math.round(topic.estimatedMinutes / 25))} pomodoros</span>
          </div>
          <div class="goal-actions">
            <button class="goal-toggle ${isDone ? "undo" : "mark"}" data-goal-id="${topic.id}" data-action="${isDone ? "undo" : "done"}">
              ${isDone ? "Mark pending" : "Mark complete"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderWeeklyPlan(plan) {
  const allPending = [...plan.pending];
  const days = Array.from({ length: 7 }, (_, index) => {
    const items = allPending.splice(0, plan.goalsPerDay);
    const date = new Date();
    date.setDate(date.getDate() + index);
    return {
      label: date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }),
      items
    };
  });

  weeklyPlan.innerHTML = days
    .map(
      (day) => `
        <article class="weekly-day">
          <h4>${day.label}</h4>
          <p>${day.items.length ? day.items.map((item) => item.topic).join(" • ") : "Buffer and revision block"}</p>
        </article>
      `
    )
    .join("");
}

function renderTopicStrip() {
  const preferredSubjects = getExamData().subjects.filter((subject) =>
    state.focusArea === "Reasoning"
      ? /reason|intelligence|csat/i.test(subject.name)
      : /quant|aptitude|csat/i.test(subject.name)
  );
  const fallbackSubjects = getExamData().subjects;
  const subjects = preferredSubjects.length ? preferredSubjects : fallbackSubjects;

  state.selectedTopic ||= subjects[0].name;

  topicStrip.innerHTML = subjects
    .map(
      (subject) => `
        <button class="topic-chip ${state.selectedTopic === subject.name ? "active" : ""}" data-topic="${subject.name}">
          ${subject.name}
        </button>
      `
    )
    .join("");
}

async function refreshAIStatus() {
  try {
    const response = await fetch("/api/health");
    const health = await response.json();
    aiStatus.textContent = health.aiConfigured
      ? `AI ready on ${health.model}`
      : "Fallback mode until API key is added";
    aiStatus.className = `hero-badge ${health.aiConfigured ? "online" : "offline"}`;
  } catch (_error) {
    aiStatus.textContent = "Server check unavailable";
    aiStatus.className = "hero-badge offline";
  }
}

function attachGoalHandlers() {
  document.querySelectorAll("[data-goal-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const progress = loadProgress();
      const topicId = button.dataset.goalId;
      const completedSet = new Set(progress.completedTopics);
      if (button.dataset.action === "done") {
        completedSet.add(topicId);
      } else {
        completedSet.delete(topicId);
      }
      saveProgress({ ...progress, completedTopics: [...completedSet] });
      rerender();
    });
  });
}

function attachTopicHandlers() {
  document.querySelectorAll("[data-topic]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedTopic = button.dataset.topic;
      renderTopicStrip();
      attachTopicHandlers();
    });
  });
}

function renderPracticeQuestions(payload) {
  practiceMeta.innerHTML = `
    <span class="mode-chip ${payload.mode === "openai" ? "online" : "offline"}">${payload.mode === "openai" ? "OpenAI generated" : "Fallback generated"}</span>
    <span>${payload.questions.length} questions for ${payload.metadata.topic}</span>
    ${payload.warning ? `<span>${payload.warning}</span>` : ""}
  `;

  practiceList.innerHTML = payload.questions
    .map((question, index) => {
      const answerId = safeDomId(question.id || `question-${index + 1}`);
      return `
        <article class="question-card">
          <div class="goal-top">
            <div>
              <p class="eyebrow">${question.type}</p>
              <h4>Q${index + 1}. ${question.stem}</h4>
            </div>
            <span class="pill ${payload.mode === "openai" ? "primary" : "warning"}">${payload.mode === "openai" ? "AI set" : "Practice set"}</span>
          </div>
          <ol type="A">
            ${question.options.map((option) => `<li>${option}</li>`).join("")}
          </ol>
          <div class="question-footer">
            <span class="muted">${state.exam} • ${payload.metadata.difficulty}</span>
            <button class="link-button" data-answer-toggle="${answerId}">Show answer</button>
          </div>
          <div class="answer-block" id="answer-${answerId}">
            <strong>Answer:</strong> ${question.answer}
            <p>${question.explanation}</p>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll("[data-answer-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(`#answer-${button.dataset.answerToggle}`);
      target.classList.toggle("visible");
      button.textContent = target.classList.contains("visible") ? "Hide answer" : "Show answer";
    });
  });
}

async function generatePractice() {
  practiceMeta.textContent = "Building a fresh practice set...";
  practiceList.innerHTML = "";

  const response = await fetch("/api/practice/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      exam: state.exam,
      topic: state.selectedTopic || getExamData().subjects[0].name,
      focusArea: state.focusArea,
      difficulty: state.difficulty,
      count: state.questionCount
    })
  });

  const payload = await response.json();
  const progress = loadProgress();
  const history = progress.practiceHistory || [];
  history.unshift({
    at: new Date().toISOString(),
    mode: payload.mode,
    topic: payload.metadata.topic,
    count: payload.questions.length
  });
  saveProgress({ ...progress, practiceHistory: history.slice(0, 12) });
  renderPracticeQuestions(payload);
  rerenderStatsOnly();
}

function rerenderStatsOnly() {
  const plan = computePlan();
  renderStats(plan);
}

function rerender() {
  const plan = computePlan();
  renderStats(plan);
  renderTodayMiniGoals(plan);
  renderSyllabusBoard(plan);
  renderWeeklyPlan(plan);
  renderTopicStrip();
  attachGoalHandlers();
  attachTopicHandlers();
}

examSelect.addEventListener("change", () => {
  state.exam = examSelect.value;
  state.selectedTopic = "";
  goalDateInput.value = getExamData().targetDate;
  rerender();
});

goalDateInput.addEventListener("change", rerender);

studyMinutesInput.addEventListener("input", () => {
  state.dailyMinutes = Number(studyMinutesInput.value);
  studyMinutesValue.textContent = `${state.dailyMinutes} min`;
  rerenderStatsOnly();
});

focusAreaSelect.addEventListener("change", () => {
  state.focusArea = focusAreaSelect.value;
  state.selectedTopic = "";
  renderTopicStrip();
  attachTopicHandlers();
});

difficultySelect.addEventListener("change", () => {
  state.difficulty = difficultySelect.value;
});

questionCountSelect.addEventListener("change", () => {
  state.questionCount = Number(questionCountSelect.value);
});

generatePracticeBtn.addEventListener("click", generatePractice);

resetProgressBtn.addEventListener("click", () => {
  localStorage.removeItem(storageKey());
  rerender();
  practiceMeta.textContent = "Progress reset for the selected exam.";
  practiceList.innerHTML = "";
});

renderExamPicker();
refreshAIStatus();
rerender();
generatePractice();
