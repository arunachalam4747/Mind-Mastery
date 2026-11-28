/* ==========================================================================
   Mind Mastery – Main Application Script
   Beginner-friendly vanilla JavaScript with LocalStorage persistence.
   Sections:
     1. Storage & Default State
     2. Quotes, Affirmations & Mood Labels
     3. Educational Chapters (English & Telugu)
     4. Helper Functions (HTML escaping, toast, modal, timer cleanup)
     5. Navigation & Page Router
     6. View Renderers (Dashboard, Chapters, Journal, Mood, Settings)
     7. Interactive Tools (Breathing, Anger Pause, Grounding, Plan)
     8. App Initialization
   ========================================================================== */

/* ---------- 1. Storage & Default State ---------- */
const STORAGE_KEY = "mind_mastery_data_v1";

const DEFAULT_DAILY_TASKS = [
  { id: "task-1", text: "Read one wellness lesson for 5 minutes", done: false },
  { id: "task-2", text: "Practice 3 minutes of gentle breathing", done: false },
  { id: "task-3", text: "Record today's mood in the Mood Tracker", done: false },
  { id: "task-4", text: "Write one honest reflection in the Journal", done: false },
  { id: "task-5", text: "Take a 15-minute screen-free break", done: false }
];

const DEFAULT_HABITS = [
  { id: "hab-1", name: "Morning sunlight & hydration", days: [false, false, false, false, false, false, false] },
  { id: "hab-2", name: "10 minutes mindful breathing or silence", days: [false, false, false, false, false, false, false] },
  { id: "hab-3", name: "Focused study / work block (no phone)", days: [false, false, false, false, false, false, false] },
  { id: "hab-4", name: "Evening gratitude & sleep wind-down", days: [false, false, false, false, false, false, false] }
];

const DEFAULT_STATE = {
  userName: "Learner",
  theme: "light",
  lang: "en", // "te" | "en"
  firstUsedDate: new Date().toISOString(),
  nextLearningGoal: "Practice one 5-minute mindful pause and finish the next wellness chapter.",
  growthReflections: [],
  dailyChallenges: {
    assignedByDate: {}, // { "YYYY-MM-DD": "challenge-id" }
    history: []         // [{ dateKey, challengeId, category, title, note, completedAt }]
  },
  completedChapters: [],
  completedSubLessons: [],
  completedTechniques: [],
  daily5MinSpeaking: {
    completedDates: [],
    lastTopic: ""
  },
  favoriteChapters: [],
  favoriteQuotes: [],
  completionDates: {},
  reminderPrefs: {
    enabled: false,
    time: "08:30",
    dismissedDate: "",
    browserNotify: false,
    lastNotifiedDate: ""
  },
  accessibility: {
    fontScale: "normal", // "normal" | "large" | "xlarge"
    readingMode: false,
    reducedMotion: false,
    highContrast: false
  },
  dailyTasks: DEFAULT_DAILY_TASKS,
  learningGoals: [
    { id: "goal-1", text: "Notice overthinking early and switch to one small action", timeframe: "daily", progress: 0, done: false },
    { id: "goal-2", text: "Use a 60-second calm pause before reacting when upset", timeframe: "daily", progress: 0, done: false }
  ],
  weeklySnapshots: [],
  revisionNotes: [],
  achievementDates: {},
  journalEntries: [],
  moodEntries: [],
  transformationPlan: {
    morningRoutine: "Wake up calmly, drink water, avoid phone for 20 minutes, set 1 clear priority.",
    afternoonRoutine: "Take a 5-minute stretch and deep breath break; review focus goal.",
    eveningRoutine: "Write 3 lines in Journal, prepare tomorrow's top task, dim screens 45 mins before sleep.",
    weeklyReview: {
      wins: "",
      challenges: "",
      nextFocus: ""
    },
    habits: DEFAULT_HABITS
  }
};

/**
 * Normalize saved language value strictly to "te" or "en".
 */
function normalizeLang(lang) {
  return lang === "te" ? "te" : "en";
}

/**
 * Normalize goal object while keeping backward compatibility with older saved goals.
 */
function normalizeGoalItem(goal) {
  if (!goal || typeof goal !== "object") return null;
  const done = Boolean(goal.done);
  const progress = typeof goal.progress === "number"
    ? Math.max(0, Math.min(100, Math.round(goal.progress)))
    : (done ? 100 : 0);
  const tf = ["daily", "weekly", "monthly"].includes(goal.timeframe) ? goal.timeframe : "daily";
  return {
    id: String(goal.id || ("goal-" + Date.now())),
    text: String(goal.text || "").trim(),
    timeframe: tf,
    progress,
    done,
    createdAt: goal.createdAt || new Date().toISOString(),
    completedAt: done ? (goal.completedAt || new Date().toISOString()) : ""
  };
}

/**
 * Return local calendar date key as YYYY-MM-DD so daily challenges rotate cleanly each day.
 */
function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Load saved user state from LocalStorage safely while preserving existing data.
 */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = structuredClone(DEFAULT_STATE);
      fresh.firstUsedDate = new Date().toISOString();
      fresh.lang = normalizeLang(fresh.lang);
      return fresh;
    }
    const parsed = JSON.parse(raw);

    // Merge with defaults so missing keys never break older saved data
    const goalsList = Array.isArray(parsed.learningGoals)
      ? parsed.learningGoals.map(normalizeGoalItem).filter(Boolean)
      : structuredClone(DEFAULT_STATE.learningGoals);

    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      userName: typeof parsed.userName === "string" && parsed.userName.trim()
        ? parsed.userName.trim().slice(0, 40)
        : DEFAULT_STATE.userName,
      theme: parsed.theme === "dark" ? "dark" : "light",
      lang: normalizeLang(parsed.lang),
      firstUsedDate: parsed.firstUsedDate || new Date().toISOString(),
      nextLearningGoal: typeof parsed.nextLearningGoal === "string"
        ? parsed.nextLearningGoal.slice(0, 160)
        : DEFAULT_STATE.nextLearningGoal,
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      dailyTasks: Array.isArray(parsed.dailyTasks) ? parsed.dailyTasks : structuredClone(DEFAULT_STATE.dailyTasks),
      journalEntries: Array.isArray(parsed.journalEntries) ? parsed.journalEntries : [],
      moodEntries: Array.isArray(parsed.moodEntries) ? parsed.moodEntries : [],
      growthReflections: Array.isArray(parsed.growthReflections) ? parsed.growthReflections : [],
      learningGoals: goalsList,
      weeklySnapshots: Array.isArray(parsed.weeklySnapshots) ? parsed.weeklySnapshots : [],
      revisionNotes: Array.isArray(parsed.revisionNotes) ? parsed.revisionNotes : [],
      achievementDates: parsed.achievementDates && typeof parsed.achievementDates === "object" ? parsed.achievementDates : {},
      dailyChallenges: {
        assignedByDate:
          parsed.dailyChallenges && parsed.dailyChallenges.assignedByDate && typeof parsed.dailyChallenges.assignedByDate === "object"
            ? parsed.dailyChallenges.assignedByDate
            : {},
        history:
          parsed.dailyChallenges && Array.isArray(parsed.dailyChallenges.history)
            ? parsed.dailyChallenges.history
            : []
      },
      favoriteChapters: Array.isArray(parsed.favoriteChapters) ? parsed.favoriteChapters : [],
      completedSubLessons: Array.isArray(parsed.completedSubLessons) ? parsed.completedSubLessons : [],
      completedTechniques: Array.isArray(parsed.completedTechniques) ? parsed.completedTechniques : [],
      daily5MinSpeaking: {
        completedDates:
          parsed.daily5MinSpeaking && Array.isArray(parsed.daily5MinSpeaking.completedDates)
            ? parsed.daily5MinSpeaking.completedDates
            : [],
        lastTopic:
          parsed.daily5MinSpeaking && typeof parsed.daily5MinSpeaking.lastTopic === "string"
            ? parsed.daily5MinSpeaking.lastTopic
            : ""
      },
      favoriteQuotes: Array.isArray(parsed.favoriteQuotes) ? parsed.favoriteQuotes : [],
      completionDates: parsed.completionDates && typeof parsed.completionDates === "object" ? parsed.completionDates : {},
      reminderPrefs: {
        ...structuredClone(DEFAULT_STATE.reminderPrefs),
        ...(parsed.reminderPrefs || {})
      },
      accessibility: {
        ...structuredClone(DEFAULT_STATE.accessibility),
        ...(parsed.accessibility || {})
      },
      transformationPlan: {
        ...structuredClone(DEFAULT_STATE.transformationPlan),
        ...(parsed.transformationPlan || {}),
        weeklyReview: {
          ...structuredClone(DEFAULT_STATE.transformationPlan.weeklyReview),
          ...((parsed.transformationPlan && parsed.transformationPlan.weeklyReview) || {})
        }
      }
    };
  } catch (err) {
    return structuredClone(DEFAULT_STATE);
  }
}

/**
 * Sanitize and validate imported JSON backup payloads before persisting locally.
 */
function sanitizeImportedBackup(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const hasKnownKey =
    Array.isArray(parsed.completedChapters) ||
    Array.isArray(parsed.journalEntries) ||
    Array.isArray(parsed.learningGoals) ||
    Array.isArray(parsed.moodEntries);
  if (!hasKnownKey) return null;

  const validChapterIds = new Set(CHAPTERS.map((c) => c.id));
  const validMoodIds = new Set(MOODS.map((m) => m.id));
  const validFontScales = new Set(["normal", "large", "xlarge"]);
  const validJournalCats = new Set(["Daily Thought", "Reflection", "Learning Experience", "Gratitude"]);
  const cleanStr = (v, maxLen) => (typeof v === "string" ? v.trim().slice(0, maxLen) : "");
  const cleanIso = (v) => (typeof v === "string" && !Number.isNaN(new Date(v).getTime()) ? v : new Date().toISOString());

  const clean = structuredClone(DEFAULT_STATE);
  clean.userName = cleanStr(parsed.userName, 40) || DEFAULT_STATE.userName;
  clean.theme = parsed.theme === "dark" ? "dark" : "light";
  clean.lang = normalizeLang(parsed.lang);
  clean.firstUsedDate = parsed.firstUsedDate ? cleanIso(parsed.firstUsedDate) : new Date().toISOString();
  clean.nextLearningGoal = cleanStr(parsed.nextLearningGoal, 160) || DEFAULT_STATE.nextLearningGoal;

  clean.completedChapters = Array.isArray(parsed.completedChapters)
    ? [...new Set(parsed.completedChapters.filter((id) => typeof id === "string" && validChapterIds.has(id)))]
    : [];
  clean.favoriteChapters = Array.isArray(parsed.favoriteChapters)
    ? [...new Set(parsed.favoriteChapters.filter((id) => typeof id === "string" && validChapterIds.has(id)))]
    : [];
  clean.completedSubLessons = Array.isArray(parsed.completedSubLessons)
    ? [...new Set(parsed.completedSubLessons.filter((id) => typeof id === "string").map((s) => s.slice(0, 32)))]
    : [];
  clean.completedTechniques = Array.isArray(parsed.completedTechniques)
    ? [...new Set(parsed.completedTechniques.filter((id) => typeof id === "string" && id.includes("::")).map((s) => s.slice(0, 48)))]
    : [];
  clean.favoriteQuotes = Array.isArray(parsed.favoriteQuotes)
    ? [...new Set(parsed.favoriteQuotes.filter((id) => typeof id === "string").map((s) => s.slice(0, 32)))]
    : [];

  clean.completionDates = {};
  if (parsed.completionDates && typeof parsed.completionDates === "object" && !Array.isArray(parsed.completionDates)) {
    clean.completedChapters.forEach((id) => {
      if (typeof parsed.completionDates[id] === "string") {
        clean.completionDates[id] = cleanIso(parsed.completionDates[id]);
      }
    });
  }

  clean.dailyTasks = Array.isArray(parsed.dailyTasks)
    ? parsed.dailyTasks
        .filter((tItem) => tItem && typeof tItem === "object" && cleanStr(tItem.text, 140))
        .slice(0, 50)
        .map((tItem, i) => ({
          id: cleanStr(tItem.id, 40) || `task-imp-${i}`,
          text: cleanStr(tItem.text, 140),
          done: Boolean(tItem.done)
        }))
    : structuredClone(DEFAULT_STATE.dailyTasks);

  clean.learningGoals = Array.isArray(parsed.learningGoals)
    ? parsed.learningGoals.slice(0, 100).map(normalizeGoalItem).filter(Boolean)
    : structuredClone(DEFAULT_STATE.learningGoals);

  clean.journalEntries = Array.isArray(parsed.journalEntries)
    ? parsed.journalEntries
        .filter((j) => j && typeof j === "object" && cleanStr(j.title, 120) && cleanStr(j.body, 4000))
        .slice(0, 500)
        .map((j, i) => ({
          id: cleanStr(j.id, 40) || `j-imp-${i}`,
          category: validJournalCats.has(j.category) ? j.category : "Reflection",
          title: cleanStr(j.title, 120),
          body: cleanStr(j.body, 4000),
          createdAt: cleanIso(j.createdAt),
          ...(j.updatedAt ? { updatedAt: cleanIso(j.updatedAt) } : {})
        }))
    : [];

  clean.moodEntries = Array.isArray(parsed.moodEntries)
    ? parsed.moodEntries
        .filter((m) => m && typeof m === "object" && validMoodIds.has(m.moodId))
        .slice(0, 500)
        .map((m, i) => ({
          id: cleanStr(m.id, 40) || `m-imp-${i}`,
          moodId: m.moodId,
          note: cleanStr(m.note, 200),
          createdAt: cleanIso(m.createdAt)
        }))
    : [];

  clean.growthReflections = Array.isArray(parsed.growthReflections)
    ? parsed.growthReflections
        .filter((r) => r && typeof r === "object" && cleanStr(r.text, 240))
        .slice(0, 200)
        .map((r, i) => ({
          id: cleanStr(r.id, 40) || `gr-imp-${i}`,
          text: cleanStr(r.text, 240),
          createdAt: cleanIso(r.createdAt)
        }))
    : [];

  clean.weeklySnapshots = Array.isArray(parsed.weeklySnapshots)
    ? parsed.weeklySnapshots
        .filter((s) => s && typeof s === "object" && cleanStr(s.wins, 400))
        .slice(0, 100)
        .map((s, i) => ({
          id: cleanStr(s.id, 40) || `ws-imp-${i}`,
          weekDate: cleanStr(s.weekDate, 20) || getTodayDateKey(),
          wins: cleanStr(s.wins, 400),
          challenges: cleanStr(s.challenges, 400),
          nextFocus: cleanStr(s.nextFocus, 200),
          savedAt: cleanIso(s.savedAt)
        }))
    : [];

  clean.revisionNotes = Array.isArray(parsed.revisionNotes)
    ? parsed.revisionNotes
        .filter((n) => n && typeof n === "object" && cleanStr(n.text, 260))
        .slice(0, 200)
        .map((n, i) => ({
          id: cleanStr(n.id, 40) || `rn-imp-${i}`,
          chapterId: validChapterIds.has(n.chapterId) ? n.chapterId : "overthinking",
          text: cleanStr(n.text, 260),
          createdAt: cleanIso(n.createdAt)
        }))
    : [];

  if (parsed.dailyChallenges && typeof parsed.dailyChallenges === "object") {
    clean.dailyChallenges.history = Array.isArray(parsed.dailyChallenges.history)
      ? parsed.dailyChallenges.history
          .filter((h) => h && typeof h === "object" && cleanStr(h.challengeId, 40))
          .slice(0, 500)
          .map((h) => ({
            dateKey: cleanStr(h.dateKey, 20),
            challengeId: cleanStr(h.challengeId, 40),
            category: cleanStr(h.category, 40),
            title: cleanStr(h.title, 120),
            note: cleanStr(h.note, 240),
            completedAt: cleanIso(h.completedAt)
          }))
      : [];
  }

  if (parsed.daily5MinSpeaking && typeof parsed.daily5MinSpeaking === "object") {
    clean.daily5MinSpeaking = {
      completedDates: Array.isArray(parsed.daily5MinSpeaking.completedDates)
        ? [...new Set(parsed.daily5MinSpeaking.completedDates.filter((d) => typeof d === "string").map((d) => d.slice(0, 20)))]
        : [],
      lastTopic: cleanStr(parsed.daily5MinSpeaking.lastTopic, 140)
    };
  }

  if (parsed.reminderPrefs && typeof parsed.reminderPrefs === "object") {
    clean.reminderPrefs = {
      enabled: Boolean(parsed.reminderPrefs.enabled),
      time: /^\d{2}:\d{2}$/.test(String(parsed.reminderPrefs.time || "")) ? parsed.reminderPrefs.time : "08:30",
      dismissedDate: cleanStr(parsed.reminderPrefs.dismissedDate, 20),
      browserNotify: Boolean(parsed.reminderPrefs.browserNotify),
      lastNotifiedDate: cleanStr(parsed.reminderPrefs.lastNotifiedDate, 20)
    };
  }

  if (parsed.accessibility && typeof parsed.accessibility === "object") {
    clean.accessibility = {
      fontScale: validFontScales.has(parsed.accessibility.fontScale) ? parsed.accessibility.fontScale : "normal",
      readingMode: Boolean(parsed.accessibility.readingMode),
      reducedMotion: Boolean(parsed.accessibility.reducedMotion),
      highContrast: Boolean(parsed.accessibility.highContrast)
    };
  }

  if (parsed.transformationPlan && typeof parsed.transformationPlan === "object") {
    const tp = parsed.transformationPlan;
    clean.transformationPlan = {
      morningRoutine: cleanStr(tp.morningRoutine, 240) || DEFAULT_STATE.transformationPlan.morningRoutine,
      afternoonRoutine: cleanStr(tp.afternoonRoutine, 240) || DEFAULT_STATE.transformationPlan.afternoonRoutine,
      eveningRoutine: cleanStr(tp.eveningRoutine, 240) || DEFAULT_STATE.transformationPlan.eveningRoutine,
      weeklyReview: {
        wins: cleanStr(tp.weeklyReview?.wins, 400),
        challenges: cleanStr(tp.weeklyReview?.challenges, 400),
        nextFocus: cleanStr(tp.weeklyReview?.nextFocus, 200)
      },
      habits: Array.isArray(tp.habits)
        ? tp.habits
            .filter((h) => h && typeof h === "object" && cleanStr(h.name, 100))
            .slice(0, 30)
            .map((h, i) => ({
              id: cleanStr(h.id, 40) || `hab-imp-${i}`,
              name: cleanStr(h.name, 100),
              days: Array.isArray(h.days) && h.days.length === 7 ? h.days.map(Boolean) : [false, false, false, false, false, false, false]
            }))
        : structuredClone(DEFAULT_STATE.transformationPlan.habits)
    };
  }

  return clean;
}

/**
 * Save current state to LocalStorage safely without leaking private data to console.
 */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    return true;
  } catch (err) {
    if (typeof showToast === "function" && typeof t === "function" && document.getElementById("toast")) {
      showToast(t("toastStorageError"));
    }
    return false;
  }
}

let appState = loadState();
let currentPage = "dashboard";
let currentQuoteIndex = 0;
let currentAffirmationIndex = 0;
let justCompletedChapterId = null;

// Active timers & audio session controllers (cleaned up when leaving pages)
let breathingInterval = null;
let angerTimerInterval = null;
let focusTimerInterval = null;
let speakingChallengeInterval = null;
let eyeRestInterval = null;
let reminderCheckInterval = null;
let activeAudioCleanup = null;
let activeAmbientStop = null;
let activeAmbientType = "";
let activeAmbientVolume = 0.25;
let selectedAudioChapterId = "overthinking";
let selectedAudioSubLessonId = "full";
let selectedAudioLang = normalizeLang(appState.lang); // "te" | "en"
let selectedAudioRate = 0.95;
let selectedSpeakingSubId = "sp-1";
let selectedCommSubId = "cm-1";
let selectedCommDialogueLang = normalizeLang(appState.lang); // "en" | "te"
let selectedDailyTopicIndex = 0;
let selectedScenarioId = "sc-1";
let selectedInterviewQId = "iq-1";
let selectedGoalsFilter = "all";
let editingGoalId = "";
let selectedRevisionConvId = "sc-1";
let selectedRevisionQuizIdx = 0;
let revisionQuizRevealed = false;
let selectedRevisionQuizOption = -1;
let reviewedQuizChapters = new Set();
let editingJournalId = "";
let currentSearchQuery = "";
let selectedSearchType = "all";
let selectedGuidedIndex = 0;

/* ---------- 1B. Centralized Strict Bilingual Dictionary (తెలుగు / English) ---------- */
const DEFAULT_TEXT_TE = {
  "task-1": "5 నిమిషాల పాటు ఒక మానసిక వికాస పాఠాన్ని చదవండి",
  "task-2": "3 నిమిషాలు మృదువైన శ్వాస వ్యాయామం చేయండి",
  "task-3": "మనోస్థితి ట్రాకర్‌లో ఈ రోజు మీ మనోస్థితిని నమోదు చేయండి",
  "task-4": "వ్యక్తిగత డైరీలో ఒక నిజాయితీ ఆలోచన రాయండి",
  "task-5": "15 నిమిషాలు ఫోన్/స్క్రీన్ లేని విరామం తీసుకోండి",
  "goal-1": "అతిగా ఆలోచించడాన్ని ముందే గుర్తించి ఒక చిన్న పనికి మారండి",
  "goal-2": "కోపం లేదా బాధ కలిగినప్పుడు స్పందించే ముందు 60 సెకన్లు ప్రశాంతంగా ఆగండి",
  "hab-1": "ఉదయపు ఎండ & సరిపడా నీరు త్రాగడం",
  "hab-2": "10 నిమిషాలు శ్రద్ధగా శ్వాస లేదా నిశ్శబ్ద ధ్యానం",
  "hab-3": "ఫోన్ లేకుండా ఏకాగ్రతతో చదువు / పని సమయం",
  "hab-4": "రాత్రి కృతజ్ఞత & నిద్రకు ప్రశాంత సన్నాహం",
  [DEFAULT_STATE.nextLearningGoal]: "ప్రతి రోజు 5 నిమిషాల ప్రశాంత విరామం సాధన చేసి తదుపరి అధ్యాయాన్ని పూర్తి చేయండి.",
  [DEFAULT_STATE.transformationPlan.morningRoutine]: "ప్రశాంతంగా నిద్రలేచి నీరు త్రాగి, 20 నిమిషాలు ఫోన్ చూడకుండా ఈ రోజు ఒక ముఖ్యమైన పనిని నిర్ణయించుకోండి.",
  [DEFAULT_STATE.transformationPlan.afternoonRoutine]: "5 నిమిషాలు శరీరాన్ని సాగదీసి లోతుగా శ్వాస తీసుకోండి; ఈ రోజు లక్ష్యాన్ని ఒక్కసారి గుర్తుచేసుకోండి.",
  [DEFAULT_STATE.transformationPlan.eveningRoutine]: "డైరీలో 3 వాక్యాలు రాసి, రేపటి ముఖ్య పనిని సిద్ధం చేసి, నిద్రకు 45 నిమిషాల ముందే స్క్రీన్ వెలుగు తగ్గించండి."
};

function isTe() {
  return normalizeLang(appState.lang) === "te";
}

function getLocalizedDefaultText(idOrText, fallbackText) {
  const raw = typeof fallbackText === "string" ? fallbackText : idOrText;
  if (isTe() && DEFAULT_TEXT_TE[idOrText]) return DEFAULT_TEXT_TE[idOrText];
  if (isTe() && DEFAULT_TEXT_TE[raw]) return DEFAULT_TEXT_TE[raw];
  return raw;
}

function pick(obj, enKey = "en", teKey = "te") {
  if (!obj) return "";
  if (typeof obj === "string") return obj;
  return isTe() ? (obj[teKey] || obj[enKey] || "") : (obj[enKey] || obj[teKey] || "");
}

const I18N = {
  en: {
    appName: "Mind Mastery",
    appTagline: "Mental Wellness & Growth",
    learningProgress: "Learning Progress",
    navGroupOverview: "Overview",
    navDashboard: "Home Dashboard",
    navGroupWellness: "10 Mind & Wellness Chapters",
    navGroupComm: "6 Communication & Leadership Chapters",
    navGroupTools: "Practice & Tools",
    navDailyChallenge: "Daily Mind Challenge",
    navAudioLessons: "Audio Lessons",
    navGrowthJourney: "My Growth Journey",
    navQuoteGallery: "Quote Gallery",
    navJournal: "Personal Journal",
    navMoodTracker: "Mood Tracker",
    navSettings: "Settings",
    cancel: "Cancel",
    confirm: "Confirm",
    footerDisclaimer: "Educational & self-development platform only. Not intended as medical diagnosis, clinical therapy, or professional treatment.",
    langSwitchAria: "Select application language",
    navChaptersAria: "Wellness Chapters",
    toggleMenuAria: "Toggle navigation menu",
    progressSub: "{done} of {total} chapters completed",
    langSwitchedEn: "Language switched to English.",
    langSwitchedTe: "Language switched to Telugu.",
    greetingMorning: "Good Morning",
    greetingAfternoon: "Good Afternoon",
    greetingEvening: "Good Evening",
    weekdaysShort: ["M", "T", "W", "T", "F", "S", "S"],
    weekdaysFull: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    doneBadge: "Done",
    pendingBadge: "Pending",
    completedText: "Completed",
    incompleteText: "Not completed yet",
    chapterNumLabel: "Chapter {num}",
    subLessonNumLabel: "Sub-lesson {num}",
    yes: "Yes",
    no: "No",
    save: "Save",
    delete: "Delete",
    reset: "Reset",
    close: "Close",
    start: "Start",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    next: "Next",
    previous: "Previous",
    minutesShort: "min",
    secondsShort: "sec",
    unknownDate: "Today",
    dashReminderLabel: "Daily Learning Reminder",
    dashReminderAria: "Daily learning reminder",
    dashReminderBody: "Take 5 peaceful minutes today for a wellness lesson or breathing session.",
    dashStartNextLesson: "Start Next Lesson",
    dashDismissToday: "Dismiss Today",
    dashHeroAlt: "Peaceful mountain sunrise horizon",
    dashHeroBadge: "✨ Educational Wellness Dashboard",
    dashHeroSub: "Build emotional clarity, calm habits, and steady self-confidence—one thoughtful lesson at a time.",
    dashBtnBreathe: "Mindfulness Breathing",
    dashBtnChallenge: "Daily Challenge",
    dashBtnAudio: "Audio Lessons",
    dashBtnJournal: "Open Journal",
    dashDailyQuote: "Daily Motivational Quote",
    dashNewQuote: "New Quote",
    dashExploreAll: "Explore All",
    dashStatsAria: "Daily Activity Summary",
    dashStatChapters: "Chapters Completed",
    dashStatTasks: "Daily Tasks Done",
    dashStatChallenges: "Challenges Completed",
    dashStatMood: "Latest Mood Check-in",
    dashNotLogged: "Not logged",
    dashChallengeSub: "One practical real-life thinking exercise every day",
    dashDoneToday: "✓ Done Today",
    dashReviewChallenge: "Review Today's Challenge",
    dashStartChallenge: "Start Today's Challenge →",
    dashAudioSub: "Listen to guided chapter lessons at your own pace",
    dashAudioPill: "🎧 Audio Mode",
    dashAudioDesc: "Prefer listening while relaxing? Play chapter-by-chapter audio lessons with live text highlighting and playback speed control.",
    dashOpenAudio: "Open Audio Lessons →",
    dashAngerPauseBtn: "Anger Pause Tool",
    dashTimelineTitle: "Learning Journey Timeline",
    dashTimelineSub: "Your step-by-step path from mental clarity to personal transformation",
    dashBadgesTimelineBtn: "Badges & Timeline",
    dashPrintSummaryBtn: "Print Summary",
    dashStepLabel: "Step {num}",
    dashNextArrow: "Next →",
    dashAffirmationsTitle: "Daily Affirmations",
    dashAffirmationsSub: "Gentle mindset reminders for today",
    dashNewAffirmation: "New Affirmation",
    dashLogMoodBtn: "Log Today's Mood",
    dashMilestonesTitle: "Achievement Milestones",
    dashMilestonesSub: "Unlocked {unlocked} of {total} wellness badges",
    dashViewAllBtn: "View All",
    dashUnlocked: "Unlocked",
    dashGoalsTitle: "Daily Learning Goals",
    dashGoalsSub: "Set clear, realistic wellness goals for today",
    dashAddGoalPlaceholder: "Add a learning goal (e.g., Practice calm pauses)",
    dashAddBtn: "Add",
    dashGoalsEmpty: "No goals added yet. Add one small goal above.",
    dashDeleteGoalAria: "Delete goal",
    dashTasksTitle: "Daily Wellness Tasks",
    dashTasksSub: "Check off today's positive actions (saved locally)",
    dashResetDayBtn: "Reset Day",
    dashAddTaskPlaceholder: "Add custom daily task...",
    dashRemoveTaskAria: "Remove task",
    dashAllChaptersTitle: "All Wellness & Skill Chapters (1–{total})",
    dashAllChaptersSub: "Explore all {total} chapters in sequence with guided lessons",
    dashChapterPill: "Chapter {num} • {tag}",
    dashLessonPill: "Lesson",
    dashSavedPill: "♥ Saved",
    chOfTotal: "Chapter {num} of {total} • {tag}",
    chSaveLesson: "♡ Save Lesson",
    chFavorited: "♥ Favorited",
    chCompletedToastTitle: "🎉 Wonderful! Chapter Completed!",
    chCompletedBannerBody: "You finished {title}. Progress and milestones have been saved to your Growth Journey.",
    chViewMilestones: "View Milestones",
    chCompletedUndo: "✓ Completed (Click to Undo)",
    chMarkComplete: "Mark Chapter Complete",
    chReflectJournal: "Reflect in Journal",
    chSecIntro: "Introduction",
    chSecMeaning: "Meaning",
    chSecSituations: "Common Situations",
    chSecExamples: "Examples",
    chSecComparison: "Problem-Solving vs. Repetitive Thinking",
    chSecTechniques: "Practical Techniques",
    chSecDailyActivity: "Daily Activity",
    chSecReflections: "Reflection Questions",
    chSecTakeaway: "Key Takeaway",
    chTeSummaryTag: "Summary Insight",
    chAnswerInJournal: "Answer These in Journal →",
    chNavAria: "Chapter Navigation",
    chPrevPrefix: "← Previous: {title}",
    chNextPrefix: "Next: {title} →",
    chBackDashboard: "← Back to Dashboard",
    chViewGrowthJourney: "View Growth Journey →",
    toolBreatheTitle: "Gentle Breathing Tool",
    toolBreatheSub: "No breath-holding—just smooth, natural in and out rhythm",
    toolBreathePaceAria: "Breathing pace",
    toolBreatheBalanced: "Balanced (4s in • 4s out)",
    toolBreatheSoothing: "Soothing (4s in • 6s out)",
    toolBreatheReady: "Ready",
    toolBreatheStartPrompt: "Press Start for a gentle breathing cycle",
    toolBreatheCycles: "Cycles completed:",
    toolBreatheStartBtn: "Start Breathing",
    toolGroundingTitle: "5-4-3-2-1 Grounding Activity",
    toolGroundingSub: "Check each step slowly to bring attention back to the room",
    grounding5: "5 things I can SEE around me right now",
    grounding4: "4 things I can FEEL or touch (chair, floor, clothes)",
    grounding3: "3 gentle SOUNDS I can hear",
    grounding2: "2 SCENTS or fresh air sensations I notice",
    grounding1: "1 thing I APPRECIATE in this moment",
    toolAngerTitle: "Interactive Anger Pause Tool",
    toolAngerSub: "Create a calm space before responding—protect your peace and communication",
    toolAngerDurAria: "Pause duration",
    toolAngerSec30: "30 seconds",
    toolAngerSec60: "60 seconds",
    toolAngerSec90: "90 seconds",
    toolAngerReadyState: "Ready to pause",
    toolAngerStartBtn: "Start Pause",
    toolAngerStopBtn: "Stop / Reset",
    toolAngerRemTitle: "Calm Communication Reminders",
    toolAngerRemSub: "While the timer runs, unclench your shoulders, breathe softly, and read these reminders:",
    toolAngerRem1Title: "1. Slow down:",
    toolAngerRem1Body: "\"I don't need to reply in the next 10 seconds.\"",
    toolAngerRem2Title: "2. Use 'I' statements:",
    toolAngerRem2Body: "\"I feel overwhelmed right now\" instead of \"You always...\"",
    toolAngerRem3Title: "3. Lower volume:",
    toolAngerRem3Body: "Speaking slightly slower and softer reduces tension immediately.",
    toolAngerRem4Title: "4. Take space if needed:",
    toolAngerRem4Body: "\"Let's pause for 5 minutes and discuss this calmly.\"",
    planDailyTitle: "Daily Routine Plan",
    planDailySub: "Customize your morning, afternoon & evening anchors",
    planMorning: "Morning Anchor",
    planAfternoon: "Afternoon Reset",
    planEvening: "Evening Wind-Down",
    planSaveDaily: "Save Daily Routine",
    planWeeklyTitle: "Weekly Review & Personal Reflection",
    planWeeklySub: "Review your week honestly and plan next week's step",
    planWeeklyWins: "1. Wins & Moments I Handled Well",
    planWeeklyWinsPh: "What went well this week?",
    planWeeklyChallenges: "2. Challenges & What They Taught Me",
    planWeeklyChallengesPh: "Where did I feel triggered or distracted?",
    planWeeklyNext: "3. One Main Focus for Next Week",
    planWeeklyNextPh: "e.g., 25-minute morning focus block",
    planSaveWeekly: "Save Weekly Review",
    planHabitTitle: "Healthy Habit Tracker (7-Day Grid)",
    planHabitSub: "Click day pills to track consistency across the week",
    planAddHabitPh: "Add a healthy habit to track...",
    planAddHabitBtn: "Add Habit",
    planHabitDays: "{count} / 7 days",
    planHabitToggleAria: "Toggle {name} day {day}",
    planDeleteHabitAria: "Delete habit",
    jWriteTitle: "Write a Journal Entry",
    jWriteSub: "Record daily thoughts, reflections, and learning experiences",
    jUsePrompt: "Use Prompt",
    jEntryType: "Entry Type",
    jTypeDailyThought: "Daily Thought",
    jTypeReflection: "Reflection",
    jTypeLearning: "Learning Experience",
    jTypeGratitude: "Gratitude",
    jTitleLabel: "Title",
    jTitlePh: "Give this reflection a short title...",
    jBodyLabel: "Your Thoughts",
    jBodyPh: "Write freely—your notes stay privately in your browser...",
    jSaveBtn: "Save Journal Entry",
    jPrevTitle: "Previous Entries ({count})",
    jPrevSub: "Saved locally in LocalStorage",
    jSearchPh: "Search entries...",
    jFilterAria: "Filter entries by category",
    jAllTypes: "All Types",
    jEmptyTitle: "No journal entries match yet",
    jEmptySub: "Write your first thought or reflection on the left to start building self-awareness.",
    jDeleteAria: "Delete journal entry",
    mAwarenessNoteTitle: "Self-Awareness Note:",
    mAwarenessNoteBody: "This tracker helps you notice everyday emotional patterns using simple mood labels. It is for personal reflection only and does not diagnose any mental health condition.",
    mRightNowTitle: "How are you feeling right now?",
    mRightNowSub: "Choose a simple label and optionally add context",
    mSelectAria: "Select your mood",
    mNoteLabel: "Short Note (Optional)",
    mNotePh: "e.g., Felt calm after a short walk",
    mSaveBtn: "Save Mood Check-in",
    mOverviewTitle: "Visual Mood Overview",
    mOverviewSub: "Total check-ins recorded: {count}",
    mHistoryTitle: "Mood History",
    mHistorySub: "Your recent mood check-ins over time",
    mEmptyTitle: "No mood entries yet.",
    mEmptySub: "Select how you feel above to record your first check-in.",
    mDeleteAria: "Delete mood entry",
    spModulePill: "Practical Training Module • {done} / {total} Completed",
    spModuleTitle: "Speaking Skills Sub-Lessons (1–{total})",
    spModuleSub: "Select any sub-lesson below for step-by-step practice, sentences, and completion tracking",
    spOpenAudioBtn: "🎧 Open Audio Lessons",
    spTabsAria: "Speaking Skills Sub-Lessons",
    spSubOfTotal: "Sub-Lesson {num} of {total}",
    spSubDoneBtn: "✓ Sub-Lesson Completed",
    spSubMarkBtn: "Mark Sub-Lesson Complete",
    spExplanation: "Explanation",
    spStepsTitle: "Beginner-Friendly Steps",
    spExamplesTitle: "Real-Life Examples",
    spExamplesEnLearnTitle: "English Practice Examples (with Explanation)",
    spExerciseTitle: "Daily Practice Exercise",
    spSentencesTitle: "Practice Sentences (Read Aloud Slowly)",
    spSentencesEnLearnTitle: "English Practice Sentences (Read Aloud Slowly)",
    spListenBtn: "🔊 Listen",
    spListenEnBtn: "🔊 Listen EN",
    spReflectionsTitle: "Reflection Questions",
    spReflectBtn: "Reflect in Journal →",
    spIntroTitle: "Self-Introduction Practice",
    spIntroSub: "Build and rehearse your personalized introduction",
    spIntroName: "My Name",
    spIntroNamePh: "e.g., Arun",
    spIntroRole: "What I Study / Do",
    spIntroRolePh: "e.g., learning software engineering",
    spIntroGoal: "One Interest / Goal",
    spIntroGoalPh: "e.g., building helpful apps",
    spGenerateScript: "Generate Script",
    spSaveJournal: "Save to Journal",
    spTopicTitle: "Random Speaking Topic Generator",
    spTopicSub: "Speak for 60 seconds with an Opening + 2 Points",
    spNewTopic: "New Topic",
    sp5MinTitle: "Daily 5-Minute Speaking Challenge",
    sp5MinTotalDays: "Total days completed: {count}",
    sp5MinTimerPill: "5:00 Timer",
    sp5MinStatusReady: "Speak aloud calmly on today's topic",
    sp5MinStart: "Start 5 Min",
    sp5MinMarkDone: "Mark Done",
    sp5MinDoneToday: "✓ Completed Today",
    sp5MinRunning: "Speaking session active... steady pace & calm breathing.",
    sp5MinStopped: "Timer stopped",
    sp5MinFinished: "Awesome! 5 minutes completed!",
    cmModuleTitle: "Communication Skills Sub-Lessons (1–{total})",
    cmModuleSub: "Real-life dialogues, what to say, and common mistakes",
    cmTabsAria: "Communication Skills Sub-Lessons",
    cmWhatToSay: "What to Say & How to Respond",
    cmExamplesTitle: "Practical Examples",
    cmMistakesTitle: "Common Communication Mistakes",
    cmDialogueTitle: "Real-Life Conversation Dialogue",
    cmExerciseTitle: "Practical Exercise",
    cmDailyPracticeTitle: "Daily Conversation Practice",
    cmDailyPracticeSub: "Choose a real-life scenario to rehearse",
    cmInterviewTitle: "Interview Practice Lessons",
    cmInterviewSub: "Practice structured interview answers & save yours to Journal",
    cmInterviewSelect: "Choose Interview Question",
    cmTipPrefix: "Tip:",
    cmSampleLabel: "Sample Answer:",
    cmDraftLabel: "Draft Your Own 60-Second Answer",
    cmDraftPh: "Write your answer in simple, clear words...",
    cmSaveAnswerBtn: "Save Answer to Journal",
    exOverTitle: "Interactive Exercise: Control Sorter",
    exOverSub: "Click a common worry below to practice separating action from worry",
    exOverC1Label: "Prepare tomorrow's outline",
    exOverC1Val: "Prepare a 10-minute outline for tomorrow's task",
    exOverC2Label: "Guess what someone thought",
    exOverC2Val: "Guess what someone thought about my quiet text",
    exOverC3Label: "Start 5-minute step",
    exOverC3Val: "Drink water and start the first 5-minute step",
    exOverC4Label: "Replay a 2-year-old mistake",
    exOverC4Val: "Replay a mistake I made two years ago",
    exFearTitle: "Interactive Exercise: Safe First-Step Builder",
    exFearSub: "Shrink a big hesitation into one safe, manageable 5-minute step",
    exFearChallenge: "Challenge I feel nervous about",
    exFearChallengePh: "e.g., Speaking in class tomorrow",
    exFearTiny: "My safe 5-minute step today",
    exFearTinyPh: "e.g., Practice 2 sentences aloud once",
    exFearSaveBtn: "Save Step to Journal",
    exNegTitle: "Interactive Exercise: Balanced Self-Talk Reframer",
    exNegSub: "Click a harsh automatic thought to see a fair, evidence-based reframe",
    exNegBtn1: "\"I made one mistake, so I'm terrible at this.\"",
    exNegBtn2: "\"Everyone else is ahead of me.\"",
    exNegBtn3: "\"If I try, I will probably fail.\"",
    exStressTitle: "Interactive Exercise: 2-Minute Stress Reset",
    exStressSub: "Check off these four quick physical resets right now",
    exStressItem1: "Drop your shoulders away from your ears",
    exStressItem2: "Unclench your jaw and soften your eyes",
    exStressItem3: "Drink a sip of water slowly",
    exStressItem4: "Take 4 unhurried breaths",
    exConfTitle: "Interactive Exercise: Small Win Logger",
    exConfSub: "Record one honest effort or win today—it saves directly to your Journal",
    exConfPh: "e.g., I finished 20 minutes of study even though I felt tired",
    exConfSaveBtn: "Log Win to Journal",
    exEqTitle: "Interactive Exercise: Empathy Response Check",
    exEqSub: "A teammate says: \"I'm really stressed—this deadline is overwhelming me.\" Choose the most empathetic reply:",
    exEqBtn1: "\"Just work faster, it's easy.\"",
    exEqBtn2: "\"That sounds heavy—which part can we tackle together first?\"",
    exEqBtn3: "\"Wait until you see how busy I am!\"",
    exDiscTitle: "Interactive Exercise: Focus Sprint Timer",
    exDiscSub: "Mute distractions and practice one single-tasked sprint",
    exDiscDurAria: "Focus duration",
    exDiscOpt10: "10 minutes",
    exDiscOpt15: "15 minutes",
    exDiscOpt25: "25 minutes (Pomodoro)",
    exDiscReadyStatus: "Pick one priority task and press Start",
    exDiscStartBtn: "Start Focus",
    exDiscStopBtn: "Stop / Reset",
    exSocialTitle: "Interactive Exercise: Respectful & Safe Social Choice",
    exSocialSub: "A friendly stranger at a public bus stop asks where you live and what your phone password is. What is the safest reply?",
    exSocialBtn1: "\"Sure, here is my address and details.\"",
    exSocialBtn2: "\"I prefer to keep personal details private, thank you—have a nice day!\"",
    exSocialBtn3: "Shout loudly at them immediately",
    exListenTitle: "Interactive Exercise: Clarifying Question Switcher",
    exListenSub: "Click a common rushed reaction to see a respectful clarifying question instead",
    exListenBtn1: "\"Hold on, I already know what you mean!\"",
    exListenBtn2: "\"That makes no sense at all.\"",
    exListenBtn3: "Stay quiet even though instructions are confusing",
    exBodyTitle: "Interactive Exercise: 5-Point Posture & Presence Check",
    exBodySub: "Check each nonverbal cue before stepping into a conversation or presentation",
    exBodyItem1: "Spine comfortably tall, shoulders relaxed down",
    exBodyItem2: "Arms uncrossed, hands relaxed and open",
    exBodyItem3: "Soft, welcoming facial expression",
    exBodyItem4: "Gentle, comfortable 3-second eye contact",
    exBodyItem5: "One calm breath before speaking",
    exLeadTitle: "Interactive Exercise: Decision Clarity Helper",
    exLeadSub: "Clarify one decision or team task and save its next responsible step",
    exLeadDecision: "Decision or Shared Task",
    exLeadDecisionPh: "e.g., Organize our group presentation slides",
    exLeadStep: "Next Responsible Step",
    exLeadStepPh: "e.g., Share a 3-part outline with teammates by 6 PM",
    exLeadSaveBtn: "Save Plan to Journal",
    qgTitle: "Inspirational Quote Gallery",
    qgSub: "Original reflections across 7 core growth categories • {count} saved",
    qgShowingFavs: "♥ Showing Favorites",
    qgFavsOnly: "♡ Favorites Only",
    qgFilterAria: "Quote category filter",
    qgEmptyTitle: "No quotes found for this filter.",
    qgEmptySub: "Try switching categories or saving your favorite quotes with the ♡ Save button.",
    qgSource: "Mind Mastery Original",
    qgSavedBtn: "♥ Saved",
    qgSaveBtn: "♡ Save",
    dcBannerAlt: "Calm ocean sunrise representing a fresh daily challenge",
    dcBannerLabel: "Daily Mind Challenge • {date}",
    dcYourNote: "Your note: \"{note}\"",
    dcSituationTitle: "Real-Life Situation",
    dcExerciseTitle: "Today's Thinking Exercise",
    dcStepsTitle: "Step-by-Step Guide",
    dcStepsSub: "Simple, safe actions you can finish in 5–10 minutes",
    dcDoneNotice: "✓ Today's challenge is recorded in your history. A new challenge will arrive tomorrow!",
    dcNoteLabel: "Optional Reflection Note",
    dcNotePh: "What did you notice while trying this today?",
    dcCompleteBtn: "✓ Mark Today's Challenge Complete",
    dcProgressTitle: "Challenge Progress by Skill",
    dcProgressSub: "Total completed challenges: {count}",
    dcHistoryTitle: "Daily Challenge History ({count})",
    dcHistorySub: "One challenge per day, saved locally",
    dcHistoryEmptyTitle: "No challenges completed yet.",
    dcHistoryEmptySub: "Complete today's challenge above to start your history!",
    auBannerSub: "Audio Learning Mode",
    auNarrationPill: "🎧 Chapter Narration",
    auSelectChapter: "Select Chapter",
    auAllReady: "All {total} lessons ready to listen",
    auChapterOf: "Chapter {num} of {total}",
    auChapterAria: "Select audio chapter",
    auSubAria: "Select sub-lesson audio",
    auFullOverview: "Full Chapter Overview",
    auLangAria: "Audio narration language",
    auOptTe: "Telugu Audio",
    auOptEn: "English Audio",
    auSpeedAria: "Playback speed",
    auRate075: "0.75x Slow",
    auRate095: "0.95x Calm",
    auRate100: "1.0x Normal",
    auRate115: "1.15x Brisk",
    auRate130: "1.3x Fast",
    auCheckingVoices: "Checking browser speech voices...",
    auUnsupported: "SpeechSynthesis audio narration is not supported in this browser. You can still read the highlighted lesson script below.",
    auReadyPlay: "Ready to play",
    auPlayBtn: "▶ Play",
    auPauseBtn: "⏸ Pause",
    auResumeBtn: "⏯ Resume",
    auStopBtn: "⏹ Stop",
    auCompatNote: "Uses your browser's SpeechSynthesis voices (structured cleanly to support local audio files as well).",
    gjHeaderTitle: "{name}'s Personal Growth Journey",
    gjHeaderSub: "Educational self-development overview • Day {days} of your learning journey",
    gjExportBtn: "⬇ Export Growth Summary",
    gjPrintBtn: "🖨️ Print Summary",
    gjDisclaimer: "Note: These statistics track your study habits and reflections for personal motivation only, without medical or psychological evaluations.",
    gjStartPill: "🌱 My Starting Point",
    gjStartedDate: "Started {date}",
    gjStartDesc: "You have been learning with Mind Mastery for {days} {unit}. Every small pause and reflection builds steady clarity.",
    gjDaySingular: "day",
    gjDayPlural: "days",
    gjTodayPill: "📅 My Progress Today",
    gjTodayTasks: "Daily Tasks:",
    gjTodayChallenge: "Daily Challenge:",
    gjTodayChallengeOpen: "Open",
    gjTodaySubLessons: "Sub-Lessons Done:",
    gjToday5Min: "5-Min Speaking Days:",
    gjTodayJM: "Today's Journal / Moods:",
    gjNextGoalPill: "🎯 My Next Learning Goal",
    gjSaveGoalBtn: "Save Next Goal",
    gjWeeklyTitle: "Weekly Learning Summary (Last 7 Days)",
    gjWeeklySub: "Your recent 7-day consistency",
    gjMonthlyTitle: "Monthly Learning Summary (Last 30 Days)",
    gjMonthlySub: "Broader 30-day growth statistics",
    gjStatCh: "Chapters Completed",
    gjStatChl: "Daily Challenges",
    gjStatJr: "Journal Entries",
    gjStatMd: "Mood Check-ins",
    gjBadgesTitle: "My Achievements ({unlocked} / {total})",
    gjBadgesSub: "Personal milestones unlocked through steady learning",
    gjBadgeUnlocked: "✓ Unlocked",
    gjBadgeLocked: "Locked",
    gjLessonsTitle: "Lessons Learned ({done} / {total})",
    gjLessonsSub: "Key takeaways from chapters you have completed",
    gjLessonsEmpty: "Complete any wellness chapter to collect its key takeaway here.",
    gjRevisitBtn: "Revisit",
    gjNotesTitle: "Personal Reflection Notes",
    gjNotesSub: "Save quick personal insights on your growth",
    gjNotesPh: "Write a personal growth takeaway...",
    gjNotesEmpty: "No personal growth notes yet. Add one milestone reflection above.",
    gjSnapTitle: "Weekly Review Snapshot",
    gjSnapSub: "From your Mind Transformation Plan",
    gjEditBtn: "Edit",
    gjSnapWins: "Wins & Progress",
    gjSnapWinsEmpty: "Not written yet — add your wins in Mind Transformation.",
    gjSnapChallenges: "Challenges & Lessons",
    gjSnapChallengesEmpty: "Not written yet.",
    gjSnapNextFocus: "Next Week's Focus",
    gjSnapNextEmpty: "No focus target set yet.",
    gjFavsTitle: "Favorites Collection",
    gjFavsSub: "{lessons} lessons • {quotes} quotes saved",
    gjFavLessons: "Favorite Lessons",
    gjFavLessonsEmpty: "Save any lesson with the \"♡ Save Lesson\" button inside a chapter.",
    gjFavQuotes: "Favorite Quotes",
    gjFavQuotesEmpty: "Save inspiring quotes in the Quote Gallery.",
    gjTimelineTitle: "My Learning Journey Timeline",
    gjTimelineSub: "Chronological milestones across chapters, daily challenges, journal reflections, and mood check-ins",
    gjTlJoinedTitle: "My Starting Point: Joined Mind Mastery",
    gjTlJoinedDetail: "Began building self-awareness and personal growth habits.",
    gjTlChPrefix: "Completed Chapter: {title}",
    gjTlChlPrefix: "Daily Mind Challenge ({cat}): {title}",
    gjTlChlFallbackDetail: "Completed daily thinking exercise.",
    gjTlJrPrefix: "Journal ({cat}): {title}",
    gjTlMdPrefix: "Mood Check-in: {emoji} {label}",
    gjTlMdFallbackDetail: "Recorded everyday mood check-in.",
    setPrefsTitle: "Personal Preferences & Daily Reminder",
    setPrefsSub: "Customize your name, theme, language, and learning reminder",
    setNameLabel: "Display Name",
    setThemeLabel: "Appearance Theme",
    setThemeLight: "Light Mode",
    setThemeDark: "Dark Mode",
    setLangLabel: "Application Language",
    setLangOptTe: "తెలుగు (Telugu Only)",
    setLangOptEn: "English (English Only)",
    setReminderLabel: "Enable Daily Learning Reminder Banner on Dashboard",
    setReminderTimeLabel: "Preferred Daily Reminder Time",
    setSaveBtn: "Save Preferences",
    setDataTitle: "Local Data, Print & Privacy",
    setDataSub: "All data is stored only on this device via LocalStorage",
    setDataDesc: "You can print your Personal Growth Summary (or save as PDF), download a JSON backup of your progress, or reset your data anytime.",
    setPrintBtn: "Print Growth Summary",
    setExportBtn: "Export Backup (JSON)",
    setResetBtn: "Reset Chapter Progress",
    setClearBtn: "Clear All Saved Data",
    toastNewQuote: "Showing a new inspirational quote.",
    toastNewAff: "Showing a new affirmation.",
    toastGoalAdded: "Learning goal added.",
    toastTaskAdded: "Daily task added.",
    toastResetTasksTitle: "Reset Daily Tasks?",
    toastResetTasksMsg: "Uncheck all daily tasks so you can start a fresh day?",
    toastResetTasksDone: "Daily tasks reset for today.",
    toastReminderDismissed: "Reminder dismissed for today. You can customize it in Settings.",
    toastChComplete: "Chapter completed! Growth milestones updated.",
    toastChUnmark: "Chapter unmarked.",
    toastFavAdded: "Lesson saved to Favorites!",
    toastFavRemoved: "Removed from Favorites.",
    toastPromptApplied: "Reflection questions added to Journal.",
    toastQuoteFavAdded: "Quote saved to Favorites!",
    toastQuoteFavRemoved: "Quote removed from Favorites.",
    toastChallengeAlreadyDone: "You already completed today's challenge!",
    toastChallengeCompleteFallback: "Today's Daily Mind Challenge completed!",
    toastAudioUnsupported: "SpeechSynthesis is not available in this browser.",
    toastAudioAllDone: "Finished reading the full audio lesson!",
    toastAudioStopped: "Audio playback stopped.",
    toastGoalUpdated: "Next learning goal saved!",
    toastGrowthNoteSaved: "Personal growth reflection saved!",
    toastSubDone: "Sub-lesson completed! Progress updated.",
    toastSubUnmark: "Sub-lesson marked incomplete.",
    toastSpeechUnsupported: "Voice preview is not supported in this browser.",
    toastTopicGenerated: "New speaking topic generated!",
    toast5MinDone: "Daily 5-minute speaking practice marked done!",
    toastInterviewSaved: "Interview practice answer saved to Journal!",
    toastHabitAdded: "Healthy habit added.",
    toastRoutineSaved: "Daily routine saved locally.",
    toastWeeklySaved: "Weekly review saved locally.",
    toastJournalPromptLoaded: "Reflection prompt loaded—write your honest thoughts!",
    toastJournalSaved: "Journal entry saved locally.",
    toastJournalDeleted: "Journal entry deleted.",
    toastMoodSaved: "Mood check-in saved.",
    toastMoodDeleted: "Mood entry removed.",
    toastPrefsSaved: "Preferences saved!",
    toastBackupDone: "Local backup JSON downloaded.",
    toastResetProgressTitle: "Reset Chapter Progress?",
    toastResetProgressMsg: "This will unmark your completed chapters while keeping your Journal entries and Mood check-ins.",
    toastResetProgressDone: "Chapter progress has been reset.",
    toastClearAllTitle: "Clear All Saved Data?",
    toastClearAllMsg: "This removes your journal notes, moods, tasks, habits, and chapter progress from this browser.",
    toastClearAllDone: "All saved data cleared.",
    toastSavedToJournal: "Saved to your Personal Journal!",
    audioCompletedStatus: "Completed lesson!",
    audioStoppedStatus: "Stopped",
    audioPausedStatus: "Paused at segment {idx} / {total}",
    audioPlayingStatus: "Playing {idx} of {total}: {label}",
    audioErrorNotice: "Could not start browser speech voice ({err}). You can still read all lesson segments below.",
    audioWarnNoTeVoice: "Note: No dedicated Telugu (te-IN) TTS voice was detected on this device—using system fallback voice while displaying full Telugu text.",
    audioReadyTe: "Telugu voice ready: {name}. Click Play to start.",
    audioReadyEn: "English voice ready: {name}. Click Play to start.",
    audioReadyFallback: "Browser voice ready ({lang}). Click Play to listen.",
    exOverFb1: "In My Control ✓ — Great choice! A 10-minute outline turns vague worry into clear action.",
    exOverFb2: "Outside My Control ↻ — Trying to read minds fuels repetitive loops. Focus on clear, kind communication instead.",
    exOverFb3: "In My Control ✓ — Small physical action breaks overthinking immediately.",
    exOverFb4: "Outside My Control ↻ — You cannot edit the past, only extract one useful lesson and move forward.",
    exFearPrefix: "Fear Ladder:",
    exFearBody: "Challenge: {challenge}\nSafe 5-minute first step: {step}",
    exNegPerspective: "Evidence-Based Perspective",
    exNegReframe1: "Balanced Reframe: Making a mistake shows me one specific thing to practice—it does not erase everything I do well.",
    exNegReframe2: "Balanced Reframe: Everyone moves along a different timeline. My only goal is steady progress from yesterday.",
    exNegReframe3: "Balanced Reframe: Trying teaches me real skills whether it goes smoothly or needs another attempt.",
    exStressDoneAll: "Nice! Your body just received a gentle calm signal.",
    exStressProgress: "{done} of {total} resets completed.",
    exConfWinTitle: "Daily Confidence Win",
    exEqFix: "Not quite empathetic — Dismissing a task as 'easy' can make the other person feel unheard.",
    exEqEmpathy: "Empathetic Choice ✓ — You validated their feeling first and offered practical, respectful support!",
    exEqCompare: "Not quite empathetic — Shifting focus to yourself stops genuine connection.",
    exDiscActive: "Focus sprint active—stay with one task",
    exDiscDone: "Focus sprint complete! Take a 5-minute break.",
    exDiscToastDone: "Focus sprint completed!",
    exSocialShare: "Unsafe Choice — Friendly conversation in public should never include private home addresses or passwords.",
    exSocialBoundary: "Respectful & Safe ✓ — Polite, calm, and clearly protects your personal privacy!",
    exSocialRude: "Too harsh — You can set a firm, safe boundary calmly without shouting unless there is immediate danger.",
    exListenInt: "Clarifying Switch ✓: Wait 2 seconds, then ask: 'Just to be sure I follow, what happened next?'",
    exListenDis: "Clarifying Switch ✓: 'I see this a bit differently—could you help me understand what led you to that view?'",
    exListenUnc: "Clarifying Switch ✓: 'Thank you for explaining! Could you repeat the deadline part once more so I get it right?'",
    exBodyDoneAll: "Ready! Calm posture, open presence, and steady breath.",
    exBodyProgress: "{done} of {total} body language cues checked.",
    exLeadTitlePrefix: "Leadership Plan:",
    exLeadBody: "Decision / Task: {decision}\nNext Responsible Step: {step}",
    chFavAddedTitle: "\"{title}\" added to favorite lessons!",
    chFavRemovedTitle: "\"{title}\" removed from favorites.",
    chDoneBadgeTitle: "\"{title}\" completed + New Badge Unlocked!",
    chDoneTitle: "\"{title}\" marked as completed!",
    chUndoneTitle: "\"{title}\" marked as incomplete.",
    chReflectPrefill: "Chapter: {title}\n\nReflection prompts:\n- {prompts}\n\nMy thoughts:\n",
    subReflectPrefill: "{title}\n\nReflection:\n- {prompts}\n\nMy notes:\n",
    spPracticeHeading: "Practice Aloud (Slow & Clear):",
    spIntroScriptTitle: "My Self-Introduction Script",
    spIntroTpl: "Hello everyone, my name is {name}. I am currently {role}, and I really enjoy {interest}. Thank you!",
    sp5MinDoneMsg: "5 minutes complete! Click Mark Done to log today's practice.",
    sp5MinStoppedMsg: "Timer stopped. Start anytime for 5 calm minutes.",
    cmInterviewSavedTitle: "Interview Practice: {question}",
    brPaused: "Session paused. Notice how your body feels.",
    brInhale: "Inhale",
    brInhaleInstr: "Breathe in gently through your nose...",
    brExhale: "Exhale",
    brExhaleInstr: "Breathe out slowly and soften your shoulders...",
    grDoneAll: "Well done—you are grounded in the present moment.",
    grProgress: "{done} of 5 senses noticed. Take your time.",
    angActive: "Breathe & pause...",
    angDone: "Pause complete",
    angDoneToast: "Pause complete. You are ready to respond calmly.",
    angStoppedToast: "Pause timer stopped.",
    jDeleteTitle: "Delete Journal Entry",
    jDeleteMsg: "Are you sure you want to delete this journal entry? This cannot be undone.",
    jPromptPrefix: "Prompt:",
    toastBadgeUnlocked: "New Achievement Badge Unlocked!",
    auSpeedToast: "Speed updated to {rate}x. Press Play to continue.",
    auNoCompatVoice: "No compatible voice available for the selected language.",
    auPausedShort: "Paused",
    auResumedShort: "Resumed playback",
    auRecordedErr: "Recorded audio file could not be loaded.",
    auBlockedErr: "Audio playback was blocked by the browser.",
    auPlayingRec: "Playing recorded lesson...",
    auTeUnavailableShort: "Telugu voice unavailable",
    auTeUnavailableNotice: "Telugu voice support is unavailable in this browser/device. Switch to English Audio above or install a Telugu TTS voice in your system settings.",
    auNoVoicesNotice: "No speech voices reported by this browser yet. If voices load shortly, press Play, or read the lesson below.",
    auFailedStatus: "Audio playback failed",
    auPracticeNoTeVoice: "Telugu voice is unavailable in this browser. Open Audio Lessons for voice details.",
    auPracticeNoEnVoice: "No English voice available in this browser.",
    navRoadmap: "Learning Roadmap",
    navSmartSearch: "Smart Search",
    navGoals: "Goal Setting",
    navWeeklyReview: "Weekly Review",
    navRevisionCenter: "Practice & Revision",
    navRelaxationCenter: "Relaxation & Reset",
    breatheBtn: "Relax & Reset",
    certPrintBtn: "Print / Save PDF",
    searchPlaceholder: "Search lessons...",
    searchInputAria: "Search lessons, quotes, and notes",
    readingToggleAria: "Toggle comfortable reading mode",
    rmTitle: "Personal Learning Roadmap",
    rmSub: "Structured progression from beginner clarity to confident expression and leadership",
    rmNextTitle: "Recommended Next Step",
    rmNextDoneAll: "Amazing! You have completed all 16 chapters in your roadmap.",
    rmNextBtn: "Continue Learning →",
    rmReviewBtn: "Open Revision Center →",
    rmStage1Title: "Stage 1: Beginner — Mind Clarity & Emotional Balance",
    rmStage1Sub: "Chapters 1–5 • Calm overthinking, negative self-talk, fear, stress, and anger",
    rmStage2Title: "Stage 2: Intermediate — Inner Strength & Daily Habits",
    rmStage2Sub: "Chapters 6–10 • Build confidence, empathy, mindfulness, focus, and daily routines",
    rmStage3Title: "Stage 3: Mastery — Expression, Relationships & Leadership",
    rmStage3Sub: "Chapters 11–16 • Master speaking, communication, social warmth, listening, body language, and decisions",
    rmStageProg: "{done} of {total} completed",
    rmCertBtn: "View Stage Certificate",
    rmStatusDone: "✓ Completed",
    rmStatusNext: "Next Recommended",
    rmStatusReady: "Available",
    dashRecommendedBadge: "Recommended Next Lesson",
    dashRoadmapLink: "Full Roadmap →",
    dashGoalsCenterBtn: "Manage All Goals →",
    goTitle: "Personal Goal Setting",
    goSub: "Create Daily, Weekly, and Monthly growth goals, adjust progress, and review completed history",
    goAddTitle: "Create a New Goal",
    goTextLabel: "Goal Description",
    goTextPh: "e.g., Practice 10 minutes of mindful breathing every morning",
    goTimeframeLabel: "Timeframe",
    goTfDaily: "Daily Goal",
    goTfWeekly: "Weekly Goal",
    goTfMonthly: "Monthly Goal",
    goAddBtn: "Add Goal",
    goFilterAll: "All Active",
    goActiveListTitle: "Active Goals ({count})",
    goProgressLabel: "Progress: {pct}%",
    goEditBtn: "Edit",
    goSaveBtn: "Save",
    goDoneBtn: "✓ Mark Complete",
    goReopenBtn: "Reopen",
    goHistoryTitle: "Completed Goal History ({count})",
    goHistorySub: "Every completed goal is celebrated and archived here",
    goHistoryEmpty: "No completed goals archived yet. Mark any goal complete above when finished.",
    goEmptyFiltered: "No active goals in this timeframe yet.",
    goCompletedOn: "Completed:",
    goCreatedOn: "Created:",
    toastGoalUpdatedItem: "Goal updated!",
    toastGoalCompleted: "Goal marked completed! Added to your goal history.",
    toastGoalReopened: "Goal moved back to active goals.",
    toastGoalDeleted: "Goal deleted.",
    wrTitle: "Weekly Learning & Reflection Review",
    wrSub: "Review your past 7 days of lessons, habits, and reflections, then set next week's focus",
    wrChartTitle: "7-Day Activity Visualization",
    wrChartSub: "Daily wellness actions logged across the past week",
    wrCompletedChTitle: "Completed Lessons in Roadmap",
    wrCompletedChSub: "{recent} finished this week • {total} finished overall",
    wrCompletedChEmpty: "No chapters completed yet. Start Stage 1 in Learning Roadmap!",
    wrStatsCh: "Chapters (7d)",
    wrStatsSub: "Sub-Lessons Total",
    wrStatsChl: "Challenges (7d)",
    wrStatsJr: "Journals (7d)",
    wrStatsMd: "Moods (7d)",
    wrStatsHabits: "Habit Checks",
    wrSnapFormTitle: "Weekly Reflection & Next Week's Goals",
    wrSnapFormSub: "Synced with Mind Transformation & archived weekly",
    wrArchiveSnapBtn: "Save & Archive Weekly Review",
    wrArchiveTitle: "Archived Weekly Reviews ({count})",
    wrArchiveSub: "Past weekly snapshots saved locally",
    wrArchiveEmpty: "No archived weekly snapshots yet. Save your first review on the left!",
    toastWeeklySnapshotSaved: "Weekly review saved & archived!",
    rcTitle: "Practice & Revision Center",
    rcSub: "Revisit completed chapters, rehearse conversations, test your recall, and organize key notes",
    rcCompletedTitle: "Completed Chapters Review ({count})",
    rcCompletedSub: "Click any completed chapter to revise its takeaway or listen in Audio Mode",
    rcCompletedEmpty: "Complete your first chapter to unlock chapter revision cards here.",
    rcFavoritesTitle: "Saved Favorite Lessons ({count})",
    rcFavoritesEmpty: "Use '♡ Save Lesson' inside any chapter to pin important lessons here.",
    rcQuizTitle: "Active Recall Practice",
    rcQuizSub: "Test your understanding with a gentle prompt from your lessons",
    rcQuizRevealBtn: "Show Key Insight",
    rcQuizNextBtn: "Next Question →",
    rcConvTitle: "Conversation Dialogue Revision",
    rcConvSub: "Select a real-life scenario to read aloud and practice responses",
    rcNotesTitle: "Important Revision Notes ({count})",
    rcNotesSub: "Save key personal rules, reminders, or highlights from any chapter",
    rcNoteTagLabel: "Related Chapter",
    rcNotePh: "Write an important takeaway or rule to remember...",
    rcAddNoteBtn: "Save Note",
    rcNotesEmpty: "No revision notes added yet. Write one helpful reminder above!",
    rcListenAudioBtn: "🎧 Listen",
    toastRevisionNoteSaved: "Important revision note saved!",
    toastRevisionNoteDeleted: "Revision note removed.",
    ssTitle: "Smart Search",
    ssSub: "Search instantly across all 16 chapters, 18 sub-lessons, exercises, dialogues, quotes, affirmations, and notes",
    ssInputPh: "Type a keyword (e.g., overthinking, breath, confidence, boundary, interview)...",
    ssBtn: "Search",
    ssAllFilter: "All Results",
    ssChFilter: "Chapters",
    ssSubFilter: "Sub-Lessons",
    ssConvExFilter: "Dialogues & Exercises",
    ssQuotesFilter: "Quotes & Affirmations",
    ssNotesFilter: "Journal, Goals & Notes",
    ssPromptEmpty: "Start typing above (or press '/' anytime) to search everything in Mind Mastery.",
    ssNoResults: "No matches found for \"{query}\". Try a shorter keyword or switch category filter.",
    ssResultCount: "Found {count} result(s) for \"{query}\"",
    ssOpenBtn: "Open →",
    ssTypeChapter: "Chapter",
    ssTypeSubLesson: "Sub-Lesson",
    ssTypeDialogue: "Dialogue Scenario",
    ssTypeQuote: "Quote",
    ssTypeAffirmation: "Affirmation",
    ssTypeChallenge: "Daily Challenge",
    ssTypeJournal: "Journal Entry",
    ssTypeGoal: "Goal",
    ssTypeNote: "Revision Note",
    rxTitle: "Relaxation & Reset Center",
    rxSub: "Gentle breathing, 5-4-3-2-1 grounding, calming ambient sounds, and unhurried guided mindfulness",
    rxNotice: "Educational Wellness Note: These activities support calm daily relaxation and focus. They are not medical treatment or clinical therapy.",
    rxSoundTitle: "Optional Calming Ambient Sounds",
    rxSoundSub: "Synthesized gently offline in your browser—no downloads or external audio needed",
    rxSoundRain: "Soft Rain",
    rxSoundRainSub: "Steady gentle rainfall texture",
    rxSoundOcean: "Calm Ocean Waves",
    rxSoundOceanSub: "Slow rising and fading coastal tide",
    rxSoundBowl: "Mindful Singing Tone",
    rxSoundBowlSub: "Soft warm harmonic chime drone",
    rxSoundVolLabel: "Volume",
    rxSoundStopBtn: "Stop Sound",
    rxSoundUnsupported: "Web Audio API is unavailable in this environment.",
    rxSoundPlaying: "Playing gently: {name}",
    rxActTitle: "Short Relaxation & Reset Activities",
    rxActSub: "Take 1–2 gentle minutes away from fast scrolling",
    rxEyeTitle: "20-20-20 Eye & Screen Rest",
    rxEyeDesc: "Look at something 20 feet away and soften your gaze for 20 seconds.",
    rxEyeStartBtn: "Start 20s Eye Rest",
    rxEyeReady: "Ready for a 20-second screen break",
    rxEyeActive: "Look gently into the distance... {sec}s left",
    rxEyeDone: "✓ Eyes rested! Blink softly twice.",
    rxStretchTitle: "60-Second Neck & Shoulder Release",
    rxStretch1: "Roll both shoulders slowly back 3 times in gentle circles.",
    rxStretch2: "Tilt your right ear comfortably toward your right shoulder for 2 breaths, then left.",
    rxStretch3: "Unclasp your hands, wiggle your fingers, and rest your palms gently down.",
    rxGuidedTitle: "Gentle Guided Mindfulness Scripts",
    rxGuidedSub: "Follow a slow step-by-step script quietly or play spoken audio",
    rxGuidedPlayBtn: "🔊 Listen Guided Script",
    gjCertsTitle: "Printable Completion Certificates",
    gjCertsSub: "Celebrate completed learning milestones with a printable keepsake certificate",
    gjCertFullTitle: "Mind Mastery Graduate Certificate",
    gjCertFullDesc: "Complete all 16 chapters ({done}/16 done)",
    gjCertStage1: "Stage 1: Mind Clarity & Emotional Balance",
    gjCertStage2: "Stage 2: Inner Strength & Daily Habits",
    gjCertStage3: "Stage 3: Communication & Leadership",
    gjCertPracticePreview: "Preview Progress Certificate",
    gjOpenCertBtn: "Open Certificate",
    gjBadgeDatePrefix: "Unlocked:",
    certEyebrow: "Mind Mastery • Educational Certificate",
    certTitle: "Certificate of Personal Growth & Learning",
    certPresentedTo: "Warmly presented to",
    certDescFull: "For thoughtfully completing all 16 chapters of the Mind Mastery Personal Growth & Communication curriculum.",
    certDescStage: "For completing {stageTitle} ({done} of {total} chapters completed in this stage).",
    certDescProgress: "Recognizing dedicated practice and reflection across {done} of {total} Mind Mastery chapters completed so far.",
    certDateLabel: "Issued Date",
    certProgressLabel: "Completed Milestones",
    certDisclaimer: "Educational self-development milestone certificate • Non-clinical personal learning record",
    setBrowserNotifyLabel: "Optional Browser Reminder Notification (when tab is open)",
    setBrowserNotifyBtn: "Allow Browser Notifications",
    setBrowserTestBtn: "Send Test Notification",
    setNotifUnsupported: "Browser notifications are not supported in this browser.",
    setNotifGranted: "Notification permission: Allowed (respects your chosen reminder time).",
    setNotifDenied: "Notification permission: Blocked by browser settings. In-app dashboard reminders remain active.",
    setNotifDefault: "Notification permission: Optional & not requested yet.",
    toastNotifGranted: "Browser notifications enabled! You will be reminded gently at your selected time.",
    toastNotifDenied: "Notification permission was not granted—no browser popups will be sent.",
    notifTitle: "Mind Mastery • Gentle Learning Reminder",
    notifBody: "Take 5 peaceful minutes today for a wellness lesson, Daily Challenge, or breathing pause.",
    setA11yTitle: "Accessibility & Reading Mode",
    setA11ySub: "Adjust font size, reading warmth, contrast, and motion comfort",
    setFontSizeLabel: "Text Size",
    setFontNormal: "Standard (100%)",
    setFontLarge: "Large (110%)",
    setFontXLarge: "Extra Large (122%)",
    setReadingModeLabel: "Comfortable Reading Mode (warm paper tint & relaxed line width)",
    setReducedMotionLabel: "Reduce Motion & Animations",
    setHighContrastLabel: "High Contrast Borders & Text",
    setShortcutsNote: "Keyboard Tips: Press '/' to jump to Smart Search, and 'Esc' to close menus or modals.",
    toastReadingOn: "Comfortable Reading Mode enabled.",
    toastReadingOff: "Comfortable Reading Mode turned off.",
    setExportJournalBtn: "Export Journal Only (JSON)",
    setExportProgressBtn: "Export Progress & Certificates (JSON)",
    setExportGoalsBtn: "Export Goals & Notes (JSON)",
    setRestoreChooseLabel: "Restore Backup from JSON File",
    toastExportSpecific: "Exported selected data cleanly!",
    toastRestoreTitle: "Restore Backup Data?",
    toastRestoreMsg: "Replace current browser data with the uploaded backup file? Valid fields will be restored safely.",
    toastRestoreSuccess: "Backup restored successfully!",
    toastRestoreInvalid: "Invalid backup file. Please choose a valid Mind Mastery JSON backup.",
    toastRestoreTooLarge: "Backup file is too large (max 2 MB).",
    toastStorageError: "Could not save locally — browser storage may be full or restricted.",
    edit: "Edit",
    jEditTitle: "Edit Journal Entry",
    jEditingBanner: "Editing saved reflection — save your update or cancel.",
    jUpdateBtn: "Update Entry",
    jCancelEditBtn: "Cancel Edit",
    jEditedLabel: "Edited",
    toastJournalUpdated: "Journal entry updated!",
    rcQuizCheckHint: "Choose the most helpful response below, or reveal the explanation:",
    rcQuizCorrectMsg: "Thoughtful match! Here is why this helps:",
    rcQuizSupportMsg: "Good reflection — let's explore the most helpful perspective:",
    rcQuizReviewed: "{count} / {total} chapters reviewed",
    rcQuizRevisitBtn: "Revisit Chapter →",
    confirmDelGoalTitle: "Delete Goal?",
    confirmDelGoalMsg: "Are you sure you want to remove this learning goal?",
    confirmDelTaskTitle: "Remove Task?",
    confirmDelTaskMsg: "Are you sure you want to remove this daily task?",
    confirmDelHabitTitle: "Delete Habit?",
    confirmDelHabitMsg: "Are you sure you want to remove this habit and its weekly check-ins?",
    confirmDelMoodTitle: "Delete Mood Entry?",
    confirmDelMoodMsg: "Are you sure you want to remove this mood check-in?",
    confirmDelSnapTitle: "Delete Weekly Snapshot?",
    confirmDelSnapMsg: "Are you sure you want to delete this archived weekly review?",
    confirmDelNoteTitle: "Delete Note?",
    confirmDelNoteMsg: "Are you sure you want to delete this personal note?",
    toastTaskDeleted: "Daily task removed.",
    toastHabitDeleted: "Habit removed.",
    toastSnapDeleted: "Weekly snapshot deleted.",
    toastGrowthNoteDeleted: "Personal note deleted.",
    techExpandAll: "Expand All",
    techCollapseAll: "Collapse All",
    techPracticedCount: "{done} / {total} Practiced",
    techMarkBtn: "Mark Technique Practiced",
    techDoneBtn: "✓ Practiced",
    techDonePill: "✓ Practiced",
    toastTechDone: "Practical technique marked as practiced!",
    toastTechUnmark: "Technique unmarked.",
    techVisualLabel: "Visual Learning Card",
    techLblMeaning: "💡 What does it mean?",
    techLblWhy: "🎯 Why is this useful?",
    techLblHow: "⚙️ How does it work?",
    techLblSteps: "🪜 Step-by-step instructions",
    techLblExample: "🌿 Simple real-life example",
    techLblWhen: "⏰ When to use this",
    techLblMistakes: "⚠️ Common mistakes to avoid",
    techLblPractice: "📝 Daily practice activity",
    techLblTakeaway: "✨ Key takeaway"
  },
  te: {
    appName: "మైండ్ మాస్టరీ",
    appTagline: "మానసిక ఆరోగ్యం & వ్యక్తిగత వికాసం",
    learningProgress: "అభ్యాస పురోగతి",
    navGroupOverview: "ముఖ్య వివరాలు",
    navDashboard: "హోమ్ డాష్‌బోర్డ్",
    navGroupWellness: "10 మనస్సు & మానసిక ఆరోగ్య అధ్యాయాలు",
    navGroupComm: "6 సంభాషణ & నాయకత్వ అధ్యాయాలు",
    navGroupTools: "సాధన & ఉపకరణాలు",
    navDailyChallenge: "రోజువారీ మనోబల సవాలు",
    navAudioLessons: "తెలుగు ఆడియో పాఠాలు",
    navGrowthJourney: "నా వికాస ప్రయాణం",
    navQuoteGallery: "స్ఫూర్తి సూక్తులు",
    navJournal: "వ్యక్తిగత డైరీ",
    navMoodTracker: "మనోస్థితి ట్రాకర్",
    navSettings: "సెట్టింగులు",
    cancel: "రద్దు చేయండి",
    confirm: "నిర్ధారించండి",
    footerDisclaimer: "ఇది కేవలం విద్యా మరియు స్వీయ-అభివృద్ధి వేదిక మాత్రమే. వైద్య నిర్ధారణ, చికిత్స లేదా నిపుణుల సలహాకు ప్రత్యామ్నాయం కాదు.",
    langSwitchAria: "భాషను ఎంచుకోండి",
    navChaptersAria: "అభ్యాస అధ్యాయాలు",
    toggleMenuAria: "మెనూను తెరవండి లేదా మూసివేయండి",
    progressSub: "{total} అధ్యాయాలలో {done} పూర్తయ్యాయి",
    langSwitchedEn: "భాష ఇంగ్లీషుకు మార్చబడింది.",
    langSwitchedTe: "భాష తెలుగులోకి మార్చబడింది.",
    greetingMorning: "శుభోదయం",
    greetingAfternoon: "శుభ మధ్యాహ్నం",
    greetingEvening: "శుభ సాయంత్రం",
    weekdaysShort: ["సో", "మ", "బు", "గు", "శు", "శ", "ఆ"],
    weekdaysFull: ["సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని", "ఆది"],
    doneBadge: "పూర్తయింది",
    pendingBadge: "బాకీ ఉంది",
    completedText: "పూర్తయింది",
    incompleteText: "ఇంకా పూర్తికాలేదు",
    chapterNumLabel: "అధ్యాయం {num}",
    subLessonNumLabel: "ఉప-పాఠం {num}",
    yes: "అవును",
    no: "కాదు",
    save: "సేవ్ చేయండి",
    delete: "తొలగించండి",
    reset: "రీసెట్ చేయండి",
    close: "మూసివేయండి",
    start: "ప్రారంభించండి",
    pause: "ఆపండి",
    resume: "కొనసాగించండి",
    stop: "పూర్తిగా ఆపండి",
    next: "తరువాత",
    previous: "మునుపటి",
    minutesShort: "నిమి",
    secondsShort: "సెక",
    unknownDate: "ఈ రోజు",
    dashReminderLabel: "రోజువారీ అభ్యాస గుర్తు",
    dashReminderAria: "రోజువారీ అభ్యాస గుర్తు",
    dashReminderBody: "ఈ రోజు ఒక అభ్యాస పాఠం లేదా ప్రశాంత శ్వాస కోసం 5 నిమిషాలు కేటాయించండి.",
    dashStartNextLesson: "తదుపరి పాఠం ప్రారంభించండి",
    dashDismissToday: "ఈ రోజుకు మూసివేయండి",
    dashHeroAlt: "ప్రశాంతమైన పర్వత సూర్యోదయ దృశ్యం",
    dashHeroBadge: "✨ వ్యక్తిగత వికాసం & మానసిక ఆరోగ్య వేదిక",
    dashHeroSub: "భావోద్వేగ స్పష్టత, ప్రశాంత అలవాట్లు మరియు స్థిరమైన ఆత్మవిశ్వాసాన్ని ప్రతి రోజు ఒక్కో పాఠంతో పెంచుకోండి.",
    dashBtnBreathe: "ప్రశాంత శ్వాస",
    dashBtnChallenge: "రోజువారీ సవాలు",
    dashBtnAudio: "తెలుగు ఆడియో",
    dashBtnJournal: "డైరీ తెరవండి",
    dashDailyQuote: "ఈ రోజు స్ఫూర్తి సూక్తి",
    dashNewQuote: "కొత్త సూక్తి",
    dashExploreAll: "అన్నీ చూడండి",
    dashStatsAria: "రోజువారీ అభ్యాస సారాంశం",
    dashStatChapters: "పూర్తయిన అధ్యాయాలు",
    dashStatTasks: "పూర్తయిన రోజువారీ పనులు",
    dashStatChallenges: "పూర్తయిన సవాళ్లు",
    dashStatMood: "తాజా మనోస్థితి",
    dashNotLogged: "నమోదు కాలేదు",
    dashChallengeSub: "ప్రతి రోజు జీవితంలో ఆచరించదగిన ఒక ఆలోచనా అభ్యాసం",
    dashDoneToday: "✓ ఈ రోజు పూర్తయింది",
    dashReviewChallenge: "ఈ రోజు సవాలును చూడండి",
    dashStartChallenge: "ఈ రోజు సవాలును ప్రారంభించండి →",
    dashAudioSub: "తెలుగులో అధ్యాయ పాఠాలను వినండి",
    dashAudioPill: "🎧 ఆడియో విధానం",
    dashAudioDesc: "విశ్రాంతి తీసుకుంటూ వినాలనుకుంటున్నారా? ప్రత్యక్ష వాక్య సూచిక మరియు వేగ నియంత్రణతో అధ్యాయ పాఠాలను తెలుగులో వినండి.",
    dashOpenAudio: "ఆడియో పాఠాలు తెరవండి →",
    dashAngerPauseBtn: "కోప విరామ సాధనం",
    dashTimelineTitle: "అభ్యాస ప్రయాణ క్రమం",
    dashTimelineSub: "మానసిక స్పష్టత నుండి వ్యక్తిగత పరివర్తన వరకు మీ అడుగుల ప్రయాణం",
    dashBadgesTimelineBtn: "పురస్కారాలు & ప్రయాణం",
    dashPrintSummaryBtn: "సారాంశాన్ని ప్రింట్ చేయండి",
    dashStepLabel: "అడుగు {num}",
    dashNextArrow: "తదుపరి →",
    dashAffirmationsTitle: "రోజువారీ సానుకూల వాక్యాలు",
    dashAffirmationsSub: "ఈ రోజు కోసం ప్రశాంతమైన మనోబల వాక్యం",
    dashNewAffirmation: "కొత్త వాక్యం",
    dashLogMoodBtn: "ఈ రోజు మనోస్థితి నమోదు",
    dashMilestonesTitle: "సాధించిన మైలురాళ్ళు",
    dashMilestonesSub: "{total} వికాస పురస్కారాలలో {unlocked} అన్‌లాక్ అయ్యాయి",
    dashViewAllBtn: "అన్నీ చూడండి",
    dashUnlocked: "సాధించబడింది",
    dashGoalsTitle: "రోజువారీ అభ్యాస లక్ష్యాలు",
    dashGoalsSub: "ఈ రోజు కోసం స్పష్టమైన, ఆచరణసాధ్యమైన లక్ష్యాలను పెట్టుకోండి",
    dashAddGoalPlaceholder: "ఒక లక్ష్యాన్ని జోడించండి (ఉదా: ప్రశాంత విరామం పాటించడం)",
    dashAddBtn: "జోడించు",
    dashGoalsEmpty: "ఇంకా లక్ష్యాలు జోడించబడలేదు. పైన ఒక చిన్న లక్ష్యాన్ని జోడించండి.",
    dashDeleteGoalAria: "లక్ష్యాన్ని తొలగించండి",
    dashTasksTitle: "రోజువారీ మానసిక ఆరోగ్య పనులు",
    dashTasksSub: "ఈ రోజు సానుకూల అభ్యాసాలను గుర్తు పెట్టుకోండి (స్థానికంగా సేవ్ అవుతాయి)",
    dashResetDayBtn: "రోజు రీసెట్",
    dashAddTaskPlaceholder: "కొత్త రోజువారీ పనిని జోడించండి...",
    dashRemoveTaskAria: "పనిని తొలగించండి",
    dashAllChaptersTitle: "అన్ని మానసిక ఆరోగ్య & నైపుణ్య అధ్యాయాలు (1–{total})",
    dashAllChaptersSub: "సరళమైన తెలుగు మార్గదర్శకాలతో మొత్తం {total} అధ్యాయాలను క్రమంగా నేర్చుకోండి",
    dashChapterPill: "అధ్యాయం {num} • {tag}",
    dashLessonPill: "పాఠం",
    dashSavedPill: "♥ సేవ్ చేసినవి",
    chOfTotal: "{total} అధ్యాయాలలో {num}వ అధ్యాయం • {tag}",
    chSaveLesson: "♡ పాఠాన్ని సేవ్ చేయండి",
    chFavorited: "♥ ఇష్టమైనది",
    chCompletedToastTitle: "🎉 అభినందనలు! అధ్యాయం పూర్తయింది!",
    chCompletedBannerBody: "మీరు {title} అధ్యాయాన్ని పూర్తి చేశారు. మీ పురోగతి మరియు మైలురాళ్ళు 'నా వికాస ప్రయాణం'లో సేవ్ చేయబడ్డాయి.",
    chViewMilestones: "మైలురాళ్ళు చూడండి",
    chCompletedUndo: "✓ పూర్తయింది (వెనక్కి మార్చడానికి క్లిక్ చేయండి)",
    chMarkComplete: "అధ్యాయం పూర్తయినట్లు గుర్తించండి",
    chReflectJournal: "డైరీలో ఆలోచనలు రాయండి",
    chSecIntro: "పరిచయం",
    chSecMeaning: "అర్థం",
    chSecSituations: "సాధారణ సందర్భాలు",
    chSecExamples: "ఉదాహరణలు",
    chSecComparison: "సమస్య పరిష్కారం vs పునరావృత ఆలోచన",
    chSecTechniques: "ఆచరణాత్మక పద్ధతులు",
    chSecDailyActivity: "రోజువారీ అభ్యాసం",
    chSecReflections: "ఆత్మపరిశీలన ప్రశ్నలు",
    chSecTakeaway: "ప్రధాన సందేశం",
    chTeSummaryTag: "ముఖ్య సారాంశం",
    chAnswerInJournal: "వీటికి డైరీలో సమాధానాలు రాయండి →",
    chNavAria: "అధ్యాయ నావిగేషన్",
    chPrevPrefix: "← మునుపటిది: {title}",
    chNextPrefix: "తదుపరిది: {title} →",
    chBackDashboard: "← హోమ్ డాష్‌బోర్డ్‌కు వెళ్ళండి",
    chViewGrowthJourney: "నా వికాస ప్రయాణం చూడండి →",
    toolBreatheTitle: "మృదువైన శ్వాస సాధనం",
    toolBreatheSub: "శ్వాసను బిగపట్టకుండా సహజంగా, నెమ్మదిగా లోపలికి తీసుకొని వదలండి",
    toolBreathePaceAria: "శ్వాస వేగం",
    toolBreatheBalanced: "సమతుల్యం (4 సె. లోపలికి • 4 సె. బయటకు)",
    toolBreatheSoothing: "ప్రశాంతం (4 సె. లోపలికి • 6 సె. బయటకు)",
    toolBreatheReady: "సిద్ధం",
    toolBreatheStartPrompt: "మృదువైన శ్వాస చక్రాన్ని ప్రారంభించడానికి 'ప్రారంభించండి' నొక్కండి",
    toolBreatheCycles: "పూర్తయిన శ్వాస చక్రాలు:",
    toolBreatheStartBtn: "శ్వాస ప్రారంభించండి",
    toolGroundingTitle: "5-4-3-2-1 గ్రౌండింగ్ అభ్యాసం",
    toolGroundingSub: "దృష్టిని ప్రస్తుత గదిలోకి తీసుకురావడానికి ఒక్కో అడుగును నెమ్మదిగా గుర్తించండి",
    grounding5: "ప్రస్తుతం నా చుట్టూ నేను చూడగలిగే 5 విషయాలు",
    grounding4: "నేను తాకగలిగే లేదా అనుభూతి చెందగలిగే 4 విషయాలు (కుర్చీ, నేల, దుస్తులు)",
    grounding3: "నేను వినగలిగే 3 మృదువైన శబ్దాలు",
    grounding2: "నేను గమనించగలిగే 2 వాసనలు లేదా స్వచ్ఛమైన గాలి అనుభూతి",
    grounding1: "ఈ క్షణంలో నేను కృతజ్ఞత చెప్పుకునే 1 విషయం",
    toolAngerTitle: "కోప విరామ సాధనం",
    toolAngerSub: "స్పందించే ముందు ప్రశాంత విరామం తీసుకొని మీ మనశ్శాంతిని మరియు సంబంధాలను కాపాడుకోండి",
    toolAngerDurAria: "విరామ సమయం",
    toolAngerSec30: "30 సెకన్లు",
    toolAngerSec60: "60 సెకన్లు",
    toolAngerSec90: "90 సెకన్లు",
    toolAngerReadyState: "విరామానికి సిద్ధం",
    toolAngerStartBtn: "విరామం ప్రారంభించండి",
    toolAngerStopBtn: "ఆపండి / రీసెట్",
    toolAngerRemTitle: "ప్రశాంత సంభాషణ గుర్తుచేసే మాటలు",
    toolAngerRemSub: "టైమర్ నడుస్తున్నప్పుడు భుజాలను సడలించి, మృదువుగా శ్వాస తీసుకుంటూ వీటిని చదవండి:",
    toolAngerRem1Title: "1. నెమ్మదించండి:",
    toolAngerRem1Body: "\"రాబోయే 10 సెకన్లలోనే నేను సమాధానం చెప్పాల్సిన అవసరం లేదు.\"",
    toolAngerRem2Title: "2. 'నేను' వాక్యాలు వాడండి:",
    toolAngerRem2Body: "\"నువ్వు ఎప్పుడూ ఇలాగే...\" బదులు \"ప్రస్తుతం నాకు ఒత్తిడిగా అనిపిస్తోంది\" అని చెప్పండి.",
    toolAngerRem3Title: "3. స్వరం తగ్గించండి:",
    toolAngerRem3Body: "కొంచెం నెమ్మదిగా మరియు మృదువుగా మాట్లాడటం వల్ల ఉద్రిక్తత వెంటనే తగ్గుతుంది.",
    toolAngerRem4Title: "4. అవసరమైతే విరామం తీసుకోండి:",
    toolAngerRem4Body: "\"మనం 5 నిమిషాలు ఆగి ఆ తర్వాత దీనిపై ప్రశాంతంగా మాట్లాడుదాం.\"",
    planDailyTitle: "రోజువారీ దినచర్య ప్రణాళిక",
    planDailySub: "మీ ఉదయం, మధ్యాహ్నం మరియు రాత్రి అలవాట్లను మార్చుకోండి",
    planMorning: "ఉదయపు ప్రారంభం",
    planAfternoon: "మధ్యాహ్న విరామం",
    planEvening: "రాత్రి ప్రశాంత ముగింపు",
    planSaveDaily: "దినచర్యను సేవ్ చేయండి",
    planWeeklyTitle: "వారపు సమీక్ష & వ్యక్తిగత ఆత్మపరిశీలన",
    planWeeklySub: "ఈ వారాన్ని నిజాయితీగా సమీక్షించి తదుపరి వారం దృష్టిని ఎంచుకోండి",
    planWeeklyWins: "1. విజయాలు & నేను చక్కగా నిర్వహించిన సందర్భాలు",
    planWeeklyWinsPh: "ఈ వారం ఏ విషయాలు బాగా జరిగాయి?",
    planWeeklyChallenges: "2. ఎదురైన సవాళ్లు & అవి నాకు నేర్పిన పాఠం",
    planWeeklyChallengesPh: "ఎక్కడ ఒత్తిడి లేదా ఏకాగ్రత లోపం అనిపించింది?",
    planWeeklyNext: "3. వచ్చే వారం కోసం ఒక ప్రధాన లక్ష్యం",
    planWeeklyNextPh: "ఉదా: ఉదయం 25 నిమిషాలు ఫోన్ లేకుండా ఏకాగ్రతతో చదవడం",
    planSaveWeekly: "వారపు సమీక్షను సేవ్ చేయండి",
    planHabitTitle: "ఆరోగ్యకరమైన అలవాట్ల ట్రాకర్ (7-రోజుల పట్టిక)",
    planHabitSub: "వారం పొడవునా అలవాటును పాటించిన రోజులను క్లిక్ చేసి గుర్తించండి",
    planAddHabitPh: "ట్రాక్ చేయడానికి ఒక మంచి అలవాటును జోడించండి...",
    planAddHabitBtn: "అలవాటు జోడించు",
    planHabitDays: "7 రోజులలో {count} రోజులు",
    planHabitToggleAria: "{name} అలవాటు {day}వ రోజును మార్చండి",
    planDeleteHabitAria: "అలవాటును తొలగించండి",
    jWriteTitle: "కొత్త డైరీ నమోదు రాయండి",
    jWriteSub: "రోజువారీ ఆలోచనలు, ఆత్మపరిశీలనలు మరియు నేర్చుకున్న అనుభవాలను నమోదు చేయండి",
    jUsePrompt: "సూచనను ఉపయోగించండి",
    jEntryType: "నమోదు రకం",
    jTypeDailyThought: "రోజువారీ ఆలోచన",
    jTypeReflection: "ఆత్మపరిశీలన",
    jTypeLearning: "నేర్చుకునే అనుభవం",
    jTypeGratitude: "కృతజ్ఞత",
    jTitleLabel: "శీర్షిక",
    jTitlePh: "ఈ ఆత్మపరిశీలనకు ఒక చిన్న శీర్షిక ఇవ్వండి...",
    jBodyLabel: "మీ ఆలోచనలు",
    jBodyPh: "నిజాయితీగా రాయండి—మీ నోట్స్ మీ బ్రౌజర్‌లోనే గోప్యంగా ఉంటాయి...",
    jSaveBtn: "డైరీ నమోదును సేవ్ చేయండి",
    jPrevTitle: "గత నమోదులు ({count})",
    jPrevSub: "స్థానికంగా మీ బ్రౌజర్‌లో భద్రపరచబడ్డాయి",
    jSearchPh: "నమోదులలో వెతకండి...",
    jFilterAria: "రకం ఆధారంగా వడపోత",
    jAllTypes: "అన్ని రకాలు",
    jEmptyTitle: "ఇంకా డైరీ నమోదులు లేవు",
    jEmptySub: "స్వీయ అవగాహనను పెంపొందించుకోవడానికి ఎడమవైపు మీ మొదటి ఆలోచనను రాయండి.",
    jDeleteAria: "డైరీ నమోదును తొలగించండి",
    mAwarenessNoteTitle: "స్వీయ అవగాహన గమనిక:",
    mAwarenessNoteBody: "ఈ ట్రాకర్ సాధారణ మనోస్థితి పదాల ద్వారా మీ రోజువారీ భావోద్వేగ ధోరణులను గమనించడానికి మాత్రమే సహాయపడుతుంది. ఇది ఎటువంటి వైద్య నిర్ధారణ చేయదు.",
    mRightNowTitle: "ప్రస్తుతం మీరు ఎలా భావిస్తున్నారు?",
    mRightNowSub: "ఒక సాధారణ భావాన్ని ఎంచుకుని, కావాలనుకుంటే చిన్న వివరణ రాయండి",
    mSelectAria: "మీ మనోస్థితిని ఎంచుకోండి",
    mNoteLabel: "చిన్న గమనిక (ఐచ్ఛికం)",
    mNotePh: "ఉదా: కొద్దిసేపు నడిచిన తర్వాత ప్రశాంతంగా అనిపించింది",
    mSaveBtn: "మనోస్థితిని సేవ్ చేయండి",
    mOverviewTitle: "మనోస్థితి దృశ్య సారాంశం",
    mOverviewSub: "మొత్తం నమోదు చేసినవి: {count}",
    mHistoryTitle: "మనోస్థితి చరిత్ర",
    mHistorySub: "ఇటీవలి మీ మనోస్థితి నమోదులు",
    mEmptyTitle: "ఇంకా మనోస్థితి నమోదులు లేవు.",
    mEmptySub: "మీ మొదటి మనోస్థితిని నమోదు చేయడానికి పైన ఒక భావాన్ని ఎంచుకోండి.",
    mDeleteAria: "మనోస్థితి నమోదును తొలగించండి",
    spModulePill: "ఆచరణాత్మక శిక్షణ విభాగం • {total}లో {done} పూర్తయ్యాయి",
    spModuleTitle: "మాట్లాడే నైపుణ్య ఉప-పాఠాలు (1–{total})",
    spModuleSub: "దశల వారీ మార్గదర్శనం, అభ్యాస వాక్యాలు మరియు ప్రగతి కోసం క్రింది ఉప-పాఠాన్ని ఎంచుకోండి",
    spOpenAudioBtn: "🎧 తెలుగు ఆడియో తెరవండి",
    spTabsAria: "మాట్లాడే నైపుణ్య ఉప-పాఠాలు",
    spSubOfTotal: "{total}లో {num}వ ఉప-పాఠం",
    spSubDoneBtn: "✓ ఉప-పాఠం పూర్తయింది",
    spSubMarkBtn: "ఉప-పాఠం పూర్తయినట్లు గుర్తించండి",
    spExplanation: "వివరణ",
    spStepsTitle: "ప్రారంభకుల కోసం సులభ దశలు",
    spExamplesTitle: "నిజజీవిత ఉదాహరణలు",
    spExamplesEnLearnTitle: "ఇంగ్లీష్ అభ్యాస ఉదాహరణలు (తెలుగు అర్థంతో)",
    spExerciseTitle: "రోజువారీ అభ్యాసం",
    spSentencesTitle: "అభ్యాస వాక్యాలు (నిదానంగా బిగ్గరగా చదవండి)",
    spSentencesEnLearnTitle: "ఇంగ్లీష్ అభ్యాస వాక్యాలు (తెలుగు అర్థంతో నిదానంగా చదవండి)",
    spListenBtn: "🔊 వినండి",
    spListenEnBtn: "🔊 ఇంగ్లీష్ వినండి",
    spReflectionsTitle: "ఆత్మపరిశీలన ప్రశ్నలు",
    spReflectBtn: "డైరీలో ఆలోచనలు రాయండి →",
    spIntroTitle: "స్వీయ పరిచయ అభ్యాసం",
    spIntroSub: "మీ స్వంత స్వీయ పరిచయాన్ని సిద్ధం చేసుకుని అభ్యాసం చేయండి",
    spIntroName: "నా పేరు",
    spIntroNamePh: "ఉదా: అరుణ్",
    spIntroRole: "నేను చదువుతున్నది / చేస్తున్న పని",
    spIntroRolePh: "ఉదా: సాఫ్ట్‌వేర్ ఇంజనీరింగ్ నేర్చుకుంటున్నాను",
    spIntroGoal: "ఒక ఆసక్తి / లక్ష్యం",
    spIntroGoalPh: "ఉదా: ఉపయోగకరమైన యాప్స్ తయారు చేయడం",
    spGenerateScript: "పరిచయ వాక్యం సిద్ధం చేయండి",
    spSaveJournal: "డైరీలో సేవ్ చేయండి",
    spTopicTitle: "యాదృచ్ఛిక ప్రసంగ అంశం",
    spTopicSub: "ఒక ఆరంభ వాక్యం + 2 ముఖ్య అంశాలతో 60 సెకన్లు మాట్లాడండి",
    spNewTopic: "కొత్త అంశం",
    sp5MinTitle: "రోజువారీ 5 నిమిషాల మాట్లాడే సవాలు",
    sp5MinTotalDays: "పూర్తయిన మొత్తం రోజులు: {count}",
    sp5MinTimerPill: "5:00 టైమర్",
    sp5MinStatusReady: "ఈ రోజు అంశంపై ప్రశాంతంగా బిగ్గరగా మాట్లాడండి",
    sp5MinStart: "5 నిమి. ప్రారంభించండి",
    sp5MinMarkDone: "పూర్తయినట్లు గుర్తించండి",
    sp5MinDoneToday: "✓ ఈ రోజు పూర్తయింది",
    sp5MinRunning: "మాట్లాడే అభ్యాసం కొనసాగుతోంది... నిదానమైన వేగం మరియు ప్రశాంత శ్వాస.",
    sp5MinStopped: "టైమర్ ఆపబడింది",
    sp5MinFinished: "అద్భుతం! 5 నిమిషాల అభ్యాసం పూర్తయింది!",
    cmModuleTitle: "సంభాషణ నైపుణ్య ఉప-పాఠాలు (1–{total})",
    cmModuleSub: "నిజజీవిత సంభాషణలు, ఎలా స్పందించాలి మరియు నివారించాల్సిన పొరపాట్లు",
    cmTabsAria: "సంభాషణ నైపుణ్య ఉప-పాఠాలు",
    cmWhatToSay: "ఏమి మాట్లాడాలి & ఎలా స్పందించాలి",
    cmExamplesTitle: "ఆచరణాత్మక ఉదాహరణలు",
    cmMistakesTitle: "సాధారణ సంభాషణ పొరపాట్లు",
    cmDialogueTitle: "నిజజీవిత సంభాషణ ఉదాహరణ",
    cmExerciseTitle: "ఆచరణాత్మక అభ్యాసం",
    cmDailyPracticeTitle: "రోజువారీ సంభాషణ అభ్యాసం",
    cmDailyPracticeSub: "సాధన చేయడానికి ఒక నిజజీవిత సందర్భాన్ని ఎంచుకోండి",
    cmInterviewTitle: "ఇంటర్వ్యూ సంభాషణ పాఠాలు",
    cmInterviewSub: "క్రమబద్ధమైన ఇంటర్వ్యూ సమాధానాలను సాధన చేసి డైరీలో సేవ్ చేయండి",
    cmInterviewSelect: "ఇంటర్వ్యూ ప్రశ్నను ఎంచుకోండి",
    cmTipPrefix: "సూచన:",
    cmSampleLabel: "ఉదాహరణ సమాధానం:",
    cmDraftLabel: "మీ స్వంత 60-సెకన్ల సమాధానాన్ని రాయండి",
    cmDraftPh: "మీ సమాధానాన్ని స్పష్టమైన తెలుగులో రాయండి...",
    cmSaveAnswerBtn: "సమాధానాన్ని డైరీలో సేవ్ చేయండి",
    exOverTitle: "అభ్యాసం: నియంత్రణ వర్గీకరణ",
    exOverSub: "ఆచరణాత్మక పని మరియు అనవసర ఆందోళన మధ్య తేడాను గుర్తించడానికి క్రింది అంశంపై క్లిక్ చేయండి",
    exOverC1Label: "రేపటి పనికి 10 నిమిషాల ప్రణాళిక సిద్ధం చేయడం",
    exOverC1Val: "రేపటి పనికి 10 నిమిషాల ప్రణాళిక సిద్ధం చేయడం",
    exOverC2Label: "ఎదుటివారు నా మెసేజ్ గురించి ఏమనుకున్నారో అని ఊహించడం",
    exOverC2Val: "ఎదుటివారు నా మెసేజ్ గురించి ఏమనుకున్నారో అని ఊహించడం",
    exOverC3Label: "నీరు త్రాగి మొదటి 5 నిమిషాల చిన్న అడుగు ప్రారంభించడం",
    exOverC3Val: "నీరు త్రాగి మొదటి 5 నిమిషాల చిన్న అడుగు ప్రారంభించడం",
    exOverC4Label: "రెండేళ్ల క్రితం చేసిన తప్పును మళ్ళీ మళ్ళీ తలుచుకోవడం",
    exOverC4Val: "రెండేళ్ల క్రితం చేసిన తప్పును మళ్ళీ మళ్ళీ తలుచుకోవడం",
    exFearTitle: "అభ్యాసం: సురక్షిత మొదటి అడుగు నిర్మాణం",
    exFearSub: "పెద్ద సంకోచాన్ని 5 నిమిషాల సురక్షితమైన చిన్న అడుగుగా మార్చండి",
    exFearChallenge: "నాకు కొంచెం భయం లేదా కంగారు అనిపిస్తున్న పని",
    exFearChallengePh: "ఉదా: రేపు తరగతిలో మాట్లాడటం",
    exFearTiny: "ఈ రోజు నేను వేసే 5 నిమిషాల సురక్షిత అడుగు",
    exFearTinyPh: "ఉదా: రెండు వాక్యాలను బిగ్గరగా ఒక్కసారి సాధన చేయడం",
    exFearSaveBtn: "అడుగును డైరీలో సేవ్ చేయండి",
    exNegTitle: "అభ్యాసం: సమతుల్య ఆలోచన మార్పిడి",
    exNegSub: "కఠినమైన ఆలోచనను న్యాయమైన, వాస్తవిక ఆలోచనగా ఎలా మార్చుకోవాలో చూడటానికి క్రింది వాక్యంపై క్లిక్ చేయండి",
    exNegBtn1: "\"నేను ఒక చిన్న తప్పు చేశాను, కాబట్టి నాకు ఏమీ రాదు.\"",
    exNegBtn2: "\"మిగిలిన వారందరూ నాకంటే చాలా ముందున్నారు.\"",
    exNegBtn3: "\"నేను ప్రయత్నిస్తే బహుశా విఫలమవుతానేమో.\"",
    exStressTitle: "అభ్యాసం: 2 నిమిషాల ఒత్తిడి ఉపశమనం",
    exStressSub: "ఈ నాలుగు శారీరక విశ్రాంతి దశలను ఇప్పుడే చేసి గుర్తు పెట్టుకోండి",
    exStressItem1: "భుజాలను పైకి ఎత్తకుండా ప్రశాంతంగా కిందికి దించండి",
    exStressItem2: "దవడను సడలించి కళ్ళకు విశ్రాంతి ఇవ్వండి",
    exStressItem3: "నిదానంగా ఒక గుక్కెడు నీరు త్రాగండి",
    exStressItem4: "తొందర లేకుండా 4 లోతైన శ్వాసలు తీసుకోండి",
    exConfTitle: "అభ్యాసం: చిన్న విజయాల నమోదు",
    exConfSub: "ఈ రోజు మీరు చేసిన ఒక నిజాయితీ ప్రయత్నం లేదా విజయాన్ని నమోదు చేయండి—ఇది మీ డైరీలో సేవ్ అవుతుంది",
    exConfPh: "ఉదా: అలసటగా ఉన్నా 20 నిమిషాలు శ్రద్ధగా చదువుకున్నాను",
    exConfSaveBtn: "విజయాన్ని డైరీలో సేవ్ చేయండి",
    exEqTitle: "అభ్యాసం: సహానుభూతి స్పందన పరిశీలన",
    exEqSub: "ఒక సహోద్యోగి \"ఈ పని ఒత్తిడి నాకు చాలా భారంగా ఉంది\" అని అన్నప్పుడు అత్యంత సహానుభూతితో కూడిన సమాధానం ఏది?",
    exEqBtn1: "\"త్వరగా పూర్తి చేయండి, ఇది చాలా సులభం కదా.\"",
    exEqBtn2: "\"నిజంగా కష్టంగా ఉన్నట్లుంది—మనం ముందుగా ఏ భాగాన్ని కలిసి పూర్తి చేద్దాం?\"",
    exEqBtn3: "\"నేను ఎంత బిజీగా ఉన్నానో చూస్తే మీకే అర్థమవుతుంది!\"",
    exDiscTitle: "అభ్యాసం: ఏకాగ్రత సమయ టైమర్",
    exDiscSub: "అంతరాయాలను దూరంగా పెట్టి ఒకే పనిపై ఏకాగ్రతతో సాధన చేయండి",
    exDiscDurAria: "ఏకాగ్రత సమయం",
    exDiscOpt10: "10 నిమిషాలు",
    exDiscOpt15: "15 నిమిషాలు",
    exDiscOpt25: "25 నిమిషాలు (ఏకాగ్రత విధానం)",
    exDiscReadyStatus: "ఒక ముఖ్య పనిని ఎంచుకుని 'ప్రారంభించండి' నొక్కండి",
    exDiscStartBtn: "ఏకాగ్రత ప్రారంభించండి",
    exDiscStopBtn: "ఆపండి / రీసెట్",
    exSocialTitle: "అభ్యాసం: గౌరవప్రదమైన & సురక్షిత సామాజిక ఎంపిక",
    exSocialSub: "బస్ స్టాప్ వద్ద ఒక అపరిచిత వ్యక్తి మీ ఇంటి చిరునామా మరియు ఫోన్ పాస్‌వర్డ్ అడిగితే సురక్షితమైన సమాధానం ఏది?",
    exSocialBtn1: "\"తప్పకుండా, నా చిరునామా మరియు వివరాలు ఇస్తాను.\"",
    exSocialBtn2: "\"నా వ్యక్తిగత వివరాలను గోప్యంగా ఉంచుతాను, ధన్యవాదాలు—మంచి రోజు!\"",
    exSocialBtn3: "వెంటనే వారిపై గట్టిగా అరవడం",
    exListenTitle: "అభ్యాసం: స్పష్టత ప్రశ్నల మార్పిడి",
    exListenSub: "తొందరపాటు స్పందనకు బదులుగా మర్యాదపూర్వకమైన స్పష్టత ప్రశ్నను ఎలా అడగాలో చూడటానికి క్లిక్ చేయండి",
    exListenBtn1: "\"ఆగండి, మీరు ఏం చెప్పదలచుకున్నారో నాకు అర్థమైపోయింది!\"",
    exListenBtn2: "\"దీనిలో ఏ మాత్రం అర్థం లేదు.\"",
    exListenBtn3: "సూచనలు అర్థం కాకపోయినా అడగకుండా మౌనంగా ఉండటం",
    exBodyTitle: "అభ్యాసం: 5-అంశాల భంగిమ & ఆత్మవిశ్వాస పరిశీలన",
    exBodySub: "సంభాషణ లేదా ప్రసంగానికి ముందు ఈ ఐదు శరీర భాష అంశాలను సరిచూసుకోండి",
    exBodyItem1: "వెన్ను నిటారుగా ఉంచి భుజాలను ప్రశాంతంగా సడలించాను",
    exBodyItem2: "చేతులు కట్టుకోకుండా సరళంగా, తెరిచి ఉంచాను",
    exBodyItem3: "ముఖంపై మృదువైన, ఆత్మీయమైన చిరునవ్వు ఉంది",
    exBodyItem4: "సౌకర్యవంతమైన, గౌరవమైన కంటి చూపు ఉంచాను",
    exBodyItem5: "మాట్లాడే ముందు ఒక ప్రశాంతమైన శ్వాస తీసుకున్నాను",
    exLeadTitle: "అభ్యాసం: నిర్ణయ స్పష్టత సహాయకారి",
    exLeadSub: "ఒక నిర్ణయం లేదా బృంద పనిని స్పష్టంగా ప్లాన్ చేసి దాని తదుపరి బాధ్యతాయుత అడుగును సేవ్ చేయండి",
    exLeadDecision: "నిర్ణయం లేదా ఉమ్మడి పని",
    exLeadDecisionPh: "ఉదా: మా బృంద ప్రసంగ స్లైడ్లను సిద్ధం చేయడం",
    exLeadStep: "తదుపరి బాధ్యతాయుత అడుగు",
    exLeadStepPh: "ఉదా: సాయంత్రం 6 గంటలలోపు 3 అంశాల ప్రణాళికను బృందంతో పంచుకోవడం",
    exLeadSaveBtn: "ప్రణాళికను డైరీలో సేవ్ చేయండి",
    qgTitle: "స్ఫూర్తి సూక్తుల సేకరణ",
    qgSub: "7 ప్రధాన వ్యక్తిత్వ వికాస విభాగాలలో మౌలిక సూక్తులు • {count} సేవ్ చేయబడ్డాయి",
    qgShowingFavs: "♥ ఇష్టమైనవి మాత్రమే",
    qgFavsOnly: "♡ ఇష్టమైనవి చూపించు",
    qgFilterAria: "సూక్తుల విభాగం వడపోత",
    qgEmptyTitle: "ఈ విభాగంలో సూక్తులు కనిపించలేదు.",
    qgEmptySub: "వేరే విభాగాన్ని ఎంచుకోండి లేదా ♡ సేవ్ బటన్‌తో సూక్తులను సేవ్ చేయండి.",
    qgSource: "మైండ్ మాస్టరీ ప్రత్యేక సూక్తి",
    qgSavedBtn: "♥ సేవ్ చేయబడింది",
    qgSaveBtn: "♡ సేవ్ చేయండి",
    dcBannerAlt: "కొత్త రోజువారీ సవాలును సూచించే ప్రశాంత సూర్యోదయం",
    dcBannerLabel: "రోజువారీ మనోబల సవాలు • {date}",
    dcYourNote: "మీ గమనిక: \"{note}\"",
    dcSituationTitle: "నిజజీవిత సందర్భం",
    dcExerciseTitle: "ఈ రోజు ఆలోచనా అభ్యాసం",
    dcStepsTitle: "దశల వారీ మార్గదర్శకం",
    dcStepsSub: "5–10 నిమిషాల్లో పూర్తి చేయగల సులభమైన, సురక్షిత అభ్యాసాలు",
    dcDoneNotice: "✓ ఈ రోజు సవాలు మీ చరిత్రలో నమోదైంది. రేపు కొత్త సవాలు వస్తుంది!",
    dcNoteLabel: "ఐచ్ఛిక ఆత్మపరిశీలన గమనిక",
    dcNotePh: "ఈ రోజు ఈ అభ్యాసం చేస్తున్నప్పుడు మీరు ఏమి గమనించారు?",
    dcCompleteBtn: "✓ ఈ రోజు సవాలు పూర్తయినట్లు గుర్తించండి",
    dcProgressTitle: "నైపుణ్యం వారీగా సవాళ్ల ప్రగతి",
    dcProgressSub: "పూర్తయిన మొత్తం సవాళ్లు: {count}",
    dcHistoryTitle: "రోజువారీ సవాళ్ల చరిత్ర ({count})",
    dcHistorySub: "రోజుకు ఒక సవాలు, స్థానికంగా సేవ్ అవుతుంది",
    dcHistoryEmptyTitle: "ఇంకా సవాళ్లు పూర్తికాలేదు.",
    dcHistoryEmptySub: "మీ చరిత్రను ప్రారంభించడానికి పైన ఉన్న ఈ రోజు సవాలును పూర్తి చేయండి!",
    auBannerSub: "ఆడియో అభ్యాస విధానం",
    auNarrationPill: "🎧 అధ్యాయ శ్రవణం",
    auSelectChapter: "అధ్యాయాన్ని ఎంచుకోండి",
    auAllReady: "మొత్తం {total} పాఠాలు వినడానికి సిద్ధంగా ఉన్నాయి",
    auChapterOf: "{total}లో {num}వ అధ్యాయం",
    auChapterAria: "ఆడియో అధ్యాయాన్ని ఎంచుకోండి",
    auSubAria: "ఉప-పాఠం ఆడియోను ఎంచుకోండి",
    auFullOverview: "పూర్తి అధ్యాయ సారాంశం",
    auLangAria: "ఆడియో భాష",
    auOptTe: "తెలుగు ఆడియో",
    auOptEn: "ఇంగ్లీష్ ఆడియో",
    auSpeedAria: "వినిపించే వేగం",
    auRate075: "0.75x నిదానం",
    auRate095: "0.95x ప్రశాంతం",
    auRate100: "1.0x సాధారణం",
    auRate115: "1.15x వేగవంతం",
    auRate130: "1.3x అత్యంత వేగం",
    auCheckingVoices: "బ్రౌజర్ శ్రవణ స్వరాలను పరిశీలిస్తోంది...",
    auUnsupported: "ఈ బ్రౌజర్‌లో ఆడియో శ్రవణం అందుబాటులో లేదు. అయినా క్రింద ఉన్న పూర్తి పాఠాన్ని మీరు చదువుకోవచ్చు.",
    auReadyPlay: "వినడానికి సిద్ధంగా ఉంది",
    auPlayBtn: "▶ ప్రారంభించండి",
    auPauseBtn: "⏸ ఆపండి",
    auResumeBtn: "⏯ కొనసాగించండి",
    auStopBtn: "⏹ పూర్తిగా ఆపండి",
    auCompatNote: "ఇది మీ బ్రౌజర్ స్పీచ్ వాయిస్‌లను ఉపయోగిస్తుంది (అవసరమైతే రికార్డు చేసిన ఆడియో ఫైళ్లకు కూడా అనుకూలంగా నిర్మించబడింది).",
    gjHeaderTitle: "{name} గారి వ్యక్తిగత వికాస ప్రయాణం",
    gjHeaderSub: "విద్యా స్వీయ-అభివృద్ధి సారాంశం • మీ అభ్యాస ప్రయాణంలో {days}వ రోజు",
    gjExportBtn: "⬇ ప్రగతి సారాంశాన్ని డౌన్‌లోడ్ చేయండి",
    gjPrintBtn: "🖨️ సారాంశాన్ని ప్రింట్ చేయండి",
    gjDisclaimer: "గమనిక: ఈ గణాంకాలు వ్యక్తిగత ప్రేరణ కోసం మీ అభ్యాస అలవాట్లను మరియు ఆలోచనలను మాత్రమే ట్రాక్ చేస్తాయి; ఇవి వైద్యపరమైన విశ్లేషణ కాదు.",
    gjStartPill: "🌱 నా ప్రారంభం",
    gjStartedDate: "ప్రారంభించిన తేదీ: {date}",
    gjStartDesc: "మీరు మైండ్ మాస్టరీతో {days} {unit}గా నేర్చుకుంటున్నారు. ప్రతి చిన్న విరామం మరియు ఆత్మపరిశీలన మనస్సుకు స్థిరమైన స్పష్టతను ఇస్తుంది.",
    gjDaySingular: "రోజు",
    gjDayPlural: "రోజులు",
    gjTodayPill: "📅 ఈ రోజు నా పురోగతి",
    gjTodayTasks: "రోజువారీ పనులు:",
    gjTodayChallenge: "రోజువారీ సవాలు:",
    gjTodayChallengeOpen: "బాకీ ఉంది",
    gjTodaySubLessons: "పూర్తయిన ఉప-పాఠాలు:",
    gjToday5Min: "5-నిమి మాట్లాడిన రోజులు:",
    gjTodayJM: "ఈ రోజు డైరీ / మనోస్థితి:",
    gjNextGoalPill: "🎯 నా తదుపరి అభ్యాస లక్ష్యం",
    gjSaveGoalBtn: "తదుపరి లక్ష్యాన్ని సేవ్ చేయండి",
    gjWeeklyTitle: "వారపు అభ్యాస సారాంశం (గత 7 రోజులు)",
    gjWeeklySub: "ఇటీవలి 7 రోజులలో మీ నిలకడ",
    gjMonthlyTitle: "నెలవారీ అభ్యాస సారాంశం (గత 30 రోజులు)",
    gjMonthlySub: "గత 30 రోజుల వికాస గణాంకాలు",
    gjStatCh: "పూర్తయిన అధ్యాయాలు",
    gjStatChl: "రోజువారీ సవాళ్లు",
    gjStatJr: "డైరీ నమోదులు",
    gjStatMd: "మనోస్థితి నమోదులు",
    gjBadgesTitle: "నా పురస్కారాలు ({unlocked} / {total})",
    gjBadgesSub: "నిలకడైన అభ్యాసంతో సాధించిన వ్యక్తిగత మైలురాళ్ళు",
    gjBadgeUnlocked: "✓ సాధించబడింది",
    gjBadgeLocked: "ఇంకా అన్‌లాక్ కాలేదు",
    gjLessonsTitle: "నేర్చుకున్న పాఠాలు ({done} / {total})",
    gjLessonsSub: "మీరు పూర్తి చేసిన అధ్యాయాల ముఖ్య సందేశాలు",
    gjLessonsEmpty: "ముఖ్య సందేశాలను ఇక్కడ సేకరించడానికి ఏదైనా అధ్యాయాన్ని పూర్తి చేయండి.",
    gjRevisitBtn: "మళ్ళీ చదవండి",
    gjNotesTitle: "వ్యక్తిగత ఆత్మపరిశీలన గమనికలు",
    gjNotesSub: "మీ వికాస ప్రయాణంలోని ముఖ్య ఆలోచనలను సేవ్ చేయండి",
    gjNotesPh: "మీ వ్యక్తిగత వికాస ఆలోచనను రాయండి...",
    gjNotesEmpty: "ఇంకా వ్యక్తిగత గమనికలు లేవు. పైన ఒక మైలురాయి ఆలోచనను జోడించండి.",
    gjSnapTitle: "వారపు సమీక్ష సారాంశం",
    gjSnapSub: "మీ మనస్సు పరివర్తన ప్రణాళిక నుండి",
    gjEditBtn: "సవరించండి",
    gjSnapWins: "విజయాలు & పురోగతి",
    gjSnapWinsEmpty: "ఇంకా రాయబడలేదు — మనస్సు పరివర్తన విభాగంలో నమోదు చేయండి.",
    gjSnapChallenges: "సవాళ్లు & నేర్చుకున్నవి",
    gjSnapChallengesEmpty: "ఇంకా రాయబడలేదు.",
    gjSnapNextFocus: "వచ్చే వారం ప్రధాన లక్ష్యం",
    gjSnapNextEmpty: "ఇంకా లక్ష్యం నిర్ణయించబడలేదు.",
    gjFavsTitle: "ఇష్టమైన వాటి సేకరణ",
    gjFavsSub: "{lessons} పాఠాలు • {quotes} సూక్తులు సేవ్ చేయబడ్డాయి",
    gjFavLessons: "ఇష్టమైన పాఠాలు",
    gjFavLessonsEmpty: "ఏదైనా అధ్యాయంలో \"♡ పాఠాన్ని సేవ్ చేయండి\" బటన్‌తో సేవ్ చేయండి.",
    gjFavQuotes: "ఇష్టమైన సూక్తులు",
    gjFavQuotesEmpty: "స్ఫూర్తి సూక్తుల విభాగంలో మీకు నచ్చిన సూక్తులను సేవ్ చేయండి.",
    gjTimelineTitle: "నా అభ్యాస ప్రయాణ క్రమం",
    gjTimelineSub: "అధ్యాయాలు, రోజువారీ సవాళ్లు, డైరీ మరియు మనోస్థితి నమోదుల కాలక్రమం",
    gjTlJoinedTitle: "నా ప్రారంభం: మైండ్ మాస్టరీలో చేరిక",
    gjTlJoinedDetail: "స్వీయ అవగాహన మరియు వ్యక్తిగత వికాస అలవాట్లను ప్రారంభించాను.",
    gjTlChPrefix: "పూర్తయిన అధ్యాయం: {title}",
    gjTlChlPrefix: "రోజువారీ మనోబల సవాలు ({cat}): {title}",
    gjTlChlFallbackDetail: "రోజువారీ ఆలోచనా అభ్యాసం పూర్తయింది.",
    gjTlJrPrefix: "డైరీ ({cat}): {title}",
    gjTlMdPrefix: "మనోస్థితి నమోదు: {emoji} {label}",
    gjTlMdFallbackDetail: "రోజువారీ మనోస్థితిని నమోదు చేశాను.",
    setPrefsTitle: "వ్యక్తిగత ప్రాధాన్యతలు & రోజువారీ గుర్తు",
    setPrefsSub: "మీ పేరు, థీమ్, భాష మరియు అభ్యాస గుర్తు సమయాన్ని మార్చుకోండి",
    setNameLabel: "ప్రదర్శన పేరు",
    setThemeLabel: "రూపకల్పన థీమ్",
    setThemeLight: "లైట్ మోడ్ (తెలుపు)",
    setThemeDark: "డార్క్ మోడ్ (చీకటి)",
    setLangLabel: "అప్లికేషన్ భాష",
    setLangOptTe: "తెలుగు (తెలుగు మాత్రమే)",
    setLangOptEn: "English (ఇంగ్లీష్ మాత్రమే)",
    setReminderLabel: "హోమ్ డాష్‌బోర్డ్‌లో రోజువారీ అభ్యాస గుర్తు బ్యానర్‌ను చూపించు",
    setReminderTimeLabel: "రోజువారీ గుర్తు కోసం కోరుకున్న సమయం",
    setSaveBtn: "ప్రాధాన్యతలను సేవ్ చేయండి",
    setDataTitle: "స్థానిక డేటా, ప్రింట్ & గోప్యత",
    setDataSub: "మీ సమాచారం అంతా ఈ బ్రౌజర్‌లోనే స్థానికంగా భద్రపరచబడుతుంది",
    setDataDesc: "మీరు మీ వ్యక్తిగత వికాస సారాంశాన్ని ప్రింట్ చేయవచ్చు, బ్యాకప్ ఫైల్‌ను డౌన్‌లోడ్ చేయవచ్చు లేదా ఎప్పుడైనా డేటాను రీసెట్ చేయవచ్చు.",
    setPrintBtn: "వికాస సారాంశాన్ని ప్రింట్ చేయండి",
    setExportBtn: "బ్యాకప్ డౌన్‌లోడ్ (JSON)",
    setResetBtn: "అధ్యాయ పురోగతిని రీసెట్ చేయండి",
    setClearBtn: "సేవ్ చేసిన మొత్తం డేటాను తొలగించండి",
    toastNewQuote: "కొత్త స్ఫూర్తి సూక్తి చూపబడుతోంది.",
    toastNewAff: "కొత్త సానుకూల వాక్యం చూపబడుతోంది.",
    toastGoalAdded: "అభ్యాస లక్ష్యం జోడించబడింది.",
    toastTaskAdded: "రోజువారీ పని జోడించబడింది.",
    toastResetTasksTitle: "రోజువారీ పనులను రీసెట్ చేయాలా?",
    toastResetTasksMsg: "కొత్త రోజును ప్రారంభించడానికి అన్ని రోజువారీ పనుల గుర్తులను తొలగించాలా?",
    toastResetTasksDone: "ఈ రోజు కోసం రోజువారీ పనులు రీసెట్ చేయబడ్డాయి.",
    toastReminderDismissed: "ఈ రోజుకు గుర్తు మూసివేయబడింది. సెట్టింగులలో మార్చుకోవచ్చు.",
    toastChComplete: "అధ్యాయం పూర్తయింది! వికాస మైలురాళ్ళు నవీకరించబడ్డాయి.",
    toastChUnmark: "అధ్యాయ గుర్తు తొలగించబడింది.",
    toastFavAdded: "పాఠం ఇష్టమైన వాటిలో సేవ్ చేయబడింది!",
    toastFavRemoved: "ఇష్టమైన వాటి నుండి తొలగించబడింది.",
    toastPromptApplied: "ఆత్మపరిశీలన ప్రశ్నలు డైరీలో చేర్చబడ్డాయి.",
    toastQuoteFavAdded: "సూక్తి ఇష్టమైన వాటిలో సేవ్ చేయబడింది!",
    toastQuoteFavRemoved: "సూక్తి ఇష్టమైన వాటి నుండి తొలగించబడింది.",
    toastChallengeAlreadyDone: "మీరు ఇప్పటికే ఈ రోజు సవాలును పూర్తి చేశారు!",
    toastChallengeCompleteFallback: "ఈ రోజు మనోబల సవాలు పూర్తయింది!",
    toastAudioUnsupported: "ఈ బ్రౌజర్‌లో ఆడియో శ్రవణం అందుబాటులో లేదు.",
    toastAudioAllDone: "పూర్తి ఆడియో పాఠం వినడం పూర్తయింది!",
    toastAudioStopped: "ఆడియో శ్రవణం ఆపబడింది.",
    toastGoalUpdated: "తదుపరి అభ్యాస లక్ష్యం సేవ్ చేయబడింది!",
    toastGrowthNoteSaved: "వ్యక్తిగత వికాస గమనిక సేవ్ చేయబడింది!",
    toastSubDone: "ఉప-పాఠం పూర్తయింది! పురోగతి నమోదైంది.",
    toastSubUnmark: "ఉప-పాఠం ఇంకా పూర్తికానట్లు గుర్తించబడింది.",
    toastSpeechUnsupported: "ఈ బ్రౌజర్‌లో వాయిస్ వినిపించడం సాధ్యపడలేదు.",
    toastTopicGenerated: "కొత్త ప్రసంగ అంశం ఇవ్వబడింది!",
    toast5MinDone: "రోజువారీ 5 నిమిషాల మాట్లాడే అభ్యాసం పూర్తయినట్లు గుర్తించబడింది!",
    toastInterviewSaved: "ఇంటర్వ్యూ సమాధానం డైరీలో సేవ్ చేయబడింది!",
    toastHabitAdded: "ఆరోగ్యకరమైన అలవాటు జోడించబడింది.",
    toastRoutineSaved: "రోజువారీ దినచర్య స్థానికంగా సేవ్ చేయబడింది.",
    toastWeeklySaved: "వారపు సమీక్ష స్థానికంగా సేవ్ చేయబడింది.",
    toastJournalPromptLoaded: "ఆలోచన సూచన లోడ్ చేయబడింది—మీ నిజాయితీ ఆలోచనలను రాయండి!",
    toastJournalSaved: "డైరీ నమోదు స్థానికంగా సేవ్ చేయబడింది.",
    toastJournalDeleted: "డైరీ నమోదు తొలగించబడింది.",
    toastMoodSaved: "మనోస్థితి నమోదు సేవ్ చేయబడింది.",
    toastMoodDeleted: "మనోస్థితి నమోదు తొలగించబడింది.",
    toastPrefsSaved: "ప్రాధాన్యతలు సేవ్ చేయబడ్డాయి!",
    toastBackupDone: "స్థానిక బ్యాకప్ ఫైల్ డౌన్‌లోడ్ చేయబడింది.",
    toastResetProgressTitle: "అధ్యాయ పురోగతిని రీసెట్ చేయాలా?",
    toastResetProgressMsg: "ఇది మీ డైరీ మరియు మనోస్థితి నమోదులను ఉంచి, పూర్తయిన అధ్యాయాల గుర్తులను మాత్రమే తొలగిస్తుంది.",
    toastResetProgressDone: "అధ్యాయ పురోగతి రీసెట్ చేయబడింది.",
    toastClearAllTitle: "సేవ్ చేసిన మొత్తం డేటాను తొలగించాలా?",
    toastClearAllMsg: "ఇది ఈ బ్రౌజర్ నుండి మీ డైరీ నోట్స్, మనోస్థితి, పనులు, అలవాట్లు మరియు అధ్యాయ పురోగతి మొత్తాన్ని తొలగిస్తుంది.",
    toastClearAllDone: "సేవ్ చేసిన మొత్తం డేటా తొలగించబడింది.",
    toastSavedToJournal: "మీ వ్యక్తిగత డైరీలో సేవ్ చేయబడింది!",
    audioCompletedStatus: "పాఠం పూర్తయింది!",
    audioStoppedStatus: "ఆపబడింది",
    audioPausedStatus: "{total}లో {idx}వ భాగం వద్ద ఆగింది",
    audioPlayingStatus: "{total}లో {idx}వ భాగం: {label}",
    audioErrorNotice: "బ్రౌజర్ వాయిస్ ప్రారంభించలేకపోయింది ({err}). అయినా క్రింద ఉన్న పూర్తి పాఠాన్ని చదవవచ్చు.",
    audioWarnNoTeVoice: "గమనిక: ఈ పరికరంలో ప్రత్యేక తెలుగు వాయిస్ గుర్తించబడలేదు—సిస్టమ్ వాయిస్‌తో పాటు క్రింద పూర్తి తెలుగు పాఠ్యం చూపబడుతోంది.",
    audioReadyTe: "తెలుగు వాయిస్ సిద్ధంగా ఉంది: {name}. వినడానికి ప్రారంభించండి నొక్కండి.",
    audioReadyEn: "ఇంగ్లీష్ వాయిస్ సిద్ధంగా ఉంది: {name}. వినడానికి ప్రారంభించండి నొక్కండి.",
    audioReadyFallback: "బ్రౌజర్ వాయిస్ సిద్ధంగా ఉంది ({lang}). వినడానికి ప్రారంభించండి నొక్కండి.",
    exOverFb1: "నా నియంత్రణలో ఉంది ✓ — మంచి ఎంపిక! 10 నిమిషాల ప్రణాళిక అస్పష్టమైన ఆందోళనను స్పష్టమైన చర్యగా మారుస్తుంది.",
    exOverFb2: "నా నియంత్రణలో లేదు ↻ — ఇతరుల మనస్సును ఊహించడం వల్ల అదే ఆలోచనలు తిరుగుతుంటాయి; స్పష్టంగా అడగడం మంచిది.",
    exOverFb3: "నా నియంత్రణలో ఉంది ✓ — చిన్న ఆచరణాత్మక అడుగు అతిగా ఆలోచించడాన్ని వెంటనే ఆపుతుంది.",
    exOverFb4: "నా నియంత్రణలో లేదు ↻ — గతాన్ని మార్చలేము; దాని నుండి ఒక పాఠం నేర్చుకుని ముందుకు సాగండి.",
    exFearPrefix: "భయం మెట్ల ప్రణాళిక:",
    exFearBody: "సవాలు: {challenge}\nఈ రోజు సురక్షిత 5-నిమిషాల మొదటి అడుగు: {step}",
    exNegPerspective: "వాస్తవ ఆధారిత దృక్కోణం",
    exNegReframe1: "సమతుల్య ఆలోచన: ఒక తప్పు చేయడం వల్ల నేను ఏ విషయం సాధన చేయాలో తెలుస్తుంది—అది నా మొత్తం సామర్థ్యాన్ని తగ్గించదు.",
    exNegReframe2: "సమతుల్య ఆలోచన: ప్రతి ఒక్కరి ప్రయాణం వేరుగా ఉంటుంది. నిన్నటి కంటే ఈ రోజు చిన్న మెరుగుదల చాలు.",
    exNegReframe3: "సమతుల్య ఆలోచన: ప్రయత్నించడం వల్ల నిజమైన నైపుణ్యాలు అలవడతాయి—సులభంగా వచ్చినా, మరోసారి ప్రయత్నించాల్సి వచ్చినా.",
    exStressDoneAll: "చాలా బాగుంది! మీ శరీరానికి ఇప్పుడే ప్రశాంత సంకేతం అందింది.",
    exStressProgress: "{total}లో {done} విశ్రాంతి దశలు పూర్తయ్యాయి.",
    exConfWinTitle: "రోజువారీ ఆత్మవిశ్వాస విజయం",
    exEqFix: "సహానుభూతి తక్కువ — పనిని 'సులభం' అని తేలికచేయడం వల్ల ఎదుటివారికి తమ మాట వినలేదనిపిస్తుంది.",
    exEqEmpathy: "సహానుభూతి స్పందన ✓ — మీరు ముందుగా వారి భావాన్ని అర్థం చేసుకుని గౌరవంగా సహాయం అందించారు!",
    exEqCompare: "సహానుభూతి తక్కువ — దృష్టిని మనపైకి తిప్పడం వల్ల నిజమైన అనుబంధం తగ్గుతుంది.",
    exDiscActive: "ఏకాగ్రత సమయం కొనసాగుతోంది—ఒకే పనిపై దృష్టి పెట్టండి",
    exDiscDone: "ఏకాగ్రత సమయం పూర్తయింది! ఇప్పుడు 5 నిమిషాలు విశ్రాంతి తీసుకోండి.",
    exDiscToastDone: "ఏకాగ్రత సమయం పూర్తయింది!",
    exSocialShare: "అసురక్షిత ఎంపిక — బహిరంగ ప్రదేశాల్లో పరిచయం లేనివారికి ఇంటి చిరునామా లేదా పాస్‌వర్డ్ ఎప్పుడూ చెప్పకూడదు.",
    exSocialBoundary: "గౌరవప్రదమైన & సురక్షిత ఎంపిక ✓ — మర్యాదగా, ప్రశాంతంగా ఉంటూనే మీ గోప్యతను కాపాడుకున్నారు!",
    exSocialRude: "కఠినమైన స్పందన — తక్షణ ప్రమాదం లేకపోతే అరవకుండానే ప్రశాంతంగా, దృఢంగా హద్దు చెప్పవచ్చు.",
    exListenInt: "స్పష్టత ప్రశ్న ✓: 2 సెకన్లు ఆగి, 'నాకు సరిగ్గా అర్థమైందో లేదో చూడండి, ఆ తర్వాత ఏమైంది?' అని అడగండి.",
    exListenDis: "స్పష్టత ప్రశ్న ✓: 'నేను దీన్ని కాస్త భిన్నంగా చూస్తున్నాను—మీ అభిప్రాయానికి కారణం చెబుతారా?'",
    exListenUnc: "స్పష్టత ప్రశ్న ✓: 'వివరించినందుకు ధన్యవాదాలు! సమయ గడువును ఒక్కసారి మళ్ళీ చెబుతారా?'",
    exBodyDoneAll: "సిద్ధం! ప్రశాంత భంగిమ, ఆత్మీయ హావభావం మరియు నిలకడైన శ్వాస.",
    exBodyProgress: "{total} శరీర భాష అంశాలలో {done} పూర్తయ్యాయి.",
    exLeadTitlePrefix: "నాయకత్వ ప్రణాళిక:",
    exLeadBody: "నిర్ణయం / పని: {decision}\nతదుపరి బాధ్యతాయుత అడుగు: {step}",
    chFavAddedTitle: "\"{title}\" ఇష్టమైన పాఠాలలో సేవ్ చేయబడింది!",
    chFavRemovedTitle: "\"{title}\" ఇష్టమైన వాటి నుండి తొలగించబడింది.",
    chDoneBadgeTitle: "\"{title}\" పూర్తయింది + కొత్త పురస్కారం అన్‌లాక్ అయింది!",
    chDoneTitle: "\"{title}\" పూర్తయినట్లు గుర్తించబడింది!",
    chUndoneTitle: "\"{title}\" ఇంకా పూర్తికానట్లు మార్చబడింది.",
    chReflectPrefill: "అధ్యాయం: {title}\n\nఆత్మపరిశీలన ప్రశ్నలు:\n- {prompts}\n\nనా ఆలోచనలు:\n",
    subReflectPrefill: "{title}\n\nఆత్మపరిశీలన:\n- {prompts}\n\nనా గమనికలు:\n",
    spPracticeHeading: "బిగ్గరగా సాధన చేయండి (నిదానంగా & స్పష్టంగా):",
    spIntroScriptTitle: "నా స్వీయ పరిచయ వాక్యం",
    spIntroTpl: "అందరికీ నమస్కారం, నా పేరు {name}. నేను ప్రస్తుతం {role} లో ఉన్నాను మరియు నాకు {interest} అంటే చాలా ఆసక్తి.",
    sp5MinDoneMsg: "5 నిమిషాలు పూర్తయ్యాయి! ఈ రోజు సాధనను నమోదు చేయడానికి 'పూర్తయినట్లు గుర్తించండి' నొక్కండి.",
    sp5MinStoppedMsg: "టైమర్ ఆపబడింది. 5 ప్రశాంత నిమిషాల కోసం ఎప్పుడైనా మళ్ళీ ప్రారంభించండి.",
    cmInterviewSavedTitle: "ఇంటర్వ్యూ సాధన: {question}",
    brPaused: "సెషన్ ఆపబడింది. మీ శరీరం ఎలా అనిపిస్తుందో గమనించండి.",
    brInhale: "లోపలికి",
    brInhaleInstr: "ముక్కు ద్వారా మృదువుగా శ్వాస లోపలికి తీసుకోండి...",
    brExhale: "బయటకు",
    brExhaleInstr: "నెమ్మదిగా శ్వాస వదులుతూ భుజాలను సడలించండి...",
    grDoneAll: "అద్భుతం—మీరు ఇప్పుడు పూర్తిగా ప్రస్తుత క్షణంలో ఉన్నారు.",
    grProgress: "5 ఇంద్రియాలలో {done} గుర్తించబడ్డాయి. నిదానంగా కొనసాగించండి.",
    angActive: "శ్వాస తీసుకుని ఆగండి...",
    angDone: "విరామం పూర్తయింది",
    angDoneToast: "విరామం పూర్తయింది. ఇప్పుడు మీరు ప్రశాంతంగా స్పందించగలరు.",
    angStoppedToast: "విరామ టైమర్ ఆపబడింది.",
    jDeleteTitle: "డైరీ నమోదును తొలగించాలా?",
    jDeleteMsg: "మీరు నిజంగా ఈ డైరీ నమోదును తొలగించాలనుకుంటున్నారా? దీనిని వెనక్కి తీసుకురాలేరు.",
    jPromptPrefix: "సూచన:",
    toastBadgeUnlocked: "కొత్త వికాస పురస్కారం అన్‌లాక్ అయింది!",
    auSpeedToast: "వేగం {rate}x కు మార్చబడింది. కొనసాగించడానికి 'ప్రారంభించండి' నొక్కండి.",
    auNoCompatVoice: "ఎంచుకున్న భాషకు సరిపోయే వాయిస్ ఈ బ్రౌజర్‌లో అందుబాటులో లేదు.",
    auPausedShort: "తాత్కాలికంగా ఆగింది",
    auResumedShort: "మళ్ళీ ప్రారంభమైంది",
    auRecordedErr: "రికార్డు చేసిన ఆడియో ఫైల్ లోడ్ కాలేదు.",
    auBlockedErr: "బ్రౌజర్ ద్వారా ఆడియో నిరోధించబడింది.",
    auPlayingRec: "రికార్డు చేసిన పాఠం వినిపిస్తోంది...",
    auTeUnavailableShort: "తెలుగు వాయిస్ అందుబాటులో లేదు",
    auTeUnavailableNotice: "ఈ బ్రౌజర్ లేదా పరికరంలో తెలుగు వాయిస్ అందుబాటులో లేదు. పైన ఇంగ్లీష్ ఆడియోను ఎంచుకోండి లేదా పరికర సెట్టింగులలో తెలుగు TTS వాయిస్‌ను చేర్చండి.",
    auNoVoicesNotice: "ఈ బ్రౌజర్‌లో ఇంకా స్పీచ్ వాయిస్‌లు కనిపించలేదు. కొద్దిసేపట్లో వాయిస్‌లు లోడ్ అవుతాయి, లేదా క్రింద పాఠాన్ని చదువుకోండి.",
    auFailedStatus: "ఆడియో ప్లేబ్యాక్ విఫలమైంది",
    auPracticeNoTeVoice: "ఈ బ్రౌజర్‌లో తెలుగు వాయిస్ అందుబాటులో లేదు. వివరాల కోసం తెలుగు ఆడియో పాఠాలు తెరవండి.",
    auPracticeNoEnVoice: "ఈ బ్రౌజర్‌లో ఇంగ్లీష్ వాయిస్ అందుబాటులో లేదు.",
    navRoadmap: "అభ్యాస ప్రణాళిక",
    navSmartSearch: "స్మార్ట్ శోధన",
    navGoals: "లక్ష్యాల నిర్వహణ",
    navWeeklyReview: "వారపు సమీక్ష",
    navRevisionCenter: "సాధన & పునశ్చరణ",
    navRelaxationCenter: "విశ్రాంతి & ప్రశాంతత",
    breatheBtn: "విశ్రాంతి & శ్వాస",
    certPrintBtn: "ప్రింట్ / PDF సేవ్",
    searchPlaceholder: "పాఠాలు వెతకండి...",
    searchInputAria: "పాఠాలు, సూక్తులు మరియు నోట్స్‌లో వెతకండి",
    readingToggleAria: "సౌకర్యవంతమైన పఠన మోడ్‌ను మార్చండి",
    rmTitle: "వ్యక్తిగత అభ్యాస ప్రణాళిక (రోడ్‌మ్యాప్)",
    rmSub: "ప్రారంభ మానసిక స్పష్టత నుండి ఆత్మవిశ్వాస సంభాషణ మరియు నాయకత్వం వరకు క్రమబద్ధమైన మార్గం",
    rmNextTitle: "తదుపరి సిఫార్సు చేయబడిన పాఠం",
    rmNextDoneAll: "అద్భుతం! మీరు మీ అభ్యాస మార్గంలోని మొత్తం 16 అధ్యాయాలను పూర్తి చేశారు.",
    rmNextBtn: "నేర్చుకోవడం కొనసాగించండి →",
    rmReviewBtn: "పునశ్చరణ కేంద్రం తెరవండి →",
    rmStage1Title: "దశ 1: ప్రాథమిక స్థాయి — మనసు స్పష్టత & భావోద్వేగ సమతుల్యత",
    rmStage1Sub: "అధ్యాయాలు 1–5 • అతి ఆలోచన, ప్రతికూల ఆలోచనలు, భయం, ఒత్తిడి మరియు కోపం నిర్వహణ",
    rmStage2Title: "దశ 2: మధ్యస్థ స్థాయి — అంతర్గత బలం & రోజువారీ అలవాట్లు",
    rmStage2Sub: "అధ్యాయాలు 6–10 • ఆత్మవిశ్వాసం, భావోద్వేగ మేధస్సు, ఎరుక, ఏకాగ్రత మరియు దినచర్య",
    rmStage3Title: "దశ 3: ఉన్నత స్థాయి — భావ వ్యక్తీకరణ, సంబంధాలు & నాయకత్వం",
    rmStage3Sub: "అధ్యాయాలు 11–16 • మాట్లాడే కళ, సంభాషణ, సామాజిక నైపుణ్యం, శ్రద్ధగా వినడం, శరీర భాష మరియు నిర్ణయాలు",
    rmStageProg: "{total}లో {done} పూర్తయ్యాయి",
    rmCertBtn: "దశ ధృవీకరణ పత్రం చూడండి",
    rmStatusDone: "✓ పూర్తయింది",
    rmStatusNext: "తదుపరి పాఠం",
    rmStatusReady: "అందుబాటులో ఉంది",
    dashRecommendedBadge: "తదుపరి సిఫార్సు పాఠం",
    dashRoadmapLink: "పూర్తి ప్రణాళిక →",
    dashGoalsCenterBtn: "అన్ని లక్ష్యాలు చూడండి →",
    goTitle: "వ్యక్తిగత లక్ష్యాల నిర్దేశం",
    goSub: "రోజువారీ, వారపు మరియు నెలవారీ లక్ష్యాలను ఏర్పరచుకుని, ప్రగతిని ట్రాక్ చేయండి",
    goAddTitle: "కొత్త లక్ష్యాన్ని జోడించండి",
    goTextLabel: "లక్ష్య వివరణ",
    goTextPh: "ఉదా: ప్రతి రోజు ఉదయం 10 నిమిషాలు ప్రశాంతమైన శ్వాస సాధన చేయడం",
    goTimeframeLabel: "కాలపరిమితి",
    goTfDaily: "రోజువారీ లక్ష్యం",
    goTfWeekly: "వారపు లక్ష్యం",
    goTfMonthly: "నెలవారీ లక్ష్యం",
    goAddBtn: "లక్ష్యం జోడించు",
    goFilterAll: "అన్నీ (ప్రస్తుతం)",
    goActiveListTitle: "ప్రస్తుత లక్ష్యాలు ({count})",
    goProgressLabel: "పురోగతి: {pct}%",
    goEditBtn: "సవరించండి",
    goSaveBtn: "సేవ్ చేయండి",
    goDoneBtn: "✓ పూర్తయింది",
    goReopenBtn: "తిరిగి తెరవండి",
    goHistoryTitle: "పూర్తయిన లక్ష్యాల చరిత్ర ({count})",
    goHistorySub: "మీరు పూర్తి చేసిన ప్రతి లక్ష్యం ఇక్కడ భద్రపరచబడుతుంది",
    goHistoryEmpty: "ఇంకా పూర్తయిన లక్ష్యాలు లేవు. ఏదైనా లక్ష్యాన్ని పూర్తి చేసినప్పుడు '✓ పూర్తయింది' నొక్కండి.",
    goEmptyFiltered: "ఈ కాలపరిమితిలో ప్రస్తుతం లక్ష్యాలు లేవు.",
    goCompletedOn: "పూర్తయిన తేదీ:",
    goCreatedOn: "ప్రారంభించిన తేదీ:",
    toastGoalUpdatedItem: "లక్ష్యం నవీకరించబడింది!",
    toastGoalCompleted: "లక్ష్యం పూర్తయింది! లక్ష్యాల చరిత్రలో సేవ్ చేయబడింది.",
    toastGoalReopened: "లక్ష్యం తిరిగి ప్రస్తుత జాబితాలోకి మార్చబడింది.",
    toastGoalDeleted: "లక్ష్యం తొలగించబడింది.",
    wrTitle: "వారపు అభ్యాస & ఆత్మపరిశీలన సమీక్ష",
    wrSub: "గత 7 రోజుల పాఠాలు, అలవాట్లు మరియు ఆలోచనలను సమీక్షించి వచ్చే వారం లక్ష్యాన్ని ఎంచుకోండి",
    wrChartTitle: "7-రోజుల అభ్యాస దృశ్య పట్టిక",
    wrChartSub: "గత ఏడు రోజుల్లో నమోదైన రోజువారీ వికాస కార్యకలాపాలు",
    wrCompletedChTitle: "పూర్తి చేసిన అధ్యాయాలు",
    wrCompletedChSub: "ఈ వారం {recent} పూర్తయ్యాయి • మొత్తం {total} పూర్తయ్యాయి",
    wrCompletedChEmpty: "ఇంకా అధ్యాయాలు పూర్తికాలేదు. అభ్యాస ప్రణాళిక నుండి దశ 1 ప్రారంభించండి!",
    wrStatsCh: "అధ్యాయాలు (7 రోజులు)",
    wrStatsSub: "మొత్తం ఉప-పాఠాలు",
    wrStatsChl: "సవాళ్లు (7 రోజులు)",
    wrStatsJr: "డైరీ (7 రోజులు)",
    wrStatsMd: "మనోస్థితి (7 రోజులు)",
    wrStatsHabits: "అలవాట్ల గుర్తులు",
    wrSnapFormTitle: "వారపు ఆత్మపరిశీలన & వచ్చే వారం లక్ష్యాలు",
    wrSnapFormSub: "మనస్సు పరివర్తన ప్రణాళికతో అనుసంధానమై ఉంటుంది",
    wrArchiveSnapBtn: "వారపు సమీక్షను సేవ్ & భద్రపరచండి",
    wrArchiveTitle: "గత వారపు సమీక్షలు ({count})",
    wrArchiveSub: "స్థానికంగా భద్రపరిచిన గత వారపు సారాంశాలు",
    wrArchiveEmpty: "ఇంకా వారపు సమీక్షలు భద్రపరచబడలేదు. ఎడమవైపు ఫారమ్ ద్వారా సేవ్ చేయండి!",
    toastWeeklySnapshotSaved: "వారపు సమీక్ష సేవ్ చేయబడింది!",
    rcTitle: "సాధన & పునశ్చరణ కేంద్రం",
    rcSub: "పూర్తి చేసిన పాఠాలను పునశ్చరణ చేసుకోండి, సంభాషణలు సాధన చేయండి మరియు ముఖ్య నోట్స్ రాయండి",
    rcCompletedTitle: "పూర్తయిన అధ్యాయాల పునశ్చరణ ({count})",
    rcCompletedSub: "ముఖ్య సందేశాన్ని మళ్ళీ చూడటానికి లేదా ఆడియో వినడానికి ఏదైనా అధ్యాయంపై క్లిక్ చేయండి",
    rcCompletedEmpty: "ఇక్కడ పునశ్చరణ కార్డులు చూడటానికి కనీసం ఒక అధ్యాయాన్ని పూర్తి చేయండి.",
    rcFavoritesTitle: "సేవ్ చేసిన ఇష్టమైన పాఠాలు ({count})",
    rcFavoritesEmpty: "ముఖ్యమైన పాఠాలను ఇక్కడ పిన్ చేయడానికి అధ్యాయంలో '♡ పాఠాన్ని సేవ్ చేయండి' నొక్కండి.",
    rcQuizTitle: "జ్ఞాపకశక్తి పునశ్చరణ అభ్యాసం",
    rcQuizSub: "మీరు నేర్చుకున్న పాఠాల నుండి ఒక చిన్న ప్రశ్న ద్వారా అవగాహనను పరీక్షించుకోండి",
    rcQuizRevealBtn: "సరైన సారాంశం చూడండి",
    rcQuizNextBtn: "తదుపరి ప్రశ్న →",
    rcConvTitle: "సంభాషణ అభ్యాస పునశ్చరణ",
    rcConvSub: "ఒక నిజజీవిత సందర్భాన్ని ఎంచుకుని బిగ్గరగా సాధన చేయండి",
    rcNotesTitle: "ముఖ్యమైన పునశ్చరణ గమనికలు ({count})",
    rcNotesSub: "ఏదైనా అధ్యాయం నుండి మీకు నచ్చిన సూత్రాలు లేదా గుర్తుంచుకోవాల్సిన విషయాలు సేవ్ చేయండి",
    rcNoteTagLabel: "సంబంధిత అధ్యాయం",
    rcNotePh: "గుర్తుంచుకోవాల్సిన ఒక ముఖ్య అంశం లేదా సూత్రం రాయండి...",
    rcAddNoteBtn: "నోట్ సేవ్ చేయండి",
    rcNotesEmpty: "ఇంకా ముఖ్య గమనికలు లేవు. పైన ఒక ఉపయోగకరమైన నోట్ జోడించండి!",
    rcListenAudioBtn: "🎧 వినండి",
    toastRevisionNoteSaved: "ముఖ్య గమనిక సేవ్ చేయబడింది!",
    toastRevisionNoteDeleted: "గమనిక తొలగించబడింది.",
    ssTitle: "స్మార్ట్ శోధన",
    ssSub: "16 అధ్యాయాలు, 18 ఉప-పాఠాలు, అభ్యాసాలు, సంభాషణలు, సూక్తులు మరియు నోట్స్‌లో తక్షణమే వెతకండి",
    ssInputPh: "వెతకడానికి పదాన్ని టైప్ చేయండి (ఉదా: అతి ఆలోచన, శ్వాస, ఆత్మవిశ్వాసం, కోపం, సంభాషణ)...",
    ssBtn: "వెతకండి",
    ssAllFilter: "అన్నీ",
    ssChFilter: "అధ్యాయాలు",
    ssSubFilter: "ఉప-పాఠాలు",
    ssConvExFilter: "సంభాషణలు & సవాళ్లు",
    ssQuotesFilter: "సూక్తులు & వాక్యాలు",
    ssNotesFilter: "డైరీ, లక్ష్యాలు & నోట్స్",
    ssPromptEmpty: "మైండ్ మాస్టరీలో దేనినైనా వెతకడానికి పైన టైప్ చేయండి (లేదా '/' నొక్కండి).",
    ssNoResults: "\"{query}\" కు సరిపోయే ఫలితాలు కనిపించలేదు. వేరే పదంతో ప్రయత్నించండి.",
    ssResultCount: "\"{query}\" కోసం {count} ఫలితాలు లభించాయి",
    ssOpenBtn: "తెరవండి →",
    ssTypeChapter: "అధ్యాయం",
    ssTypeSubLesson: "ఉప-పాఠం",
    ssTypeDialogue: "సంభాషణ సందర్భం",
    ssTypeQuote: "సూక్తి",
    ssTypeAffirmation: "సానుకూల వాక్యం",
    ssTypeChallenge: "రోజువారీ సవాలు",
    ssTypeJournal: "డైరీ నమోదు",
    ssTypeGoal: "లక్ష్యం",
    ssTypeNote: "పునశ్చరణ నోట్",
    rxTitle: "విశ్రాంతి & ప్రశాంతత కేంద్రం",
    rxSub: "మృదువైన శ్వాస, 5-4-3-2-1 గ్రౌండింగ్, ప్రశాంత శబ్దాలు మరియు మైండ్‌ఫుల్‌నెస్ సాధన",
    rxNotice: "విద్యా సూచన: ఇవన్నీ రోజువారీ ప్రశాంతత మరియు ఏకాగ్రత కోసం సహాయపడే విద్యా అభ్యాసాలు మాత్రమే; వైద్య చికిత్స కాదు.",
    rxSoundTitle: "ఐచ్ఛిక ప్రశాంత శబ్దాలు",
    rxSoundSub: "మీ బ్రౌజర్‌లోనే ఆఫ్‌లైన్‌లో మృదువుగా వినిపిస్తాయి—అదనపు డౌన్‌లోడ్ అవసరం లేదు",
    rxSoundRain: "మెల్లని వర్షం",
    rxSoundRainSub: "ప్రశాంతమైన వర్షపు జల్లుల శబ్దం",
    rxSoundOcean: "సముద్రపు అలలు",
    rxSoundOceanSub: "నెమ్మదిగా వచ్చి వెళ్లే అలల ప్రశాంతత",
    rxSoundBowl: "ధ్యాన గంట నాదం",
    rxSoundBowlSub: "మృదువైన, స్థిరమైన ప్రశాంత స్వరం",
    rxSoundVolLabel: "శబ్ద స్థాయి",
    rxSoundStopBtn: "శబ్దం ఆపండి",
    rxSoundUnsupported: "ఈ పరికరంలో వెబ్ ఆడియో అందుబాటులో లేదు.",
    rxSoundPlaying: "వినిపిస్తోంది: {name}",
    rxActTitle: "చిన్న విశ్రాంతి & రీసెట్ అభ్యాసాలు",
    rxActSub: "తొందరపాటు పనుల మధ్య 1–2 నిమిషాల ప్రశాంత విరామం తీసుకోండి",
    rxEyeTitle: "20-20-20 కళ్ళ విశ్రాంతి",
    rxEyeDesc: "స్క్రీన్ నుండి చూపు తిప్పి 20 అడుగుల దూరంలో ఉన్న వస్తువును 20 సెకన్లు ప్రశాంతంగా చూడండి.",
    rxEyeStartBtn: "20 సెకన్ల విరామం ప్రారంభించండి",
    rxEyeReady: "20 సెకన్ల కళ్ళ విశ్రాంతికి సిద్ధం",
    rxEyeActive: "దూరంగా ప్రశాంతంగా చూడండి... ఇంకా {sec} సెకన్లు",
    rxEyeDone: "✓ కళ్ళకు విశ్రాంతి లభించింది! మెల్లగా రెండుసార్లు కళ్ళు మూసి తెరవండి.",
    rxStretchTitle: "60-సెకన్ల మెడ & భుజాల విశ్రాంతి",
    rxStretch1: "రెండు భుజాలను వెనుకకు 3 సార్లు నెమ్మదిగా గుండ్రంగా తిప్పండి.",
    rxStretch2: "తలను కుడివైపుకు మెల్లగా వంచి 2 శ్వాసలు తీసుకోండి, ఆ తర్వాత ఎడమవైపుకు.",
    rxStretch3: "చేతి వేళ్ళను సడలించి అరచేతులను ప్రశాంతంగా ఒడిలో ఉంచండి.",
    rxGuidedTitle: "మృదువైన మైండ్‌ఫుల్‌నెస్ మార్గదర్శకం",
    rxGuidedSub: "క్రింది దశలను నెమ్మదిగా చదవండి లేదా ఆడియో ద్వారా వినండి",
    rxGuidedPlayBtn: "🔊 మార్గదర్శకం వినండి",
    gjCertsTitle: "ప్రింట్ చేయదగిన పూర్తి ధృవీకరణ పత్రాలు",
    gjCertsSub: "మీరు సాధించిన అభ్యాస మైలురాళ్ళకు గుర్తుగా ధృవీకరణ పత్రాన్ని పొందండి",
    gjCertFullTitle: "మైండ్ మాస్టరీ సంపూర్ణ వికాస ధృవీకరణ పత్రం",
    gjCertFullDesc: "మొత్తం 16 అధ్యాయాలు పూర్తి చేయండి (ప్రస్తుతం 16లో {done} పూర్తయ్యాయి)",
    gjCertStage1: "దశ 1: మనసు స్పష్టత & భావోద్వేగ సమతుల్యత",
    gjCertStage2: "దశ 2: అంతర్గత బలం & రోజువారీ అలవాట్లు",
    gjCertStage3: "దశ 3: సంభాషణ & నాయకత్వం",
    gjCertPracticePreview: "పురోగతి ధృవీకరణ పత్రం చూడండి",
    gjOpenCertBtn: "ధృవీకరణ పత్రం తెరవండి",
    gjBadgeDatePrefix: "సాధించిన తేదీ:",
    certEyebrow: "మైండ్ మాస్టరీ • విద్యా వికాస ధృవీకరణ పత్రం",
    certTitle: "వ్యక్తిగత వికాస & అభ్యాస ధృవీకరణ పత్రం",
    certPresentedTo: "గౌరవపూర్వకంగా ప్రదానం చేయబడుతోంది",
    certDescFull: "మైండ్ మాస్టరీ వ్యక్తిగత వికాసం & సంభాషణ నైపుణ్యాల మొత్తం 16 అధ్యాయాలను శ్రద్ధతో పూర్తి చేసినందుకు అభినందనలు.",
    certDescStage: "{stageTitle} విభాగాన్ని పూర్తి చేసినందుకు ({total} అధ్యాయాలలో {done} పూర్తయ్యాయి).",
    certDescProgress: "మైండ్ మాస్టరీలోని {total} అధ్యాయాలలో ఇప్పటివరకు {done} అధ్యాయాలను నిబద్ధతతో అభ్యసించినందుకు గుర్తింపు.",
    certDateLabel: "జారీ తేదీ",
    certProgressLabel: "పూర్తయిన మైలురాళ్ళు",
    certDisclaimer: "విద్యాపరమైన స్వీయ-అభివృద్ధి మైలురాయి ధృవీకరణ పత్రం మాత్రమే",
    setBrowserNotifyLabel: "ఐచ్ఛిక బ్రౌజర్ గుర్తు నోటిఫికేషన్ (ట్యాబ్ తెరిచి ఉన్నప్పుడు)",
    setBrowserNotifyBtn: "బ్రౌజర్ నోటిఫికేషన్లకు అనుమతి ఇవ్వండి",
    setBrowserTestBtn: "పరీక్ష నోటిఫికేషన్ పంపండి",
    setNotifUnsupported: "ఈ బ్రౌజర్‌లో నోటిఫికేషన్ సౌకర్యం అందుబాటులో లేదు.",
    setNotifGranted: "నోటిఫికేషన్ అనుమతి: మంజూరు చేయబడింది (మీరు ఎంచుకున్న సమయానికి గుర్తు చేస్తుంది).",
    setNotifDenied: "నోటిఫికేషన్ అనుమతి: బ్రౌజర్ సెట్టింగులలో నిరోధించబడింది. డాష్‌బోర్డ్ గుర్తు బ్యానర్ పనిచేస్తుంది.",
    setNotifDefault: "నోటిఫికేషన్ అనుమతి: ఐచ్ఛికం — ఇంకా అనుమతి అడగలేదు.",
    toastNotifGranted: "బ్రౌజర్ నోటిఫికేషన్లు ఆన్ చేయబడ్డాయి! ఎంచుకున్న సమయానికి గుర్తు చేయబడుతుంది.",
    toastNotifDenied: "నోటిఫికేషన్ అనుమతి ఇవ్వబడలేదు—ఎటువంటి పాప్-అప్ పంపబడదు.",
    notifTitle: "మైండ్ మాస్టరీ • రోజువారీ అభ్యాస గుర్తు",
    notifBody: "ఈ రోజు ఒక పాఠం, రోజువారీ సవాలు లేదా ప్రశాంత శ్వాస కోసం 5 నిమిషాలు కేటాయించండి.",
    setA11yTitle: "సౌలభ్యం (Accessibility) & పఠన మోడ్",
    setA11ySub: "అక్షరాల పరిమాణం, పఠన మోడ్ రంగు, స్పష్టత మరియు చలన వేగాన్ని మార్చుకోండి",
    setFontSizeLabel: "అక్షరాల పరిమాణం",
    setFontNormal: "సాధారణం (100%)",
    setFontLarge: "పెద్దది (110%)",
    setFontXLarge: "అతి పెద్దది (122%)",
    setReadingModeLabel: "సౌకర్యవంతమైన పఠన మోడ్ (కళ్ళకు హాయినిచ్చే రంగు & వెడల్పు)",
    setReducedMotionLabel: "యానిమేషన్లు & కదలికలను తగ్గించండి",
    setHighContrastLabel: "అధిక స్పష్టత సరిహద్దులు & అక్షరాలు",
    setShortcutsNote: "కీబోర్డ్ సూచన: తక్షణ శోధన కోసం '/' నొక్కండి, మోడల్స్ మూసివేయడానికి 'Esc' నొక్కండి.",
    toastReadingOn: "సౌకర్యవంతమైన పఠన మోడ్ ఆన్ చేయబడింది.",
    toastReadingOff: "సౌకర్యవంతమైన పఠన మోడ్ ఆఫ్ చేయబడింది.",
    setExportJournalBtn: "డైరీ మాత్రమే ఎగుమతి (JSON)",
    setExportProgressBtn: "అభ్యాస పురోగతి & ధృవీకరణలు ఎగుమతి (JSON)",
    setExportGoalsBtn: "లక్ష్యాలు & నోట్స్ ఎగుమతి (JSON)",
    setRestoreChooseLabel: "JSON బ్యాకప్ ఫైల్ నుండి పునరుద్ధరించండి",
    toastExportSpecific: "ఎంచుకున్న డేటా విజయవంతంగా డౌన్‌లోడ్ చేయబడింది!",
    toastRestoreTitle: "బ్యాకప్ డేటాను పునరుద్ధరించాలా?",
    toastRestoreMsg: "అప్‌లోడ్ చేసిన బ్యాకప్ ఫైల్‌తో ప్రస్తుత డేటాను భర్తీ చేయాలా? మీ సమాచారం సురక్షితంగా లోడ్ అవుతుంది.",
    toastRestoreSuccess: "బ్యాకప్ డేటా విజయవంతంగా పునరుద్ధరించబడింది!",
    toastRestoreInvalid: "చెల్లని బ్యాకప్ ఫైల్. దయచేసి సరైన మైండ్ మాస్టరీ JSON బ్యాకప్ ఫైల్‌ను ఎంచుకోండి.",
    toastRestoreTooLarge: "బ్యాకప్ ఫైల్ పరిమాణం ఎక్కువగా ఉంది (గరిష్టంగా 2 MB).",
    toastStorageError: "బ్రౌజర్ స్టోరేజీ నిండినందున లేదా పరిమితం చేయబడినందున డేటా సేవ్ కాలేదు.",
    edit: "సవరించు",
    jEditTitle: "డైరీ రాసినదాన్ని సవరించండి",
    jEditingBanner: "సేవ్ చేసిన డైరీ రాసినదాన్ని సవరిస్తున్నారు — మార్పులను సేవ్ చేయండి లేదా రద్దు చేయండి.",
    jUpdateBtn: "మార్పులను సేవ్ చేయండి",
    jCancelEditBtn: "సవరణ రద్దు చేయండి",
    jEditedLabel: "సవరించబడింది",
    toastJournalUpdated: "డైరీ నమోదు నవీకరించబడింది!",
    rcQuizCheckHint: "క్రింద అత్యంత సహాయకరమైన సమాధానాన్ని ఎంచుకోండి లేదా వివరణ చూడండి:",
    rcQuizCorrectMsg: "చాలా మంచి ఎంపిక! ఇది ఎందుకు సహాయపడుతుందో చూడండి:",
    rcQuizSupportMsg: "మంచి ఆలోచన — అత్యంత ఉపయోగకరమైన దృక్కోణాన్ని చూద్దాం:",
    rcQuizReviewed: "{total} అధ్యాయాలలో {count} పునశ్చరణ పూర్తయింది",
    rcQuizRevisitBtn: "అధ్యాయాన్ని మళ్ళీ చూడండి →",
    confirmDelGoalTitle: "లక్ష్యాన్ని తొలగించాలా?",
    confirmDelGoalMsg: "మీరు ఈ అభ్యాస లక్ష్యాన్ని తొలగించాలని ఖచ్చితంగా అనుకుంటున్నారా?",
    confirmDelTaskTitle: "రోజువారీ పనిని తొలగించాలా?",
    confirmDelTaskMsg: "మీరు ఈ రోజువారీ పనిని జాబితా నుండి తొలగించాలనుకుంటున్నారా?",
    confirmDelHabitTitle: "అలవాటును తొలగించాలా?",
    confirmDelHabitMsg: "ఈ అలవాటును మరియు దాని వారపు రికార్డును తొలగించాలనుకుంటున్నారా?",
    confirmDelMoodTitle: "మనోస్థితి నమోదును తొలగించాలా?",
    confirmDelMoodMsg: "మీరు ఈ మనోస్థితి నమోదును తొలగించాలనుకుంటున్నారా?",
    confirmDelSnapTitle: "వారపు సమీక్షను తొలగించాలా?",
    confirmDelSnapMsg: "ఈ సేవ్ చేసిన వారపు సమీక్షను తొలగించాలనుకుంటున్నారా?",
    confirmDelNoteTitle: "నోట్‌ను తొలగించాలా?",
    confirmDelNoteMsg: "మీరు ఈ వ్యక్తిగత నోట్‌ను తొలగించాలని ఖచ్చితంగా అనుకుంటున్నారా?",
    toastTaskDeleted: "రోజువారీ పని తొలగించబడింది.",
    toastHabitDeleted: "అలవాటు తొలగించబడింది.",
    toastSnapDeleted: "వారపు సమీక్ష తొలగించబడింది.",
    toastGrowthNoteDeleted: "వ్యక్తిగత నోట్ తొలగించబడింది.",
    techExpandAll: "అన్నీ విస్తరించండి",
    techCollapseAll: "అన్నీ మూసివేయండి",
    techPracticedCount: "{total}లో {done} సాధన పూర్తయింది",
    techMarkBtn: "ఈ పద్ధతిని సాధన చేశాను",
    techDoneBtn: "✓ సాధన పూర్తయింది",
    techDonePill: "✓ సాధన పూర్తయింది",
    toastTechDone: "ఆచరణాత్మక పద్ధతి సాధన పూర్తయినట్లు గుర్తించబడింది!",
    toastTechUnmark: "సాధన గుర్తు తొలగించబడింది.",
    techVisualLabel: "దృశ్య అభ్యాస కార్డు",
    techLblMeaning: "💡 దీని అర్థం ఏమిటి?",
    techLblWhy: "🎯 ఈ పద్ధతి ఎందుకు ఉపయోగపడుతుంది?",
    techLblHow: "⚙️ ఇది ఎలా పనిచేస్తుంది?",
    techLblSteps: "🪜 దశలవారీ సూచనలు",
    techLblExample: "🌿 సాధారణ నిజజీవిత ఉదాహరణ",
    techLblWhen: "⏰ దీనిని ఎప్పుడు ఉపయోగించాలి?",
    techLblMistakes: "⚠️ నివారించాల్సిన సాధారణ పొరపాట్లు",
    techLblPractice: "📝 రోజువారీ అభ్యాస కృత్యం",
    techLblTakeaway: "✨ ముఖ్య సందేశం"
  }
};

function t(key, vars) {
  const dict = isTe() ? I18N.te : I18N.en;
  let str = dict[key];
  if (str === undefined) {
    str = I18N.en[key] !== undefined ? I18N.en[key] : key;
  }
  if (vars && typeof str === "string") {
    Object.keys(vars).forEach((k) => {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(vars[k]));
    });
  }
  return str;
}

/* ---------- 2. Quotes, Affirmations, Media & Achievements ---------- */
const DASHBOARD_HERO_IMAGE = "https://images.unsplash.com/photo-1464823063530-08f10ed1a2dd?auto=format&fit=crop&w=1400&q=80";

/**
 * Generate a calm, bespoke SVG illustration data-URI fallback so images never break offline.
 */
function createIllustrationFallback(title, c1 = "#4338ca", c2 = "#0d9488") {
  const safeTitle = String(title).replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 480">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="480" fill="url(#g)"/>
    <circle cx="960" cy="120" r="140" fill="#ffffff" fill-opacity="0.14"/>
    <circle cx="960" cy="120" r="88" fill="#ffffff" fill-opacity="0.16"/>
    <path d="M0 360 Q280 260 560 340 T1200 310 L1200 480 L0 480 Z" fill="#ffffff" fill-opacity="0.14"/>
    <path d="M0 400 Q340 330 700 390 T1200 370 L1200 480 L0 480 Z" fill="#ffffff" fill-opacity="0.18"/>
    <text x="64" y="425" fill="#ffffff" fill-opacity="0.88" font-family="Segoe UI, sans-serif" font-size="30" font-weight="600">${safeTitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const CHAPTER_MEDIA = {
  overthinking: {
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    alt: "Open ocean horizon and gentle waves under a clear sky",
    teAlt: "నిర్మలమైన ఆకాశం కింద ప్రశాంతమైన సముద్ర తీరం మరియు చిన్న అలలు",
    caption: "Wide horizons help quiet repetitive thought loops",
    teCaption: "విశాలమైన ప్రకృతి దృశ్యం పునరావృత ఆలోచనలను ప్రశాంతపరుస్తుంది",
    colors: ["#3b82f6", "#0d9488"]
  },
  fear: {
    url: "https://images.unsplash.com/photo-1464823063530-08f10ed1a2dd?auto=format&fit=crop&w=1200&q=80",
    alt: "Mountain peaks bathed in morning sunrise light",
    teAlt: "ఉదయపు సూర్యకాంతిలో మెరిసే ప్రశాంత పర్వత శిఖరాలు",
    caption: "Courage grows one steady step at a time",
    teCaption: "ఒక్కొక్క స్థిరమైన అడుగుతో ధైర్యం పెరుగుతుంది",
    colors: ["#4f46e5", "#f59e0b"]
  },
  anger: {
    url: "https://images.unsplash.com/photo-1793174305066-394292e296e1?auto=format&fit=crop&w=1200&q=80",
    alt: "Still tranquil lake reflecting soft morning sky",
    teAlt: "ఉదయపు ఆకాశాన్ని ప్రతిబింబించే నిశ్చలమైన ప్రశాంత సరస్సు",
    caption: "Pause like still water before choosing your response",
    teCaption: "స్పందించే ముందు నిశ్చలమైన నీటిలా ఒక్క క్షణం ఆగండి",
    colors: ["#0f766e", "#38bdf8"]
  },
  "negative-thinking": {
    url: "https://images.unsplash.com/photo-1476817797039-ed108a457020?auto=format&fit=crop&w=1200&q=80",
    alt: "Peaceful sunrise glow representing balanced perspective",
    teAlt: "సమతుల్య దృక్కోణాన్ని సూచించే ప్రశాంతమైన సూర్యోదయ కాంతి",
    caption: "Shift from harsh assumptions to fair, balanced clarity",
    teCaption: "కఠినమైన ఊహల నుండి న్యాయమైన, స్పష్టమైన ఆలోచనకు మారండి",
    colors: ["#6366f1", "#ec4899"]
  },
  stress: {
    url: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    alt: "Sunlit evergreen forest sanctuary with soft light rays",
    teAlt: "మృదువైన సూర్యకిరణాలతో నిండిన పచ్చని ప్రశాంత అటవీ వాతావరణం",
    caption: "Breathe deeply and give your mind healthy recovery space",
    teCaption: "లోతుగా శ్వాస తీసుకుని మీ మనసుకు విశ్రాంతిని ఇవ్వండి",
    colors: ["#059669", "#0d9488"]
  },
  confidence: {
    url: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=1200&q=80",
    alt: "Balanced calm posture in soft natural light",
    teAlt: "సహజ వెలుగులో ప్రశాంతమైన, సమతుల్యమైన భంగిమ",
    caption: "Steady self-respect and willingness to learn",
    teCaption: "స్థిరమైన ఆత్మగౌరవం మరియు నేర్చుకోవాలనే తపన",
    colors: ["#4338ca", "#14b8a6"]
  },
  "emotional-intelligence": {
    url: "https://images.unsplash.com/photo-1555817132-949ba88c5d37?auto=format&fit=crop&w=1200&q=80",
    alt: "Warm human connection and supportive friendship",
    teAlt: "ఆప్యాయమైన మానవ సంబంధం మరియు పరస్పర సహకారం",
    caption: "Listening with empathy deepens every relationship",
    teCaption: "సహానుభూతితో వినడం ప్రతి బంధాన్ని బలపరుస్తుంది",
    colors: ["#e11d48", "#6366f1"]
  },
  mindfulness: {
    url: "https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?auto=format&fit=crop&w=1200&q=80",
    alt: "Quiet mindfulness meditation in peaceful surroundings",
    teAlt: "ప్రశాంతమైన పరిసరాలలో నిశ్శబ్ద ధ్యానం మరియు ఎరుక",
    caption: "Return gently to the present breath",
    teCaption: "ప్రస్తుత శ్వాసపైకి మృదువుగా దృష్టిని తీసుకురండి",
    colors: ["#0d9488", "#2563eb"]
  },
  discipline: {
    url: "https://images.unsplash.com/photo-1758708536060-3448db03035f?auto=format&fit=crop&w=1200&q=80",
    alt: "Calm sunlit desk with open notebooks for focused study",
    teAlt: "ఏకాగ్రతతో అధ్యయనం చేయడానికి తెరిచిన పుస్తకాలతో ప్రశాంతమైన బల్ల",
    caption: "Clean surroundings and small daily habits fuel deep focus",
    teCaption: "శుభ్రమైన పరిసరాలు మరియు చిన్న రోజువారీ అలవాట్లు ఏకాగ్రతను పెంచుతాయి",
    colors: ["#312e81", "#0284c7"]
  },
  "mind-transformation": {
    url: "https://images.unsplash.com/photo-1490798205580-8c3e9d556273?auto=format&fit=crop&w=1200&q=80",
    alt: "Fresh green plant growing steadily in natural sunlight",
    teAlt: "సహజ సూర్యకాంతిలో నిలకడగా ఎదుగుతున్న పచ్చని మొక్క",
    caption: "Consistent daily care grows lasting personal transformation",
    teCaption: "నిరంతర రోజువారీ శ్రద్ధ శాశ్వతమైన వ్యక్తిగత మార్పును తెస్తుంది",
    colors: ["#047857", "#4f46e5"]
  },
  "speaking-skills": {
    url: "https://images.unsplash.com/photo-1770240366386-80ee298ad98e?auto=format&fit=crop&w=1200&q=80",
    alt: "Confident speaker presenting clearly to an audience",
    teAlt: "ప్రేక్షకుల ముందు స్పష్టంగా మరియు ధైర్యంగా మాట్లాడుతున్న వక్త",
    caption: "Speak steadily, pause with ease, and let your voice be heard",
    teCaption: "నిదానంగా మాట్లాడండి, సహజంగా విరామం ఇవ్వండి, మీ గొంతును వినిపించండి",
    colors: ["#4f46e5", "#0284c7"]
  },
  "communication-skills": {
    url: "https://images.unsplash.com/photo-1604881988758-f76ad2f7aac1?auto=format&fit=crop&w=1200&q=80",
    alt: "Warm everyday conversation over coffee in natural light",
    teAlt: "సహజ వెలుగులో ఆప్యాయమైన రోజువారీ సంభాషణ",
    caption: "Good conversations begin with curiosity and natural warmth",
    teCaption: "మంచి సంభాషణలు ఆసక్తి మరియు ఆప్యాయతతో ప్రారంభమవుతాయి",
    colors: ["#0d9488", "#2563eb"]
  },
  "social-skills": {
    url: "https://images.unsplash.com/photo-1555817132-949ba88c5d37?auto=format&fit=crop&w=1200&q=80",
    alt: "Friendly group connecting with warmth and mutual respect",
    teAlt: "పరస్పర గౌరవం మరియు స్నేహంతో కలుస్తున్న వ్యక్తులు",
    caption: "Respectful connection turns strangers into trusted friendships",
    teCaption: "గౌరవప్రదమైన పరిచయాలు కొత్తవారిని నమ్మకమైన స్నేహితులుగా మారుస్తాయి",
    colors: ["#e11d48", "#4f46e5"]
  },
  "listening-skills": {
    url: "https://images.unsplash.com/photo-1476817797039-ed108a457020?auto=format&fit=crop&w=1200&q=80",
    alt: "Calm attentive focus representing deep listening and understanding",
    teAlt: "శ్రద్ధగా వినడం మరియు అర్థం చేసుకోవడాన్ని సూచించే ప్రశాంత దృశ్యం",
    caption: "Listening to understand builds trust faster than rushing to reply",
    teCaption: "వెంటనే బదులివ్వడం కంటే అర్థం చేసుకోవడానికి వినడం నమ్మకాన్ని పెంచుతుంది",
    colors: ["#0f766e", "#6366f1"]
  },
  "body-language": {
    url: "https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=1200&q=80",
    alt: "Upright balanced posture radiating calm self-assurance",
    teAlt: "ప్రశాంతమైన ఆత్మవిశ్వాసాన్ని చూపే నిటారైన మరియు సమతుల్య భంగిమ",
    caption: "Open posture and gentle eye contact express quiet confidence",
    teCaption: "సరళమైన భంగిమ మరియు సౌమ్యమైన కంటి చూపు ప్రశాంత ఆత్మవిశ్వాసాన్ని చూపుతాయి",
    colors: ["#4338ca", "#059669"]
  },
  "leadership-decision-making": {
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    alt: "Collaborative team planning and solving problems together",
    teAlt: "కలిసి ప్రణాళికలు వేసుకుంటూ సమస్యలను పరిష్కరిస్తున్న బృందం",
    caption: "Responsible leadership listens, plans clearly, and supports the team",
    teCaption: "బాధ్యతాయుతమైన నాయకత్వం ఇతరులను వింటుంది, స్పష్టంగా ప్రణాళిక వేస్తుంది, బృందానికి అండగా నిలుస్తుంది",
    colors: ["#312e81", "#0d9488"]
  }
};

function getChapterMedia(chapter) {
  const titleText = isTe() && chapter.teTitle ? chapter.teTitle : chapter.title;
  const media = CHAPTER_MEDIA[chapter.id] || {
    url: DASHBOARD_HERO_IMAGE,
    alt: titleText,
    teAlt: titleText,
    caption: isTe() ? chapter.teShortDesc || chapter.shortDesc : chapter.shortDesc,
    teCaption: chapter.teShortDesc || chapter.shortDesc,
    colors: ["#4338ca", "#0d9488"]
  };
  const customArt =
    typeof window !== "undefined" &&
    window.MIND_MASTERY_VISUALS &&
    typeof window.MIND_MASTERY_VISUALS.createChapterVisual === "function"
      ? window.MIND_MASTERY_VISUALS.createChapterVisual(chapter.id, titleText)
      : createIllustrationFallback(titleText, media.colors[0], media.colors[1]);
  const bespokePrimaryIds = new Set(["fear", "negative-thinking", "confidence", "emotional-intelligence"]);
  return {
    ...media,
    url: bespokePrimaryIds.has(chapter.id) ? customArt : media.url,
    displayAlt: isTe() ? (media.teAlt || titleText) : (media.alt || titleText),
    displayCaption: isTe() ? (media.teCaption || media.caption) : media.caption,
    fallback: customArt
  };
}

const QUOTES = [
  {
    text: "You do not have to control every thought. You only have to stop letting every thought control you.",
    te: "ప్రతి ఆలోచనను మీరు నియంత్రించాల్సిన అవసరం లేదు; ఏ ఆలోచన మిమ్మల్ని నియంత్రించకుండా ఆపితే చాలు.",
    author: "Dan Millman (adapted)",
    teAuthor: "డాన్ మిల్‌మన్ (అనుసరణ)"
  },
  {
    text: "Small consistent habits build a calmer, stronger mind every single day.",
    te: "ప్రతి రోజు చేసే చిన్న, నిలకడైన అలవాట్లు ప్రశాంతమైన మరియు బలమైన మనస్సును నిర్మిస్తాయి.",
    author: "Mind Mastery",
    teAuthor: "మైండ్ మాస్టరీ"
  },
  {
    text: "Between stimulus and response there is a space. In that space lies our freedom to choose.",
    te: "ఒక సంఘటనకు మరియు మన స్పందనకు మధ్య చిన్న విరామం ఉంటుంది; సరైన మార్గాన్ని ఎంచుకునే స్వేచ్ఛ అక్కడే ఉంటుంది.",
    author: "Viktor Frankl (paraphrased)",
    teAuthor: "విక్టర్ ఫ్రాంక్ల్ (భావానుసరణ)"
  },
  {
    text: "Confidence is not the absence of fear; it is taking one gentle step forward anyway.",
    te: "ఆత్మవిశ్వాసం అంటే భయం లేకపోవడం కాదు; భయం ఉన్నప్పటికీ ముందుకు ఒక నిలకడైన అడుగు వేయడం.",
    author: "Mind Mastery",
    teAuthor: "మైండ్ మాస్టరీ"
  },
  {
    text: "A quiet mind listens better, learns faster, and heals deeper.",
    te: "ప్రశాంతమైన మనస్సు బాగా వింటుంది, వేగంగా నేర్చుకుంటుంది మరియు లోతుగా కోలుకుంటుంది.",
    author: "Mind Mastery",
    teAuthor: "మైండ్ మాస్టరీ"
  }
];

const CATEGORY_TRANSLATIONS = {
  "All": "అన్నీ",
  "Self Confidence": "ఆత్మవిశ్వాసం",
  "Confidence": "ఆత్మవిశ్వాసం",
  "Fear": "భయం",
  "Anger": "కోపం",
  "Overthinking": "అతి ఆలోచన",
  "Discipline": "క్రమశిక్షణ",
  "Focus": "ఏకాగ్రత",
  "Personal Growth": "వ్యక్తిగత అభివృద్ధి",
  "Emotional Intelligence": "భావోద్వేగ మేధస్సు",
  "Communication": "సంభాషణ నైపుణ్యం",
  "Communication Skills": "సంభాషణ నైపుణ్యాలు",
  "Speaking": "మాట్లాడే నైపుణ్యం",
  "Speaking Skills": "మాట్లాడే నైపుణ్యాలు",
  "Social Skills": "సామాజిక నైపుణ్యాలు",
  "Listening": "శ్రద్ధగా వినడం",
  "Body Language": "శరీర భాష",
  "Leadership & Decisions": "నాయకత్వం & నిర్ణయాలు",
  "Gratitude": "కృతజ్ఞత",
  "Learning Experience": "నేర్చుకునే అనుభవం"
};

function localizeCategory(cat) {
  if (!isTe()) return cat;
  return CATEGORY_TRANSLATIONS[cat] || cat;
}

const QUOTE_CATEGORIES = [
  "All",
  "Self Confidence",
  "Fear",
  "Anger",
  "Overthinking",
  "Discipline",
  "Focus",
  "Personal Growth"
];

const QUOTE_GALLERY = [
  {
    id: "q-conf-1",
    category: "Self Confidence",
    en: "Quiet confidence grows every time you keep a small promise to yourself.",
    te: "మీకు మీరు చేసుకున్న ఒక చిన్న వాగ్దానాన్ని నిలబెట్టుకున్న ప్రతిసారీ మీలో ప్రశాంతమైన ఆత్మవిశ్వాసం పెరుగుతుంది."
  },
  {
    id: "q-conf-2",
    category: "Self Confidence",
    en: "You do not need to be perfect to begin; you only need to respect your effort to learn.",
    te: "ప్రారంభించడానికి మీరు పరిపూర్ణంగా ఉండాల్సిన అవసరం లేదు; నేర్చుకునే మీ ప్రయత్నాన్ని గౌరవిస్తే చాలు."
  },
  {
    id: "q-conf-3",
    category: "Self Confidence",
    en: "Compare yourself only with who you were last month, not with someone else's highlight reel.",
    te: "ఇతరుల విజయాలతో కాదు, గత నెలలో మీరు ఉన్న స్థితితో మాత్రమే మిమ్మల్ని మీరు పోల్చుకోండి."
  },
  {
    id: "q-fear-1",
    category: "Fear",
    en: "Fear shrinks the moment you turn a vague worry into one small, safe action.",
    te: "అస్పష్టమైన భయాన్ని ఒక చిన్న, సురక్షితమైన చర్యగా మార్చిన క్షణమే భయం తగ్గిపోతుంది."
  },
  {
    id: "q-fear-2",
    category: "Fear",
    en: "Feeling nervous before a new step means you are growing, not failing.",
    te: "కొత్త అడుగు వేసే ముందు కంగారుగా అనిపించడం మీరు ఓడిపోతున్నారని కాదు, ఎదుగుతున్నారని సంకేతం."
  },
  {
    id: "q-fear-3",
    category: "Fear",
    en: "Uncertainty simply means the story is still open—prepare calmly and take step one.",
    te: "అనిశ్చితి అంటే కథ ఇంకా తెరిచే ఉందని అర్థం; ప్రశాంతంగా సిద్ధమై మొదటి అడుగు వేయండి."
  },
  {
    id: "q-anger-1",
    category: "Anger",
    en: "A sixty-second pause protects years of trust and peace of mind.",
    te: "అరవై సెకన్ల ప్రశాంత విరామం సంవత్సరాల నమ్మకాన్ని మరియు మనశ్శాంతిని కాపాడుతుంది."
  },
  {
    id: "q-anger-2",
    category: "Anger",
    en: "Speak to solve the problem calmly, not to win an argument loudly.",
    te: "గట్టిగా వాదించి గెలవడానికి కాదు, సమస్యను ప్రశాంతంగా పరిష్కరించడానికి మాట్లాడండి."
  },
  {
    id: "q-anger-3",
    category: "Anger",
    en: "You can feel angry and still choose respectful, steady words.",
    te: "కోపం వచ్చినప్పటికీ మనం గౌరవమైన, స్థిరమైన మాటలను ఎంచుకోగలము."
  },
  {
    id: "q-over-1",
    category: "Overthinking",
    en: "Your mind is for having ideas, not holding endless loops of worry—write them down.",
    te: "మనస్సు కొత్త ఆలోచనల కోసం కానీ అనంతమైన ఆందోళనల కోసం కాదు; వాటిని కాగితంపై రాసి వదిలేయండి."
  },
  {
    id: "q-over-2",
    category: "Overthinking",
    en: "One five-minute action brings more clarity than five hours of guessing.",
    te: "ఐదు గంటలు ఊహించుకోవడం కంటే ఐదు నిమిషాల ఆచరణాత్మక పని ఎంతో స్పష్టతను ఇస్తుంది."
  },
  {
    id: "q-over-3",
    category: "Overthinking",
    en: "Not every passing thought deserves a seat at your table.",
    te: "మనస్సులోకి వచ్చే ప్రతి ఆలోచనకు మనం ప్రాధాన్యత ఇవ్వాల్సిన అవసరం లేదు."
  },
  {
    id: "q-disc-1",
    category: "Discipline",
    en: "Small habits done gently every day outperform huge bursts done once a month.",
    te: "నెలకు ఒకసారి చేసే పెద్ద ప్రయత్నాల కంటే ప్రతి రోజూ ప్రేమతో చేసే చిన్న అలవాట్లే అద్భుతాలు చేస్తాయి."
  },
  {
    id: "q-disc-2",
    category: "Discipline",
    en: "Discipline is self-kindness in action: it builds the future you wish for.",
    te: "క్రమశిక్షణ అంటే మీ భవిష్యత్తు పట్ల మీరు చూపించే దయ మరియు బాధ్యత."
  },
  {
    id: "q-disc-3",
    category: "Discipline",
    en: "If you miss a day, skip the guilt and simply restart tomorrow.",
    te: "ఒక రోజు అలవాటు తప్పితే బాధపడకండి; మరుసటి రోజు ప్రశాంతంగా మళ్ళీ ప్రారంభించండి."
  },
  {
    id: "q-focus-1",
    category: "Focus",
    en: "Attention is your rarest treasure—give it to one meaningful task at a time.",
    te: "మీ ఏకాగ్రత అత్యంత విలువైనది; ఒక సమయంలో ఒక ముఖ్యమైన పనిపై మాత్రమే దాన్ని ఉంచండి."
  },
  {
    id: "q-focus-2",
    category: "Focus",
    en: "A quiet environment makes focus effortless; clear one distraction before you start.",
    te: "ప్రశాంతమైన పరిసరాలు ఏకాగ్రతను సులభతరం చేస్తాయి; పని మొదలుపెట్టే ముందు ఒక అంతరాయాన్ని తొలగించండి."
  },
  {
    id: "q-focus-3",
    category: "Focus",
    en: "Twenty-five unhurried minutes of deep attention beat three scattered hours.",
    te: "చెల్లాచెదురైన మూడు గంటల కంటే ఏకాగ్రతతో కూడిన ఇరవై ఐదు నిమిషాలు ఎంతో మెరుగైనవి."
  },
  {
    id: "q-grow-1",
    category: "Personal Growth",
    en: "Personal growth is not becoming someone else; it is uncovering your calmest, truest self.",
    te: "వ్యక్తిగత అభివృద్ధి అంటే వేరే వ్యక్తిగా మారడం కాదు; మీలోని ప్రశాంతమైన, నిజమైన శక్తిని బయటకు తీసుకురావడం."
  },
  {
    id: "q-grow-2",
    category: "Personal Growth",
    en: "Every honest reflection turns yesterday's experience into tomorrow's wisdom.",
    te: "ప్రతి నిజాయితీ ఆత్మపరిశీలన నిన్నటి అనుభవాన్ని రేపటి జ్ఞానంగా మారుస్తుంది."
  },
  {
    id: "q-grow-3",
    category: "Personal Growth",
    en: "Go gently, stay curious, and celebrate tiny improvements along the way.",
    te: "నిదానంగా సాగండి, నేర్చుకునే ఆసక్తిని నిలుపుకోండి, దారిలోని ప్రతి చిన్న విజయాన్ని ఆనందించండి."
  }
];

const AFFIRMATIONS = [
  {
    en: "I am learning at my own pace, and small progress every day is enough.",
    te: "నేను నా స్వంత వేగంతో నేర్చుకుంటున్నాను; ప్రతి రోజు చేసే చిన్న పురోగతి కూడా ఎంతో విలువైనది."
  },
  {
    en: "I can pause, breathe gently, and choose a calm response.",
    te: "నేను ఒక్క క్షణం ఆగి, ప్రశాంతంగా శ్వాస తీసుకుని, శాంతంగా స్పందించగలను."
  },
  {
    en: "Thoughts are just passing clouds; I do not have to believe every worry.",
    te: "ఆలోచనలు కదిలే మేఘాల లాంటివి; ప్రతి ఆందోళనను నేను నిజమని నమ్మాల్సిన అవసరం లేదు."
  },
  {
    en: "Mistakes teach me skills; they do not define my worth.",
    te: "తప్పులు నాకు కొత్త విషయాలు నేర్పుతాయి; అవి నా విలువను తగ్గించవు."
  },
  {
    en: "I treat myself with the same kindness I offer to a good friend.",
    te: "ఒక మంచి స్నేహితుడికి చూపించే దయనే నేను నాపై కూడా చూపించుకుంటాను."
  },
  {
    en: "Focus on what I can control today, and let the rest wait.",
    te: "ఈ రోజు నా నియంత్రణలో ఉన్నదానిపై దృష్టి పెడతాను; మిగిలినది సమయానికి వదిలేస్తాను."
  }
];

const MOODS = [
  { id: "calm", label: "Calm", teLabel: "ప్రశాంతంగా", emoji: "😌" },
  { id: "happy", label: "Happy", teLabel: "సంతోషంగా", emoji: "😊" },
  { id: "motivated", label: "Motivated", teLabel: "ఉత్సాహంగా", emoji: "💪" },
  { id: "neutral", label: "Neutral", teLabel: "సాధారణంగా", emoji: "😐" },
  { id: "tired", label: "Tired", teLabel: "అలసటగా", emoji: "😴" },
  { id: "stressed", label: "Stressed", teLabel: "ఒత్తిడిగా", emoji: "😣" },
  { id: "anxious", label: "Worried", teLabel: "ఆందోళనగా", emoji: "😟" },
  { id: "frustrated", label: "Frustrated", teLabel: "చిరాకుగా", emoji: "😤" }
];

const JOURNAL_PROMPTS = [
  {
    en: "What is one thought that kept repeating today, and what is a gentler way to look at it?",
    te: "ఈ రోజు మళ్లీ మళ్లీ వచ్చిన ఒక ఆలోచన ఏమిటి, మరియు దానిని మరింత సౌమ్యంగా చూసే మార్గం ఏమిటి?"
  },
  {
    en: "What small moment today made me feel calm or grateful?",
    te: "ఈ రోజు నాకు ప్రశాంతతను లేదా కృతజ్ఞతను కలిగించిన చిన్న క్షణం ఏమిటి?"
  },
  {
    en: "When I felt stressed or upset today, how did my body signal it?",
    te: "ఈ రోజు నాకు ఒత్తిడి లేదా బాధ కలిగినప్పుడు నా శరీరం దానిని ఎలా సూచించింది?"
  },
  {
    en: "What is one small skill or lesson I practiced today?",
    te: "ఈ రోజు నేను సాధన చేసిన ఒక చిన్న నైపుణ్యం లేదా పాఠం ఏమిటి?"
  },
  {
    en: "If a close friend were in my situation today, what kind advice would I give them?",
    te: "నా స్థానంలో నా ఆప్త మిత్రుడు ఉండి ఉంటే, వారికి నేను ఏ మంచి సలహా ఇచ్చేవాడిని?"
  }
];

const ACHIEVEMENTS = [
  {
    id: "first-step",
    icon: "🌱",
    title: "First Step",
    teTitle: "మొదటి అడుగు",
    desc: "Complete your first wellness chapter",
    teDesc: "మీ మొదటి మానసిక ఆరోగ్య అధ్యాయాన్ని పూర్తి చేయండి",
    check: (state) => state.completedChapters.length >= 1
  },
  {
    id: "calm-explorer",
    icon: "🧭",
    title: "Calm Explorer",
    teTitle: "ప్రశాంత అన్వేషకుడు",
    desc: "Complete 3 wellness chapters",
    teDesc: "3 అధ్యాయాలను పూర్తి చేయండి",
    check: (state) => state.completedChapters.length >= 3
  },
  {
    id: "halfway-hero",
    icon: "⭐",
    title: "Halfway Hero",
    teTitle: "సగం దూరపు విజేత",
    desc: "Complete 5 wellness chapters",
    teDesc: "5 అధ్యాయాలను పూర్తి చేయండి",
    check: (state) => state.completedChapters.length >= 5
  },
  {
    id: "mind-master",
    icon: "🏆",
    title: "Mind Master",
    teTitle: "మైండ్ మాస్టర్",
    desc: "Complete all 16 chapters",
    teDesc: "మొత్తం 16 అధ్యాయాలను పూర్తి చేయండి",
    check: (state) => state.completedChapters.length >= CHAPTERS.length
  },
  {
    id: "reflective-writer",
    icon: "✍️",
    title: "Reflective Writer",
    teTitle: "ఆత్మపరిశీలన రచయిత",
    desc: "Save 3 journal reflections",
    teDesc: "డైరీలో 3 ఆలోచనలను నమోదు చేయండి",
    check: (state) => state.journalEntries.length >= 3
  },
  {
    id: "mood-observer",
    icon: "🌤️",
    title: "Mood Observer",
    teTitle: "మనోస్థితి పరిశీలకుడు",
    desc: "Record 3 mood check-ins",
    teDesc: "3 సార్లు మీ మనోస్థితిని నమోదు చేయండి",
    check: (state) => state.moodEntries.length >= 3
  },
  {
    id: "habit-builder",
    icon: "🔥",
    title: "Habit Builder",
    teTitle: "అలవాట్ల నిర్మాత",
    desc: "Log 7 habit days in Mind Transformation",
    teDesc: "మనసు పరివర్తనలో 7 అలవాటు రోజులను నమోదు చేయండి",
    check: (state) =>
      state.transformationPlan.habits.reduce((acc, h) => acc + h.days.filter(Boolean).length, 0) >= 7
  },
  {
    id: "wisdom-collector",
    icon: "💖",
    title: "Wisdom Collector",
    teTitle: "సూక్తుల సేకర్త",
    desc: "Save 3 favorite quotes",
    teDesc: "3 ఇష్టమైన సూక్తులను సేవ్ చేయండి",
    check: (state) => state.favoriteQuotes.length >= 3
  },
  {
    id: "challenge-seeker",
    icon: "🎯",
    title: "Daily Challenger",
    teTitle: "రోజువారీ విజేత",
    desc: "Complete 3 Daily Mind Challenges",
    teDesc: "3 రోజువారీ మనోబల సవాళ్లను పూర్తి చేయండి",
    check: (state) => (state.dailyChallenges && state.dailyChallenges.history ? state.dailyChallenges.history.length : 0) >= 3
  },
  {
    id: "skilled-communicator",
    icon: "🗣️",
    title: "Skilled Communicator",
    teTitle: "నైపుణ్య వక్త",
    desc: "Complete 3 chapters from Communication & Leadership (11–16)",
    teDesc: "సంభాషణ & నాయకత్వం (11–16) నుండి 3 అధ్యాయాలను పూర్తి చేయండి",
    check: (state) => {
      const commIds = [
        "speaking-skills",
        "communication-skills",
        "social-skills",
        "listening-skills",
        "body-language",
        "leadership-decision-making"
      ];
      return commIds.filter((id) => state.completedChapters.includes(id)).length >= 3;
    }
  },
  {
    id: "practice-champion",
    icon: "🎙️",
    title: "Practice Champion",
    teTitle: "సాధన విజేత",
    desc: "Complete 5 Speaking or Communication sub-lessons",
    teDesc: "మాట్లాడే లేదా సంభాషణ నైపుణ్యాలలో 5 ఉప-పాఠాలను పూర్తి చేయండి",
    check: (state) => (Array.isArray(state.completedSubLessons) ? state.completedSubLessons.length : 0) >= 5
  }
];

/* ---------- Daily Mind Challenges Pool (Safe, Practical, EN & TE) ---------- */
const DAILY_CHALLENGES = [
  {
    id: "ch-over-1",
    category: "Overthinking",
    title: "Separate Facts from Assumptions",
    teTitle: "నిజాలను మరియు ఊహలను వేరు చేయండి",
    situation: {
      en: "Someone takes longer than usual to reply to your message, or a small change happens in your schedule.",
      te: "ఎవరైనా మీ మెసేజ్‌కు ఆలస్యంగా స్పందించినప్పుడు లేదా రోజువారీ ప్రణాళికలో చిన్న మార్పు జరిగినప్పుడు."
    },
    explanation: {
      en: "Identify one unnecessary worry today and separate what is a confirmed fact from what your mind is guessing.",
      te: "ఈ రోజు మీకు వచ్చిన ఒక అనవసరమైన ఆందోళనను గుర్తించి, అందులో నిజంగా జరిగినది ఏమిటో, మనస్సు ఊహిస్తున్నది ఏమిటో వేరు చేయండి."
    },
    steps: {
      en: [
        "Pick one small worry on your mind right now.",
        "Write or name 1 concrete fact ('They haven't replied yet').",
        "Write 2 calmer possibilities ('They might be busy or resting').",
        "Return to one useful task for the next 10 minutes."
      ],
      te: [
        "ప్రస్తుతం మీ మనస్సులో ఉన్న ఒక చిన్న ఆందోళనను ఎంచుకోండి.",
        "అందులో నిజమైన వాస్తవాన్ని గుర్తించండి ('వారు ఇంకా రిప్లై ఇవ్వలేదు').",
        "రెండు ప్రశాంతమైన అవకాశాలను ఆలోచించండి ('వారు పనిలో బిజీగా ఉండవచ్చు').",
        "తదుపరి 10 నిమిషాలు మీ ప్రస్తుత పనిపై దృష్టి పెట్టండి."
      ]
    },
    motivation: {
      en: "Well done! Choosing facts over guesses protects your mental peace.",
      te: "అద్భుతం! ఊహల కంటే వాస్తవాలను చూడటం మీ మనశ్శాంతిని కాపాడుతుంది."
    }
  },
  {
    id: "ch-anger-1",
    category: "Anger",
    title: "Notice an Anger Trigger Early",
    teTitle: "కోపానికి కారణమయ్యే సందర్భాన్ని ముందుగానే గుర్తించండి",
    situation: {
      en: "Facing a delay, interruption, or frustrating tone during a busy day.",
      te: "బిజీగా ఉన్న రోజులో ఆలస్యం, మధ్యలో అంతరాయం లేదా చిరాకు కలిగించే మాట ఎదురైనప్పుడు."
    },
    explanation: {
      en: "Recognize one situation that sparks impatience and observe your early body signal before replying.",
      te: "మిమ్మల్ని త్వరగా అసహనానికి గురిచేసే ఒక సందర్భాన్ని గుర్తించి, స్పందించే ముందు మీ శరీర సంకేతాలను గమనించండి."
    },
    steps: {
      en: [
        "Notice one moment today where patience feels thin.",
        "Pause for 10 slow seconds without speaking or typing.",
        "Relax your shoulders and unclench your jaw.",
        "Respond calmly using short, respectful words."
      ],
      te: [
        "ఈ రోజు మీకు సహనం తగ్గినట్లు అనిపించిన ఒక క్షణాన్ని గమనించండి.",
        "మాట్లాడకుండా లేదా టైప్ చేయకుండా 10 సెకన్లు నెమ్మదిగా ఆగండి.",
        "భుజాలను సడలించి, ఒక నెమ్మదైన శ్వాస తీసుకోండి.",
        "ప్రశాంతమైన, గౌరవమైన మాటలతో స్పందించండి."
      ]
    },
    motivation: {
      en: "Great pause! Every calm second builds stronger emotional control.",
      te: "చాలా బాగుంది! మీరు తీసుకున్న ప్రతి ప్రశాంత విరామం మీ ఆత్మవిశ్వాసాన్ని పెంచుతుంది."
    }
  },
  {
    id: "ch-eq-1",
    category: "Emotional Intelligence",
    title: "Listen Fully Without Interrupting",
    teTitle: "మధ్యలో ఆపకుండా పూర్తిగా వినండి",
    situation: {
      en: "A friend, family member, or colleague shares something about their day or a problem.",
      te: "స్నేహితుడు, కుటుంబ సభ్యుడు లేదా సహోద్యోగి తమ రోజు గురించి లేదా ఒక విషయం గురించి చెబుతున్నప్పుడు."
    },
    explanation: {
      en: "Practice listening carefully during one conversation today without checking your phone or planning your reply early.",
      te: "ఈ రోజు ఒక సంభాషణలో ఫోన్ చూడకుండా, మధ్యలో సలహాలు ఇవ్వకుండా పూర్తి శ్రద్ధతో వినడం అభ్యాసం చేయండి."
    },
    steps: {
      en: [
        "Put your phone aside during one short conversation.",
        "Listen to understand their feeling, not just to answer.",
        "Wait 2 seconds after they finish before replying.",
        "Reflect back one key point they shared."
      ],
      te: [
        "ఒక చిన్న సంభాషణ సమయంలో ఫోన్‌ను పక్కన పెట్టండి.",
        "సమాధానం చెప్పడానికే కాకుండా వారి భావాన్ని అర్థం చేసుకోవడానికి వినండి.",
        "వారు చెప్పడం పూర్తయిన తర్వాత 2 సెకన్లు ఆగి స్పందించండి.",
        "వారు చెప్పిన ఒక ముఖ్య విషయాన్ని తిరిగి ప్రస్తావించండి."
      ]
    },
    motivation: {
      en: "Wonderful empathy! Being truly heard is one of the kindest gifts you can offer.",
      te: "అద్భుతమైన సానుభూతి! ఎదుటివారి మాటను శ్రద్ధగా వినడం సంబంధాలను బలపరుస్తుంది."
    }
  },
  {
    id: "ch-conf-1",
    category: "Confidence",
    title: "Turn a Mistake into a Lesson",
    teTitle: "ఒక తప్పు నుండి నేర్చుకున్న పాఠాన్ని గుర్తించండి",
    situation: {
      en: "Reflecting on a small slip-up at study, work, or daily life without harsh self-criticism.",
      te: "చదువులో, పనిలో లేదా రోజువారీ జీవితంలో జరిగిన చిన్న పొరపాటు గురించి ఆలోచిస్తున్నప్పుడు."
    },
    explanation: {
      en: "Identify one thing you learned from a recent mistake and rewrite self-criticism into helpful coaching.",
      te: "ఇటీవల జరిగిన ఒక తప్పు నుండి మీరు నేర్చుకున్న ఒక మంచి పాఠాన్ని గుర్తించి, మిమ్మల్ని మీరు నిందించుకోవడం మానండి."
    },
    steps: {
      en: [
        "Think of one minor mistake from this week.",
        "Drop harsh labels like 'I messed up everything.'",
        "Write one specific takeaway ('Next time I will double-check step 2').",
        "Acknowledge yourself for learning."
      ],
      te: [
        "ఈ వారం జరిగిన ఒక చిన్న పొరపాటును గుర్తుచేసుకోండి.",
        "'నేను అంతా చెడగొట్టాను' అనే కఠిన ఆలోచనను వదిలేయండి.",
        "ఒక స్పష్టమైన పాఠాన్ని రాయండి ('తదుపరిసారి నేను ముందుగా పరిశీలిస్తాను').",
        "నేర్చుకున్నందుకు మిమ్మల్ని మీరు అభినందించుకోండి."
      ]
    },
    motivation: {
      en: "Bravo! Growth mindset turns stumbles into steady confidence.",
      te: "శభాష్! తప్పుల నుండి నేర్చుకునే మనస్తత్వమే నిజమైన ఆత్మవిశ్వాసాన్ని ఇస్తుంది."
    }
  },
  {
    id: "ch-focus-1",
    category: "Focus",
    title: "Five Minutes of Present Observation",
    teTitle: "ఐదు నిమిషాలు మీ పరిసరాలను ప్రశాంతంగా గమనించండి",
    situation: {
      en: "Feeling scattered after checking multiple apps, messages, or tasks.",
      te: "అనేక యాప్‌లు, మెసేజ్‌లు లేదా పనుల మధ్య మనస్సు చెల్లాచెదురుగా అనిపించినప్పుడు."
    },
    explanation: {
      en: "Spend five quiet minutes noticing your surroundings—colors, sounds, light, and your natural breath.",
      te: "ఐదు నిమిషాల పాటు ఎలాంటి హడావుడి లేకుండా మీ చుట్టూ ఉన్న రంగులు, శబ్దాలు మరియు మీ శ్వాసను ప్రశాంతంగా గమనించండి."
    },
    steps: {
      en: [
        "Step away from screens for 5 minutes.",
        "Notice 3 details in the room or outside window you usually miss.",
        "Take 5 slow, comfortable breaths.",
        "Return to your main task with calm focus."
      ],
      te: [
        "5 నిమిషాలు స్క్రీన్‌లకు దూరంగా ఉండండి.",
        "మీ గదిలో లేదా కిటికీ బయట సాధారణంగా గమనించని 3 విషయాలను చూడండి.",
        "5 నెమ్మదైన, సౌకర్యవంతమైన శ్వాసలు తీసుకోండి.",
        "ప్రశాంతమైన ఏకాగ్రతతో మీ ముఖ్య పనిని ప్రారంభించండి."
      ]
    },
    motivation: {
      en: "Peaceful focus! Giving your eyes and mind a 5-minute pause restores clarity.",
      te: "చాలా బాగుంది! 5 నిమిషాల నిశ్శబ్ద విరామం మనస్సుకు కొత్త స్పష్టతను ఇస్తుంది."
    }
  },
  {
    id: "ch-fear-1",
    category: "Fear",
    title: "Take One Gentle Five-Minute Step",
    teTitle: "భయపడే పనిపై ఐదు నిమిషాల చిన్న అడుగు వేయండి",
    situation: {
      en: "Putting off a small email, study topic, or conversation because it feels unfamiliar.",
      te: "కొత్తదనం లేదా చిన్న భయం వల్ల ఒక పనిని లేదా చదువును వాయిదా వేస్తున్నప్పుడు."
    },
    explanation: {
      en: "Choose one harmless task you have been postponing and work on it gently for just 5 minutes.",
      te: "మీరు వాయిదా వేస్తున్న ఒక సురక్షితమైన పనిని ఎంచుకుని, ఈ రోజు కేవలం 5 నిమిషాలు మాత్రమే దానిని ప్రారంభించండి."
    },
    steps: {
      en: [
        "Pick one safe task you avoided out of hesitation.",
        "Tell yourself: 'I only have to do 5 minutes today.'",
        "Start calmly without expecting perfection.",
        "Notice how much lighter you feel once you begin."
      ],
      te: [
        "సంకోచం వల్ల మీరు వాయిదా వేస్తున్న ఒక చిన్న పనిని ఎంచుకోండి.",
        "'నేను ఈ రోజు కేవలం 5 నిమిషాలు మాత్రమే చేస్తాను' అని అనుకోండి.",
        "పరిపూర్ణత ఆశించకుండా ప్రశాంతంగా మొదలుపెట్టండి.",
        "ప్రారంభించిన తర్వాత మనస్సు ఎంత తేలికగా ఉందో గమనించండి."
      ]
    },
    motivation: {
      en: "Courageous step! Starting small teaches your mind that you can move forward safely.",
      te: "అద్భుతమైన ధైర్యం! చిన్న అడుగు వేయడం ద్వారా భయం మెల్లగా తగ్గిపోతుంది."
    }
  },
  {
    id: "ch-over-2",
    category: "Overthinking",
    title: "Write Three Things You Appreciate",
    teTitle: "ఈ రోజు మీరు కృతజ్ఞతతో భావించే మూడు విషయాలు రాయండి",
    situation: {
      en: "When the mind focuses only on what is missing or incomplete at the end of the day.",
      te: "రోజు చివరిలో కేవలం తగ్గిన వాటిపై లేదా పూర్తి కాని పనులపైనే మనస్సు వెళ్తున్నప్పుడు."
    },
    explanation: {
      en: "Write three ordinary things you appreciate today—like warm food, a kind message, or your own effort.",
      te: "ఈ రోజు మీరు ఆనందించిన లేదా కృతజ్ఞతగా భావించే మూడు సాధారణ విషయాలను (రుచికరమైన భోజనం, మంచి మాట లేదా మీ ప్రయత్నం) రాయండి."
    },
    steps: {
      en: [
        "Pause for 2 minutes and look back over today.",
        "Name 1 simple comfort (water, rest, sunlight).",
        "Name 1 person or helpful interaction.",
        "Name 1 small effort you made today."
      ],
      te: [
        "2 నిమిషాలు ఆగి ఈ రోజును ప్రశాంతంగా గుర్తుచేసుకోండి.",
        "ఒక సాధారణ సౌకర్యాన్ని గుర్తించండి (నీళ్ళు, విశ్రాంతి, వెలుతురు).",
        "ఒక మంచి వ్యక్తి లేదా సహాయక మాటను గుర్తుచేసుకోండి.",
        "ఈ రోజు మీరు చేసిన ఒక చిన్న ప్రయత్నాన్ని మెచ్చుకోండి."
      ]
    },
    motivation: {
      en: "Warm gratitude! Balanced attention notices good moments alongside challenges.",
      te: "అద్భుతం! కృతజ్ఞతా భావం మనస్సును ప్రశాంతంగా, సంతృప్తిగా ఉంచుతుంది."
    }
  },
  {
    id: "ch-focus-2",
    category: "Focus",
    title: "Single-Task for Fifteen Minutes",
    teTitle: "పదిహేను నిమిషాలు ఒకే పనిపై దృష్టి పెట్టండి",
    situation: {
      en: "Switching rapidly between tabs, chats, and notifications while trying to finish important work.",
      te: "ముఖ్యమైన పని చేసేటప్పుడు అనేక ట్యాబ్‌లు మరియు మెసేజ్‌ల మధ్య దృష్టి మారుతున్నప్పుడు."
    },
    explanation: {
      en: "Close extra tabs and focus on just one priority task for 15 calm, uninterrupted minutes.",
      te: "అదనపు ట్యాబ్‌లను మూసివేసి, 15 నిమిషాల పాటు ఒకే ఒక ముఖ్యమైన పనిపై ప్రశాంతంగా దృష్టి పెట్టండి."
    },
    steps: {
      en: [
        "Choose one single task to finish or advance.",
        "Silence phone alerts for 15 minutes.",
        "Work steadily at a comfortable pace.",
        "Celebrate completing one focused block."
      ],
      te: [
        "ముందుకు తీసుకెళ్లాల్సిన ఒకే ఒక పనిని ఎంచుకోండి.",
        "15 నిమిషాల పాటు ఫోన్ నోటిఫికేషన్లను ఆపండి.",
        "హడావుడి లేకుండా స్థిరమైన వేగంతో పని చేయండి.",
        "ఒక ఫోకస్ సమయం పూర్తయినందుకు సంతోషించండి."
      ]
    },
    motivation: {
      en: "Clean focus! Single-tasking saves energy and finishes tasks calmly.",
      te: "శభాష్! ఒకే పనిపై దృష్టి పెట్టడం వల్ల తక్కువ అలసటతో మంచి ఫలితం వస్తుంది."
    }
  },
  {
    id: "ch-conf-2",
    category: "Confidence",
    title: "Keep One Small Promise to Yourself",
    teTitle: "మీకు మీరు చేసుకున్న ఒక చిన్న వాగ్దానాన్ని నిలబెట్టుకోండి",
    situation: {
      en: "Building reliable self-trust through small, everyday follow-through.",
      te: "రోజువారీ చిన్న పనులను పూర్తి చేయడం ద్వారా మనపై మనకు నమ్మకాన్ని పెంచుకునే సందర్భంలో."
    },
    explanation: {
      en: "Pick one tiny, realistic promise for today—like drinking 2 glasses of water or reading 5 pages—and complete it.",
      te: "ఈ రోజు చేయగలిగే ఒక చిన్న వాగ్దానాన్ని (ఉదాహరణకు 5 పేజీలు చదవడం లేదా 10 నిమిషాల నడక) ఎంచుకుని పూర్తి చేయండి."
    },
    steps: {
      en: [
        "Choose a promise small enough that you can finish it today.",
        "Decide exactly when and where you will do it.",
        "Complete it calmly without adding extra pressure.",
        "Mark it complete and acknowledge your reliability."
      ],
      te: [
        "ఈ రోజే పూర్తి చేయగల ఒక చిన్న వాగ్దానాన్ని ఎంచుకోండి.",
        "దానిని ఎప్పుడు, ఎక్కడ చేయాలో స్పష్టంగా నిర్ణయించుకోండి.",
        "ఎలాంటి ఒత్తిడి లేకుండా ప్రశాంతంగా పూర్తి చేయండి.",
        "మీ మాటను మీరు నిలబెట్టుకున్నందుకు గర్వపడండి."
      ]
    },
    motivation: {
      en: "Self-trust unlocked! Confidence grows every time your actions match your words.",
      te: "అద్భుతం! మీకు మీరు చేసుకున్న వాగ్దానాన్ని నిలబెట్టుకోవడం ఆత్మవిశ్వాసానికి పునాది."
    }
  },
  {
    id: "ch-eq-2",
    category: "Emotional Intelligence",
    title: "Name Your Current Emotion Clearly",
    teTitle: "ప్రస్తుత మీ భావోద్వేగానికి సరైన పేరు పెట్టండి",
    situation: {
      en: "Feeling vaguely 'off' or uneasy without knowing why.",
      te: "కారణం స్పష్టంగా తెలియకుండా మనస్సు కొంచెం అసౌకర్యంగా లేదా అలజడిగా అనిపించినప్పుడు."
    },
    explanation: {
      en: "Instead of saying 'I feel bad,' pick an exact everyday word like tired, overwhelmed, hopeful, or uncertain.",
      te: "'బాగోలేదు' అని సాధారణంగా కాకుండా అలసిపోయాను, కంగారుగా ఉన్నాను లేదా ప్రశాంతంగా ఉన్నాను అని ఖచ్చితమైన భావాన్ని గుర్తించండి."
    },
    steps: {
      en: [
        "Pause and ask: 'What emotion is strongest right now?'",
        "Pick a specific word (e.g., tired, tense, calm, curious).",
        "Ask gently: 'What small care would help right now—water, rest, or clarity?'",
        "Offer yourself that simple care."
      ],
      te: [
        "ఒక్క క్షణం ఆగి 'ఇప్పుడు నాలో బలంగా ఉన్న భావం ఏమిటి?' అని అడగండి.",
        "అలసట, ఒత్తిడి, ఆందోళన లేదా ప్రశాంతత వంటి స్పష్టమైన పదాన్ని ఎంచుకోండి.",
        "'ఇప్పుడు నాకు ఏ చిన్న సహాయం అవసరం?' (నీళ్ళు, విశ్రాంతి, స్పష్టత) అని ఆలోచించండి.",
        "ఆ చిన్న సంరక్షణను మీకు మీరు అందించుకోండి."
      ]
    },
    motivation: {
      en: "Great self-awareness! Naming an emotion calmly lowers its intensity.",
      te: "చాలా బాగుంది! భావాన్ని స్పష్టంగా గుర్తించడం వల్ల మనస్సు త్వరగా తేలికపడుతుంది."
    }
  },
  {
    id: "ch-speak-1",
    category: "Speaking Skills",
    title: "Practice a Calm 30-Second Self-Introduction",
    teTitle: "ప్రశాంతంగా 30 సెకన్ల స్వీయ పరిచయాన్ని ప్రాక్టీస్ చేయండి",
    situation: {
      en: "Introducing yourself in a class, interview, or new group without rushing.",
      te: "తరగతిలో, ఇంటర్వ్యూలో లేదా కొత్త సమూహంలో కంగారు లేకుండా మిమ్మల్ని మీరు పరిచయం చేసుకుంటున్నప్పుడు."
    },
    explanation: {
      en: "Speak your name, what you are learning or doing, and one genuine interest at a slow, steady pace.",
      te: "మీ పేరు, మీరు ప్రస్తుతం చేస్తున్న పని లేదా చదువు మరియు మీకున్న ఒక ఆసక్తిని నెమ్మదైన, స్పష్టమైన స్వరంతో చెప్పండి."
    },
    steps: {
      en: [
        "Stand or sit upright and take one gentle breath.",
        "Say your name clearly and pause for half a second.",
        "Share your current study/work role in one simple sentence.",
        "Add one personal interest or goal calmly."
      ],
      te: [
        "నిటారుగా కూర్చుని లేదా నిలబడి ఒక నెమ్మదైన శ్వాస తీసుకోండి.",
        "మీ పేరును స్పష్టంగా చెప్పి అర సెకను ఆగండి.",
        "మీ చదువు లేదా పని గురించి ఒక సరళమైన వాక్యం చెప్పండి.",
        "మీకు ఇష్టమైన ఒక అంశం లేదా లక్ష్యాన్ని ప్రశాంతంగా పంచుకోండి."
      ]
    },
    motivation: {
      en: "Clear and confident! Speaking steadily makes every word easier to trust.",
      te: "అద్భుతం! నిదానంగా, స్పష్టంగా మాట్లాడటం మీ ఆత్మవిశ్వాసాన్ని చూపిస్తుంది."
    }
  },
  {
    id: "ch-comm-1",
    category: "Communication Skills",
    title: "Start One Warm Conversation Today",
    teTitle: "ఈ రోజు ఒక మంచి సంభాషణను ప్రారంభించండి",
    situation: {
      en: "Meeting a classmate, neighbor, or coworker during a break.",
      te: "విరామ సమయంలో సహవిద్యార్థి, పొరుగువారు లేదా సహోద్యోగిని కలిసినప్పుడు."
    },
    explanation: {
      en: "Use a friendly greeting plus one open-ended question instead of only saying 'Hi' and looking away.",
      te: "కేవలం 'హాయ్' అని వదిలేయకుండా ఒక ఆత్మీయమైన పలకరింపుతో పాటు చిన్న ఓపెన్-ఎండెడ్ ప్రశ్న అడగండి."
    },
    steps: {
      en: [
        "Smile warmly and greet them by name if you know it.",
        "Ask an easy question ('How is your week going?' or 'What are you working on today?').",
        "Listen attentively to their answer.",
        "Respond with one short follow-up comment."
      ],
      te: [
        "చిరునవ్వుతో పలకరించి, పేరు తెలిస్తే పేరుతో పిలవండి.",
        "సులభమైన ప్రశ్న అడగండి ('ఈ వారం ఎలా గడుస్తోంది?' లేదా 'ఈ రోజు ఏం చేస్తున్నారు?').",
        "వారు చెప్పే సమాధానాన్ని శ్రద్ధగా వినండి.",
        "సంభాషణను కొనసాగించేందుకు ఒక చిన్న ఆసక్తికరమైన స్పందన ఇవ్వండి."
      ]
    },
    motivation: {
      en: "Warm connection! Good conversations grow from simple, genuine curiosity.",
      te: "చాలా బాగుంది! చిన్న ఆసక్తి మరియు ఆత్మీయతే మంచి సంభాషణలకు పునాది."
    }
  },
  {
    id: "ch-social-1",
    category: "Social Skills",
    title: "Share One Respectful Appreciation",
    teTitle: "ఒకరికి గౌరవపూర్వకమైన అభినందన తెలియజేయండి",
    situation: {
      en: "Appreciating an elder, family member, friend, or teammate for their effort or kindness.",
      te: "పెద్దలు, కుటుంబ సభ్యులు, స్నేహితులు లేదా సహోద్యోగుల సహాయం లేదా మంచి పనిని మెచ్చుకునే సందర్భంలో."
    },
    explanation: {
      en: "Express sincere, specific appreciation to someone in your life today using respectful, clear words.",
      te: "ఈ రోజు మీ చుట్టూ ఉన్న ఒకరికి వారి సహాయం లేదా మంచి గుణం గురించి నిజాయితీగా ధన్యవాదాలు చెప్పండి."
    },
    steps: {
      en: [
        "Think of one person who helped or encouraged you recently.",
        "Name the exact action you appreciated.",
        "Share your appreciation calmly in person or via a brief message.",
        "Notice how warmth strengthens your relationship."
      ],
      te: [
        "ఇటీవల మీకు సహాయం చేసిన లేదా ప్రోత్సహించిన ఒక వ్యక్తిని గుర్తుచేసుకోండి.",
        "వారు చేసిన ఖచ్చితమైన సహాయాన్ని ప్రస్తావించండి.",
        "నేరుగా లేదా చిన్న మెసేజ్ ద్వారా గౌరవంగా ధన్యవాదాలు చెప్పండి.",
        "ఆ మంచి మాట సంబంధాన్ని ఎంత ఆనందంగా మారుస్తుందో గమనించండి."
      ]
    },
    motivation: {
      en: "Thoughtful kindness! Respectful appreciation builds lasting friendships and trust.",
      te: "అద్భుతం! గౌరవపూర్వకమైన అభినందన బలమైన సంబంధాలను నిర్మిస్తుంది."
    }
  },
  {
    id: "ch-listen-1",
    category: "Listening",
    title: "Ask One Clarifying Question Before Reacting",
    teTitle: "స్పందించే ముందు స్పష్టత కోసం ఒక ప్రశ్న అడగండి",
    situation: {
      en: "Someone explains a viewpoint or problem that sounds unclear or different from yours.",
      te: "ఎవరైనా మీ అభిప్రాయానికి భిన్నమైన విషయం లేదా అస్పష్టమైన సమస్యను చెబుతున్నప్పుడు."
    },
    explanation: {
      en: "Instead of assuming or interrupting, ask a gentle clarifying question like 'Can you tell me a bit more about what you meant?'",
      te: "వెంటనే ఊహించుకోవడం లేదా మధ్యలో ఆపడం మాని, 'మీరు ఆ మాటతో ఏ ఉద్దేశంతో చెప్పారో కొంచెం వివరిస్తారా?' అని ప్రశాంతంగా అడగండి."
    },
    steps: {
      en: [
        "Let the speaker finish their complete thought.",
        "Summarize what you heard in one short line.",
        "Ask one calm clarifying question.",
        "Respond thoughtfully only after understanding their view."
      ],
      te: [
        "మాట్లాడేవారు పూర్తిగా చెప్పేవరకు ఓర్పుగా వినండి.",
        "మీరు విన్నదాన్ని ఒక చిన్న వాక్యంలో క్లుప్తంగా చెప్పండి.",
        "స్పష్టత కోసం ఒక ప్రశాంతమైన ప్రశ్న అడగండి.",
        "వారి కోణం అర్థమైన తర్వాతే మీ అభిప్రాయం చెప్పండి."
      ]
    },
    motivation: {
      en: "Deep understanding! Clarifying questions prevent misunderstandings effortlessly.",
      te: "శభాష్! స్పష్టత కోరే ప్రశ్నలు అపోహలను చాలా సులభంగా తొలగిస్తాయి."
    }
  },
  {
    id: "ch-body-1",
    category: "Body Language",
    title: "Practice Open Posture & Gentle Eye Contact",
    teTitle: "ఆత్మవిశ్వాస భంగిమ & మృదువైన కంటి చూపు అభ్యాసం",
    situation: {
      en: "Greeting someone, joining a meeting, or walking into a classroom or office.",
      te: "ఎవరినైనా పలకరించేటప్పుడు, మీటింగ్‌లో చేరేటప్పుడు లేదా కొత్త గదిలోకి అడుగుపెడుతున్నప్పుడు."
    },
    explanation: {
      en: "Roll your shoulders back comfortably, keep hands relaxed and visible, and offer natural 3-second eye contact with a warm smile.",
      te: "భుజాలను ప్రశాంతంగా వెనుకకు ఉంచి, చేతులను సహజంగా ఉంచుతూ, మృదువైన చిరునవ్వుతో కళ్ళలోకి చూసి మాట్లాడండి."
    },
    steps: {
      en: [
        "Relax your neck and straighten your spine gently without stiffness.",
        "Uncross your arms so your posture looks open and welcoming.",
        "Hold comfortable eye contact while greeting someone (avoid staring).",
        "Keep hand gestures natural when explaining a point."
      ],
      te: [
        "మెడను సడలించి, వెన్నును బిగువు లేకుండా నిటారుగా ఉంచండి.",
        "చేతులను కట్టుకోకుండా సహజంగా, స్నేహపూర్వకంగా ఉంచండి.",
        "పలకరించేటప్పుడు అసౌకర్యం కలగకుండా మృదువుగా కళ్ళలోకి చూడండి.",
        "విషయాన్ని వివరించేటప్పుడు చేతులతో సహజమైన హావభావాలు చూపించండి."
      ]
    },
    motivation: {
      en: "Graceful presence! Calm posture helps both you and others feel comfortable.",
      te: "చాలా బాగుంది! ప్రశాంతమైన శరీర భంగిమ మీకు మరియు ఎదుటివారికి నమ్మకాన్ని ఇస్తుంది."
    }
  },
  {
    id: "ch-lead-1",
    category: "Leadership & Decisions",
    title: "Plan One Shared Goal & Take Ownership",
    teTitle: "ఒక పనిని స్పష్టంగా ప్లాన్ చేసి బాధ్యత తీసుకోండి",
    situation: {
      en: "A small personal project, family responsibility, or team task feels disorganized.",
      te: "వ్యక్తిగత పని, కుటుంబ బాధ్యత లేదా బృందం పని క్రమపద్ధతిలో లేనట్లు అనిపించినప్పుడు."
    },
    explanation: {
      en: "Break one upcoming task into 3 clear steps, assign a realistic time, and take full ownership of your part.",
      te: "చేయాల్సిన ఒక పనిని 3 స్పష్టమైన దశలుగా విభజించి, సమయాన్ని నిర్ణయించి, మీ వంతు బాధ్యతను పూర్తి చేయండి."
    },
    steps: {
      en: [
        "Write down the clear end goal in one sentence.",
        "List the next 3 practical action steps.",
        "Check if anyone else needs clear, kind communication on timing.",
        "Complete Step 1 today and take responsibility without blaming delays."
      ],
      te: [
        "పూర్తి చేయాల్సిన లక్ష్యాన్ని ఒక వాక్యంలో స్పష్టంగా రాయండి.",
        "తదుపరి 3 ఆచరణాత్మక దశలను జాబితా చేయండి.",
        "ఇతరులతో సమన్వయం అవసరమైతే ముందుగానే స్పష్టంగా మాట్లాడండి.",
        "ఈ రోజే మొదటి దశను పూర్తి చేసి పూర్తి బాధ్యత తీసుకోండి."
      ]
    },
    motivation: {
      en: "True leadership! Clarity, fairness, and ownership lift the entire team.",
      te: "అద్భుతమైన నాయకత్వం! స్పష్టత మరియు బాధ్యతతో కూడిన నిర్ణయాలు మంచి ఫలితాలను ఇస్తాయి."
    }
  }
];

function getDailyChallengeForDate(dateKey) {
  const assignedMap = appState.dailyChallenges.assignedByDate || {};
  if (assignedMap[dateKey]) {
    const existing = DAILY_CHALLENGES.find((c) => c.id === assignedMap[dateKey]);
    if (existing) return existing;
  }

  // Deterministic rotation based on local calendar date so a new day picks a fresh challenge
  const parts = dateKey.split("-").map(Number);
  const daySeed = (parts[0] || 2026) * 372 + (parts[1] || 1) * 31 + (parts[2] || 1);
  const chosen = DAILY_CHALLENGES[daySeed % DAILY_CHALLENGES.length];
  assignedMap[dateKey] = chosen.id;
  appState.dailyChallenges.assignedByDate = assignedMap;
  saveState();
  return chosen;
}

function isChallengeCompletedOnDate(dateKey) {
  return (appState.dailyChallenges.history || []).some((entry) => entry.dateKey === dateKey);
}

function syncAchievementDates() {
  if (!appState.achievementDates || typeof appState.achievementDates !== "object") {
    appState.achievementDates = {};
  }
  let changed = false;
  const nowIso = new Date().toISOString();
  ACHIEVEMENTS.forEach((badge) => {
    if (badge.check(appState) && !appState.achievementDates[badge.id]) {
      appState.achievementDates[badge.id] = nowIso;
      changed = true;
    }
  });
  if (changed) saveState();
}

function getUnlockedAchievements() {
  syncAchievementDates();
  return ACHIEVEMENTS.filter((badge) => badge.check(appState));
}

const ROADMAP_STAGES = [
  {
    id: "stage-1",
    level: "beginner",
    titleKey: "rmStage1Title",
    subKey: "rmStage1Sub",
    certTitleKey: "gjCertStage1",
    chapterIds: ["overthinking", "negative-thinking", "fear", "stress", "anger"]
  },
  {
    id: "stage-2",
    level: "intermediate",
    titleKey: "rmStage2Title",
    subKey: "rmStage2Sub",
    certTitleKey: "gjCertStage2",
    chapterIds: ["confidence", "emotional-intelligence", "mindfulness", "discipline", "mind-transformation"]
  },
  {
    id: "stage-3",
    level: "mastery",
    titleKey: "rmStage3Title",
    subKey: "rmStage3Sub",
    certTitleKey: "gjCertStage3",
    chapterIds: [
      "speaking-skills",
      "communication-skills",
      "social-skills",
      "listening-skills",
      "body-language",
      "leadership-decision-making"
    ]
  }
];

function getNextRecommendedChapter() {
  return CHAPTERS.find((c) => !appState.completedChapters.includes(c.id)) || null;
}

const GUIDED_MINDFULNESS_SCRIPTS = [
  {
    id: "gm-1",
    enTitle: "2-Minute Shoulder & Breath Unwind",
    teTitle: "2-నిమిషాల భుజాల & శ్వాస ప్రశాంతత",
    enSteps: [
      "Sit comfortably with both feet resting gently on the floor.",
      "Let your shoulders drop half an inch away from your ears.",
      "Breathe in smoothly for 4 counts, and let the exhale last 5 or 6 slow counts.",
      "Notice any passing worry like a cloud drifting across a wide sky—no need to chase it.",
      "Before standing up, name one small, kind thing you can do next."
    ],
    teSteps: [
      "రెండు పాదాలను నేలపై ప్రశాంతంగా ఉంచి సౌకర్యవంతంగా కూర్చోండి.",
      "మీ భుజాలను బరువు లేకుండా నెమ్మదిగా కిందికి సడలించండి.",
      "4 అంకెల పాటు మృదువుగా శ్వాస లోపలికి తీసుకుని, 5 లేదా 6 అంకెల పాటు నెమ్మదిగా బయటకు వదలండి.",
      "మనస్సులో వచ్చే ఆందోళనను ఆకాశంలో వెళ్లే మేఘంలా గమనించి వదిలేయండి.",
      "లేచే ముందు, మీరు చేయగల ఒక చిన్న మంచి పనిని మనస్సులో నిర్ణయించుకోండి."
    ]
  },
  {
    id: "gm-2",
    enTitle: "Mindful Listening & Clarity Reset",
    teTitle: "ప్రస్తుత క్షణపు శ్రద్ధ & స్పష్టత అభ్యాసం",
    enSteps: [
      "Close distracting tabs or silence notifications for the next 90 seconds.",
      "Listen for three soft sounds near or far without labeling them good or bad.",
      "Feel the steady weight of your hands resting comfortably.",
      "Say silently: 'I only need to handle this one step right now.'"
    ],
    teSteps: [
      "రాబోయే 90 సెకన్ల పాటు అంతరాయం కలిగించే నోటిఫికేషన్లను పక్కన పెట్టండి.",
      "మంచి చెడు అనే తీర్పు లేకుండా మీ చుట్టూ వినిపిస్తున్న మూడు చిన్న శబ్దాలను గమనించండి.",
      "మీ చేతులపై ప్రశాంతమైన స్పర్శను మరియు శరీర స్థిరత్వాన్ని అనుభూతి చెందండి.",
      "మనస్సులో ఇలా అనుకోండి: 'ప్రస్తుతం నేను ఈ ఒక్క అడుగును ప్రశాంతంగా పూర్తి చేస్తే చాలు.'"
    ]
  }
];

const REVISION_QUIZ_ITEMS = [
  {
    chapterId: "overthinking",
    qEn: "When a worry loops without new information, what shifts you from overthinking to problem-solving?",
    qTe: "కొత్త సమాచారం లేకుండా ఒకే ఆలోచన మళ్ళీ మళ్ళీ తిరుగుతున్నప్పుడు మిమ్మల్ని సమస్య పరిష్కారం వైపు మళ్ళించేది ఏది?",
    optionsEn: [
      "Keep replaying every detail until you feel completely certain",
      "Pick one small 5-minute action inside your control",
      "Guess what others might be thinking about you"
    ],
    optionsTe: [
      "పూర్తిగా ఖచ్చితత్వం వచ్చే వరకు ప్రతి విషయాన్ని మళ్ళీ మళ్ళీ ఆలోచించడం",
      "మీ నియంత్రణలో ఉన్న ఒక చిన్న 5 నిమిషాల పనిని ప్రారంభించడం",
      "ఇతరులు మీ గురించి ఏమనుకుంటున్నారో ఊహించడం"
    ],
    correctIdx: 1,
    aEn: "Pick one small 5-minute action inside your control instead of repeating 'What if?' thoughts.",
    aTe: "'అలా జరిగితే ఏంటి?' అని ఊహించుకోవడానికి బదులు మీ నియంత్రణలో ఉన్న 5 నిమిషాల చిన్న పనిని ప్రారంభించడం."
  },
  {
    chapterId: "negative-thinking",
    qEn: "When a harsh self-critical thought appears after a mistake, what is a balanced reframe?",
    qTe: "ఒక పొరపాటు జరిగిన తర్వాత మిమ్మల్ని మీరు తక్కువ చేసుకునే ఆలోచన వస్తే సమతుల్య ఆలోచన ఏది?",
    optionsEn: [
      "Making one mistake means I am bad at everything",
      "One mistake points to one skill I can practice next time",
      "Compare my worst moment with everyone else's success"
    ],
    optionsTe: [
      "ఒక్క తప్పు చేశాను కాబట్టి నేను దేనికీ పనికిరాను",
      "ఒక తప్పు తదుపరిసారి నేను మెరుగుపరచుకోవాల్సిన ఒక నైపుణ్యాన్ని చూపుతుంది",
      "నా కష్టాన్ని ఇతరుల విజయాలతో పోల్చుకోవడం"
    ],
    correctIdx: 1,
    aEn: "Separate a single event from your whole identity: notice the facts and name one practical lesson.",
    aTe: "ఒక్క సంఘటనతో మీ మొత్తం సామర్థ్యాన్ని కొలవకుండా, వాస్తవాన్ని గమనించి దాని నుండి ఒక పాఠాన్ని నేర్చుకోండి."
  },
  {
    chapterId: "fear",
    qEn: "How can you reduce nervous hesitation before a new challenge safely?",
    qTe: "కొత్త పని ముందు కలిగే భయాన్ని మరియు సంకోచాన్ని సురక్షితంగా ఎలా తగ్గించుకోవచ్చు?",
    optionsEn: [
      "Wait until all nervousness disappears before trying",
      "Break the task into one tiny, safe 5-minute first step",
      "Avoid thinking about the goal altogether"
    ],
    optionsTe: [
      "భయం పూర్తిగా పోయే వరకు ప్రయత్నించకుండా వేచి ఉండటం",
      "ఆ పనిని ఒక చిన్న, సురక్షితమైన 5 నిమిషాల మొదటి అడుగుగా విభజించడం",
      "ఆ లక్ష్యం గురించి అసలు ఆలోచించకుండా మానేయడం"
    ],
    correctIdx: 1,
    aEn: "Small, safe action teaches your brain that you can move forward steadily even with mild butterflies.",
    aTe: "చిన్న, సురక్షితమైన అడుగు వేయడం ద్వారా కొద్దిపాటి ఆందోళన ఉన్నా ముందుకు వెళ్ళగలమనే నమ్మకం మనస్సుకు కలుగుతుంది."
  },
  {
    chapterId: "stress",
    qEn: "During a busy afternoon when your shoulders feel tense, what gives a quick physical reset?",
    qTe: "పని ఒత్తిడితో భుజాలు బిగుతుగా అనిపించినప్పుడు శరీరానికి తక్షణ విశ్రాంతినిచ్చేది ఏది?",
    optionsEn: [
      "Drop your shoulders, take 4 slow breaths, and drink water",
      "Skip breaks and scroll social feeds faster",
      "Rush through three tasks at the same time"
    ],
    optionsTe: [
      "భుజాలను సడలించి, 4 నెమ్మదైన శ్వాసలు తీసుకుని కొద్దిగా నీరు త్రాగడం",
      "విరామం తీసుకోకుండా ఫోన్ వేగంగా చూడటం",
      "ఒకేసారి మూడు పనులు తొందరగా చేయడం"
    ],
    correctIdx: 0,
    aEn: "Simple physical signals—unclenched shoulders, gentle exhales, and hydration—help calm stress quickly.",
    aTe: "భుజాలను సడలించడం, మృదువైన శ్వాస మరియు నీరు త్రాగడం వంటి చిన్న శారీరక సంకేతాలు ఒత్తిడిని త్వరగా తగ్గిస్తాయి."
  },
  {
    chapterId: "anger",
    qEn: "What does a 60-second calm pause help protect during a heated moment?",
    qTe: "కోపం వచ్చిన క్షణంలో 60 సెకన్ల ప్రశాంత విరామం దేనిని కాపాడుతుంది?",
    optionsEn: [
      "Winning an argument by raising your voice quickly",
      "Space to settle so you can respond with respectful 'I' statements",
      "Ignoring the issue forever without speaking"
    ],
    optionsTe: [
      "గొంతు పెంచి వెంటనే వాదనలో గెలవడం",
      "మనస్సు కుదుటపడి గౌరవప్రదమైన 'నేను' వాక్యాలతో మాట్లాడే అవకాశం",
      "ఆ సమస్య గురించి ఎప్పుడూ మాట్లాడకుండా దాచేయడం"
    ],
    correctIdx: 1,
    aEn: "It gives your nervous system space to settle so you can use respectful 'I' statements and protect trust.",
    aTe: "మనస్సు స్థిమితపడే సమయాన్ని ఇచ్చి, గౌరవప్రదమైన 'నేను' వాక్యాలతో మాట్లాడి నమ్మకాన్ని మరియు మనశ్శాంతిని కాపాడుతుంది."
  },
  {
    chapterId: "confidence",
    qEn: "What builds steady everyday self-confidence most reliably?",
    qTe: "రోజువారీ ఆత్మవిశ్వాసాన్ని స్థిరంగా పెంచే అత్యంత నమ్మకమైన అలవాటు ఏది?",
    optionsEn: [
      "Waiting for constant praise from everyone around you",
      "Keeping small realistic promises to yourself and noting daily effort",
      "Pretending you never feel unsure"
    ],
    optionsTe: [
      "చుట్టుపక్కల అందరి ప్రశంసల కోసం వేచి ఉండటం",
      "మీకు మీరు చేసుకున్న చిన్న వాగ్దానాలను నిలబెట్టుకుంటూ రోజువారీ ప్రయత్నాన్ని గుర్తించడం",
      "ఎప్పుడూ సందేహం లేనట్లు నటించడం"
    ],
    correctIdx: 1,
    aEn: "Quiet confidence grows from real evidence—small daily wins, honest preparation, and learning from effort.",
    aTe: "చిన్న రోజువారీ విజయాలు, నిజాయితీ సాధన మరియు ప్రయత్నాల నుండి నేర్చుకోవడం ద్వారా నిజమైన ఆత్మవిశ్వాసం పెరుగుతుంది."
  },
  {
    chapterId: "emotional-intelligence",
    qEn: "When a friend feels overwhelmed by a deadline, which reply shows emotional intelligence?",
    qTe: "ఒక స్నేహితుడు పని భారంతో ఒత్తిడికి గురవుతున్నప్పుడు భావోద్వేగ మేధస్సును చూపే సమాధానం ఏది?",
    optionsEn: [
      "\"That sounds heavy—which part can we look at together first?\"",
      "\"It's easy, just finish it faster.\"",
      "\"Wait until you hear how stressed I am!\""
    ],
    optionsTe: [
      "\"చాలా భారంగా అనిపిస్తున్నట్లుంది—మొదట ఏ భాగాన్ని కలిసి చూద్దాం?\"",
      "\"ఇది చాలా సులభం, త్వరగా పూర్తి చేసేయ్.\"",
      "\"నాకు ఎంత ఒత్తిడి ఉందో తెలిస్తే నువ్వు ఆశ్చర్యపోతావు!\""
    ],
    correctIdx: 0,
    aEn: "Validating the other person's feeling before jumping in creates trust and calm collaboration.",
    aTe: "సలహా ఇచ్చే ముందు ఎదుటివారి భావనను అర్థం చేసుకుని గౌరవించడం నమ్మకాన్ని మరియు సహకారాన్ని పెంచుతుంది."
  },
  {
    chapterId: "mindfulness",
    qEn: "What is the purpose of the 5-4-3-2-1 grounding practice?",
    qTe: "5-4-3-2-1 గ్రౌండింగ్ అభ్యాసం యొక్క ముఖ్య ఉద్దేశ్యం ఏమిటి?",
    optionsEn: [
      "Gently return your attention to the present moment using your five senses",
      "Stop all thoughts completely forever",
      "Finish chores faster while multitasking"
    ],
    optionsTe: [
      "ఐదు ఇంద్రియాల ద్వారా మీ దృష్టిని ప్రస్తుత క్షణంలోకి ప్రశాంతంగా తీసుకురావడం",
      "అన్ని ఆలోచనలను పూర్తిగా ఆపివేయడం",
      "ఒకేసారి అనేక పనులను వేగంగా చేయడం"
    ],
    correctIdx: 0,
    aEn: "Noticing sight, touch, sound, scent, and gratitude anchors scattered thoughts back into the present.",
    aTe: "చూపు, స్పర్శ, శబ్దం, వాసన మరియు కృతజ్ఞతలను గమనించడం చెదిరిన మనస్సును ప్రస్తుత క్షణంలో స్థిరపరుస్తుంది."
  },
  {
    chapterId: "discipline",
    qEn: "Why do 10–25 minute single-task focus sprints work better than intense all-night plans?",
    qTe: "రాత్రంతా కష్టపడే ప్రణాళికల కంటే 10–25 నిమిషాల ఏకాగ్రత విరామాలు ఎందుకు బాగా పనిచేస్తాయి?",
    optionsEn: [
      "Small consistent focus blocks lower starting friction and build sustainable habits",
      "Short blocks require zero planning",
      "Because focus only matters once a week"
    ],
    optionsTe: [
      "చిన్న, క్రమమైన ఏకాగ్రత సమయాలు పనిని ప్రారంభించే బరువును తగ్గించి స్థిరమైన అలవాటును నిర్మిస్తాయి",
      "చిన్న సమయాలకు ప్రణాళిక అవసరం లేదు కాబట్టి",
      "ఏకాగ్రత వారానికి ఒక్కసారి మాత్రమే అవసరం కాబట్టి"
    ],
    correctIdx: 0,
    aEn: "Consistency beats rare bursts of willpower—muting distractions for 15 calm minutes moves real work forward.",
    aTe: "అప్పుడప్పుడు చేసే కఠిన ప్రయత్నాల కంటే ప్రతిరోజూ 15 నిమిషాలు అంతరాయాలు లేకుండా పనిచేయడం మంచి ఫలితాలిస్తుంది."
  },
  {
    chapterId: "mind-transformation",
    qEn: "How do morning, afternoon, and evening anchors support long-term growth?",
    qTe: "ఉదయం, మధ్యాహ్నం మరియు రాత్రి ఆధార అలవాట్లు దీర్ఘకాలిక వికాసానికి ఎలా సహాయపడతాయి?",
    optionsEn: [
      "They turn positive intentions into predictable daily rhythms and weekly review check-ins",
      "They force you to follow a rigid schedule with no flexibility",
      "They replace personal reflection with perfectionism"
    ],
    optionsTe: [
      "అవి మంచి ఆలోచనలను రోజువారీ అలవాట్లుగా మరియు వారపు సమీక్షలుగా మారుస్తాయి",
      "ఎలాంటి మార్పు లేకుండా కఠినమైన నియమాలను బలవంతంగా రుద్దుతాయి",
      "అవి పరిపూర్ణత కోసం ఒత్తిడి పెంచుతాయి"
    ],
    correctIdx: 0,
    aEn: "Simple daily anchors plus honest weekly reflection turn lessons into lasting habits.",
    aTe: "సాధారణ రోజువారీ అలవాట్లు మరియు నిజాయితీ వారపు సమీక్షలు నేర్చుకున్న పాఠాలను శాశ్వత మార్పుగా మారుస్తాయి."
  },
  {
    chapterId: "speaking-skills",
    qEn: "Instead of filling gaps with 'um' or 'uh' while speaking, what builds natural confidence?",
    qTe: "మాట్లాడేటప్పుడు 'అంటే...', 'ఉమ్...' అని తడబడటానికి బదులు ఆత్మవిశ్వాసాన్ని చూపించే అలవాటు ఏది?",
    optionsEn: [
      "Speak twice as fast so nobody notices pauses",
      "Pause silently for 1 full second, breathe gently, and continue calmly",
      "Avoid speaking unless you memorize every word"
    ],
    optionsTe: [
      "విరామాలు తెలియకుండా రెండింతలు వేగంగా మాట్లాడటం",
      "ఒక్క సెకను మౌనంగా ఆగి, మృదువుగా శ్వాస తీసుకుని నిదానంగా కొనసాగించడం",
      "ప్రతి పదం కంఠస్థం వచ్చే వరకు అసలు మాట్లాడకపోవడం"
    ],
    correctIdx: 1,
    aEn: "Pause silently for 1 full second, breathe gently, and continue at a 15% calmer pace.",
    aTe: "ఒక్క సెకను మౌనంగా ఆగి, మృదువుగా శ్వాస తీసుకుని కొంచెం నిదానమైన వేగంతో కొనసాగించడం."
  },
  {
    chapterId: "communication-skills",
    qEn: "What is the 'Answer + Add + Ask' formula for keeping a conversation flowing naturally?",
    qTe: "సంభాషణ సహజంగా కొనసాగడానికి ఉపయోగపడే 'సమాధానం + జోడింపు + ప్రశ్న' పద్ధతి అంటే ఏమిటి?",
    optionsEn: [
      "Answer briefly, add one friendly detail, and ask an open-ended question",
      "Give a one-word reply and check your phone",
      "Talk only about yourself without asking questions"
    ],
    optionsTe: [
      "క్లుప్తంగా సమాధానం చెప్పి, ఒక చిన్న వివరం జోడించి, మళ్ళీ ఆసక్తికరమైన ప్రశ్న అడగడం",
      "ఒకే పదంలో సమాధానం చెప్పి ఫోన్ చూడటం",
      "ప్రశ్నలు అడగకుండా మీ గురించే మాట్లాడుతూ ఉండటం"
    ],
    correctIdx: 0,
    aEn: "Answer briefly, add one friendly personal detail, and ask an open-ended question ('How', 'What', 'Which').",
    aTe: "క్లుప్తంగా సమాధానం చెప్పి, ఒక చిన్న వివరం జోడించి, తిరిగి 'ఎలా' లేదా 'ఏమిటి' అనే ఆసక్తికరమైన ప్రశ్న అడగడం."
  },
  {
    chapterId: "social-skills",
    qEn: "What keeps conversations with strangers both friendly and safe?",
    qTe: "కొత్తవారితో మాట్లాడేటప్పుడు స్నేహపూర్వకంగా ఉంటూనే సురక్షితంగా ఉండటానికి ఏది సహాయపడుతుంది?",
    optionsEn: [
      "Keep topics light and public while politely protecting private personal details",
      "Share your home address and passwords to build instant trust",
      "Speak harshly to anyone you do not know"
    ],
    optionsTe: [
      "సాధారణ విషయాలు మర్యాదగా మాట్లాడుతూనే వ్యక్తిగత వివరాలను సురక్షితంగా దాచుకోవడం",
      "నమ్మకం కోసం ఇంటి చిరునామా మరియు పాస్‌వర్డ్‌లు చెప్పడం",
      "తెలియని వారితో ఎల్లప్పుడూ కఠినంగా మాట్లాడటం"
    ],
    correctIdx: 0,
    aEn: "Warm manners paired with clear personal boundaries keep social interactions respectful and safe.",
    aTe: "మర్యాదపూర్వక ప్రవర్తనతో పాటు వ్యక్తిగత సరిహద్దులను పాటించడం సామాజిక సంబంధాలను సురక్షితంగా ఉంచుతుంది."
  },
  {
    chapterId: "listening-skills",
    qEn: "If instructions feel unclear during a conversation, what shows active listening?",
    qTe: "మాట్లాడుతున్నప్పుడు సూచనలు అస్పష్టంగా అనిపిస్తే శ్రద్ధగా వింటున్నట్లు చూపే ఉత్తమ విధానం ఏది?",
    optionsEn: [
      "Interrupt immediately and say they explained it poorly",
      "Listen fully, paraphrase what you heard, and ask a polite clarifying question",
      "Stay silent and guess what they meant later"
    ],
    optionsTe: [
      "మధ్యలోనే ఆపి సరిగ్గా చెప్పలేదని అనడం",
      "పూర్తిగా విని, మీకు అర్థమైనది క్లుప్తంగా చెప్పి, మర్యాదగా స్పష్టత కోసం అడగడం",
      "సందేహం ఉన్నా మౌనంగా ఉండి తర్వాత ఊహించుకోవడం"
    ],
    correctIdx: 1,
    aEn: "Paraphrasing and asking one calm clarifying question prevents misunderstandings and shows genuine respect.",
    aTe: "అర్థమైన విషయాన్ని తిరిగి ప్రస్తావించి స్పష్టత అడగడం వల్ల అపోహలు తగ్గుతాయి మరియు గౌరవం కనిపిస్తుంది."
  },
  {
    chapterId: "body-language",
    qEn: "Which posture cues naturally signal calm, respectful confidence?",
    qTe: "ప్రశాంతమైన మరియు గౌరవప్రదమైన ఆత్మవిశ్వాసాన్ని సహజంగా చూపే శరీర భంగిమ ఏది?",
    optionsEn: [
      "Tall relaxed spine, uncrossed open arms, gentle eye contact, and one calm breath",
      "Rigid staring without blinking and tightly crossed arms",
      "Slouching quickly while looking down at the floor"
    ],
    optionsTe: [
      "సరళమైన నిటారైన భుజాలు, తెరిచిన చేతులు, సౌమ్యమైన కంటి చూపు మరియు ప్రశాంత శ్వాస",
      "కనురెప్ప వేయకుండా కఠినంగా చూడటం మరియు చేతులు కట్టుకోవడం",
      "నేల వైపు చూస్తూ వంగిపోయిన భంగిమలో ఉండటం"
    ],
    correctIdx: 0,
    aEn: "Relaxed upright posture and gentle 3-second eye contact help both you and the listener feel at ease.",
    aTe: "నిటారుగా, సౌకర్యంగా నిలబడటం మరియు సౌమ్యమైన కంటి చూపు మీకూ ఎదుటివారికి ప్రశాంతతను కలిగిస్తాయి."
  },
  {
    chapterId: "leadership-decision-making",
    qEn: "What defines everyday responsible leadership even without a formal title?",
    qTe: "పెద్ద పదవి లేకపోయినా నిజమైన రోజువారీ నాయకత్వాన్ని సూచించే లక్షణాలు ఏవి?",
    optionsEn: [
      "Blaming others when plans go wrong",
      "Taking ownership, gathering facts, planning clearly, and supporting teammates",
      "Making rushed choices alone without listening"
    ],
    optionsTe: [
      "పనులు సరిగ్గా జరగనప్పుడు ఇతరులను నిందించడం",
      "బాధ్యత తీసుకోవడం, వాస్తవాలను పరిశీలించి ప్రణాళిక వేయడం మరియు బృందానికి అండగా నిలవడం",
      "ఎవరి మాట వినకుండా ఒంటరిగా తొందరపాటు నిర్ణయాలు తీసుకోవడం"
    ],
    correctIdx: 1,
    aEn: "Taking ownership without blame, gathering key facts before deciding, planning clearly, and supporting teammates.",
    aTe: "నిందలు వేయకుండా బాధ్యత తీసుకోవడం, వాస్తవాలను పరిశీలించి నిర్ణయం తీసుకోవడం మరియు బృందానికి అండగా నిలవడం."
  }
];

/* ---------- 3. Educational Chapters (English & Telugu) ---------- */
const CHAPTERS = [
  {
    id: "overthinking",
    title: "Overthinking",
    teTitle: "అతిగా ఆలోచించడం",
    tag: "Mental Clarity",
    teTag: "మానసిక స్పష్టత",
    shortDesc: "Understand repetitive thought loops and shift toward practical action.",
    teShortDesc: "పునరావృత ఆలోచనల వలయాన్ని అర్థం చేసుకుని ఆచరణాత్మక అడుగుల వైపు మళ్లండి.",
    intro: {
      en: "Everyone thinks deeply at times, especially when making important decisions. However, when thinking turns into an endless loop of 'what ifs' and regrets without moving toward a solution, it becomes exhausting. Learning to recognize overthinking helps you save mental energy and regain peace.",
      te: "ముఖ్యమైన నిర్ణయాలు తీసుకునేటప్పుడు లోతుగా ఆలోచించడం సహజం. కానీ పరిష్కారం లేకుండా 'అలా జరిగితే ఏంటి?' లేదా గత తప్పులను పదేపదే తలుచుకుంటూ ఉంటే అది మనస్సును అలసిపోయేలా చేస్తుంది. అతిగా ఆలోచించడాన్ని గుర్తించడం ద్వారా మనం మనశ్శాంతిని తిరిగి పొందవచ్చు."
    },
    meaning: {
      en: "Overthinking means dwelling excessively on past mistakes (rumination) or worrying repeatedly about future possibilities (catastrophizing) instead of taking practical steps in the present.",
      te: "అతిగా ఆలోచించడం అంటే గతంలో జరిగిన పొరపాట్ల గురించి పదేపదే బాధపడటం లేదా భవిష్యత్తులో ఏమవుతుందో అని అనవసరంగా భయపడుతూ ప్రస్తుత క్షణంలో చర్య తీసుకోలేకపోవడం."
    },
    situations: {
      en: [
        "Replaying a 2-minute conversation in your head for hours.",
        "Delaying a simple email or decision out of fear of making a small mistake.",
        "Lying awake at night imagining worst-case scenarios for tomorrow.",
        "Checking messages repeatedly and guessing what someone else might be thinking."
      ],
      te: [
        "ఒక చిన్న సంభాషణను గంటల తరబడి మనస్సులో మళ్ళీ మళ్ళీ ఆలోచించడం.",
        "చిన్న తప్పు జరుగుతుందేమోనని సాధారణ నిర్ణయాన్ని కూడా వాయిదా వేయడం.",
        "రాత్రి నిద్రపోయే ముందు రేపు ఏదో చెడు జరుగుతుందని ఊహించుకోవడం.",
        "ఇతరులు మన గురించి ఏమనుకుంటున్నారో అని అతిగా ఊహించడం."
      ]
    },
    examples: {
      en: [
        "Example 1 (Work/Study): Instead of preparing for a presentation for 20 minutes, spending 2 hours worrying 'What if I forget a line?'",
        "Example 2 (Social): A friend replies 'Okay' instead of 'Sure!' and you spend all evening wondering if they are angry with you."
      ],
      te: [
        "ఉదాహరణ 1 (చదువు/పని): 20 నిమిషాలు ప్రసంగాన్ని ప్రాక్టీస్ చేయడానికి బదులు 'నేను మర్చిపోతే ఎలా?' అని 2 గంటలు ఆలోచిస్తూ కూర్చోవడం.",
        "ఉదాహరణ 2 (స్నేహం): స్నేహితుడు చిన్న మెసేజ్ పంపితే 'నాపై కోపంగా ఉన్నాడా?' అని సాయంత్రమంతా ఆందోళన పడటం."
      ]
    },
    comparison: {
      leftTitle: "Problem-Solving (Helpful)",
      leftPoints: [
        "Focuses on what can be changed right now.",
        "Asks: 'What is one small step I can take?'",
        "Leads to action, clarity, and relief."
      ],
      teLeftTitle: "సమస్య పరిష్కారం (ఉపయోగకరం)",
      teLeftPoints: [
        "ప్రస్తుతం మార్చగలిగిన దానిపై దృష్టి పెడుతుంది.",
        "'నేను ఇప్పుడు వేయగల చిన్న అడుగు ఏమిటి?' అని అడుగుతుంది.",
        "చర్య, స్పష్టత మరియు ఉపశమనానికి దారితీస్తుంది."
      ],
      rightTitle: "Repetitive Thinking (Overthinking)",
      rightPoints: [
        "Repeats the same worry without new information.",
        "Asks: 'Why did this happen?' or 'What if everything fails?'",
        "Leads to fatigue, hesitation, and stress."
      ],
      teRightTitle: "పునరావృత ఆలోచన (అతి ఆలోచన)",
      teRightPoints: [
        "కొత్త సమాచారం లేకుండా అదే ఆందోళనను తిప్పుతూ ఉంటుంది.",
        "'ఎందుకు ఇలా జరిగింది?' లేదా 'అంతా విఫలమైతే ఎలా?' అని అడుగుతుంది.",
        "అలసట, సంకోచం మరియు ఒత్తిడికి దారితీస్తుంది."
      ],
      teNote: "సమస్య పరిష్కారం అనేది 'నేను ఇప్పుడు ఏం చేయగలను?' అనే చర్యపై దృష్టి పెడుతుంది. అతిగా ఆలోచించడం మాత్రం 'ఎందుకు ఇలా జరిగింది?' అని ఒకే విషయాన్ని తిప్పుతూ ఉంటుంది."
    },
    techniques: {
      en: [
        "Why People Overthink: Usually our brain tries to protect us from uncertainty or embarrassment, but gets stuck in overdrive.",
        "Brain Dump: Write every swirling thought onto paper for 3 minutes to get it out of your head.",
        "The 5-Minute Action Rule: Choose one tiny step you can do in 5 minutes instead of trying to plan the whole month.",
        "Scheduled Worry Time: Tell yourself, 'I will think about this at 5:00 PM for 10 minutes,' then return to your current task.",
        "Pattern Check: Label the thought silently ('This is a repeating worry, not a fact')."
      ],
      te: [
        "కారణం: అనిశ్చితి నుండి మనల్ని రక్షించడానికి మెదడు అతిగా ఆలోచిస్తుంది, కానీ అది అలవాటుగా మారిపోతుంది.",
        "కాగితంపై రాయడం: మనస్సులో తిరుగుతున్న ఆలోచనలన్నింటినీ 3 నిమిషాలు కాగితంపై రాసి మనసును తేలికపరచండి.",
        "5 నిమిషాల నియమం: మొత్తం భవిష్యత్తు గురించి ఆలోచించకుండా, ఇప్పుడు 5 నిమిషాల్లో చేయగల ఒక చిన్న పని చేయండి.",
        "ఆలోచనకు సమయం: 'దీని గురించి సాయంత్రం 5 గంటలకు 10 నిమిషాలు ఆలోచిస్తాను' అని చెప్పి ప్రస్తుత పనిలోకి రండి.",
        "ఆలోచనను గుర్తించడం: 'ఇది కేవలం పునరావృత ఆలోచన మాత్రమే, నిజం కాదు' అని గమనించండి."
      ]
    },
    dailyActivity: {
      en: "Take a sheet of paper or open the Journal. Draw two columns: 'In My Control' and 'Outside My Control'. Sort your top 3 worries into these two columns and take one small action on something in your control.",
      te: "ఒక కాగితం లేదా వ్యక్తిగత డైరీ తీసుకోండి. 'నా నియంత్రణలో ఉన్నవి' మరియు 'నా నియంత్రణలో లేనివి' అని రెండు భాగాలు చేసి, మీ 3 ఆలోచనలను విభజించి, నియంత్రణలో ఉన్న ఒకదానిపై చిన్న చర్య తీసుకోండి."
    },
    reflectionQuestions: {
      en: [
        "Am I solving a real problem right now, or just repeating the same worry?",
        "Will this situation still matter to me six months from now?",
        "What is one small, practical action I can complete in the next 10 minutes?"
      ],
      te: [
        "నేను ఇప్పుడు నిజమైన సమస్యను పరిష్కరిస్తున్నానా, లేక ఒకే ఆందోళనను మళ్ళీ మళ్ళీ తలుచుకుంటున్నానా?",
        "ఆరు నెలల తర్వాత కూడా ఈ విషయం ఇంత ముఖ్యంగా ఉంటుందా?",
        "రాబోయే 10 నిమిషాల్లో నేను చేయగల చిన్న, ఆచరణాత్మక పని ఏమిటి?"
      ]
    },
    takeaway: {
      en: "Action reduces anxiety far better than endless analysis. When you notice a thought loop, step out of your head and into one small real-world step.",
      te: "అనంతమైన ఆలోచనల కంటే చిన్న ఆచరణాత్మక అడుగు మనస్సును త్వరగా శాంతింపజేస్తుంది."
    }
  },
  {
    id: "negative-thinking",
    title: "Negative Thinking",
    teTitle: "ప్రతికూల ఆలోచనలు",
    tag: "Balanced Mind",
    teTag: "సమతుల్య మనసు",
    shortDesc: "Spot automatic negative thoughts and replace them with fair, evidence-based self-talk.",
    teShortDesc: "స్వయంచాలక ప్రతికూల ఆలోచనలను గుర్తించి, వాస్తవికమైన మరియు సమతుల్య ఆలోచనలతో మార్చుకోండి.",
    intro: {
      en: "Our minds often spot threats faster than good news. While caution helps us stay prepared, automatic negative self-talk slowly drains motivation and joy. You do not need fake positivity—you simply need fair, balanced thinking.",
      te: "మన మనస్సు మంచి విషయాల కంటే చెడు లేదా ప్రమాదాలను త్వరగా గమనిస్తుంది. జాగ్రత్తగా ఉండటం మంచిదే కానీ, నిరంతర ప్రతికూల ఆలోచనలు ఉత్సాహాన్ని తగ్గిస్తాయి. మనకు నకిలీ ఆశావాదం కాదు, వాస్తవికమైన మరియు సమతుల్య ఆలోచన అవసరం."
    },
    meaning: {
      en: "Negative thinking involves automatic, unfair mental habits—such as 'all-or-nothing' judgments or blaming yourself for everything—that distort reality.",
      te: "ప్రతికూల ఆలోచన అంటే వాస్తవాన్ని పూర్తిగా చూడకుండా 'నేను ఏదీ సరిగ్గా చేయలేను' లేదా 'అంతా నా వల్లే చెడిపోయింది' వంటి అతిశయోక్తి ఆలోచనలకు లోనవడం."
    },
    situations: {
      en: [
        "Making one small error and thinking 'I always ruin everything.'",
        "Receiving 9 compliments and 1 suggestion, then thinking only about the 1 suggestion.",
        "Assuming people don't like you without any real evidence.",
        "Expecting failure before even trying."
      ],
      te: [
        "ఒక చిన్న తప్పు చేసి 'నేను ఎప్పుడూ అంతా చెడగొడతాను' అని అనుకోవడం.",
        "9 మంది మెచ్చుకుని ఒకరు సలహా ఇస్తే ఆ ఒక్క దాని గురించే బాధపడటం.",
        "ఎలాంటి ఆధారం లేకుండానే ఇతరులకు మనం నచ్చడం లేదని ఊహించడం.",
        "ప్రయత్నం చేయకముందే ఓడిపోతామని అనుకోవడం."
      ]
    },
    examples: {
      en: [
        "Automatic Thought: 'I got a low score on this quiz, so I am not smart.'",
        "Balanced Self-Talk: 'I struggled with this chapter, which shows me which topic to practice next.'"
      ],
      te: [
        "స్వయంచాలక ఆలోచన: 'ఈ పరీక్షలో తక్కువ మార్కులు వచ్చాయి, నేను తెలివైనవాడిని కాదు.'",
        "సమతుల్య ఆలోచన: 'ఈ పాఠం నాకు కొంచెం కష్టంగా ఉంది; దీనిని మళ్ళీ ప్రాక్టీస్ చేస్తే మెరుగుపడతాను.'"
      ]
    },
    techniques: {
      en: [
        "Catch Automatic Thoughts: Notice extreme words like 'always', 'never', 'everyone', and 'nothing'.",
        "Evidence Check: Ask, 'What real facts support this thought, and what facts show another side?'",
        "Balanced Self-Talk: Replace harsh self-criticism with fair, helpful coaching.",
        "The Friend Test: Would you speak to a close friend the way you just spoke to yourself?",
        "Reframe Mistakes as Feedback: Treat errors as data for improvement, not verdicts."
      ],
      te: [
        "తీవ్ర పదాలను గమనించండి: 'ఎప్పుడూ', 'ఎప్పటికీ', 'ఎవరూ', 'ఏదీ' వంటి పదాలతో మొదలయ్యే ఆలోచనలను గుర్తించండి.",
        "ఆధారాలను పరిశీలించండి: 'ఈ ఆలోచనకు నిజమైన ఆధారాలు ఉన్నాయా? మరో కోణం ఏమిటి?' అని అడగండి.",
        "సమతుల్య స్వయం సంభాషణ: కఠినమైన విమర్శకు బదులు న్యాయమైన, సహాయకరమైన మాటలు చెప్పుకోండి.",
        "స్నేహితుడి పరీక్ష: మీ స్నేహితుడు ఇలాంటి పరిస్థితిలో ఉంటే మీరు అతనికి ఎలాంటి ధైర్యం చెబుతారు?",
        "తప్పులను సమాచారంగా చూడండి: పొరపాట్లు మనల్ని మెరుగుపర్చుకోవడానికి మార్గదర్శకాలు మాత్రమే."
      ]
    },
    dailyActivity: {
      en: "Write down one discouraging thought from today, list two realistic facts against it, and rewrite it as one balanced sentence.",
      te: "ఈ రోజు మీకు వచ్చిన ఒక నిరుత్సాహ ఆలోచనను రాసి, దానికి వ్యతిరేకంగా ఉన్న రెండు వాస్తవాలను గుర్తించి, దాన్ని సమతుల్య వాక్యంగా మార్చి రాయండి."
    },
    reflectionQuestions: {
      en: [
        "Which negative phrase do I repeat to myself most often?",
        "What evidence proves that this harsh thought is not the full truth?",
        "What is a kinder, more realistic way to describe my effort today?"
      ],
      te: [
        "నా గురించి నేను తరచుగా చెప్పుకునే ప్రతికూల మాట ఏమిటి?",
        "ఆ కఠిన ఆలోచన పూర్తి నిజం కాదని నిరూపించే వాస్తవాలు ఏమిటి?",
        "ఈ రోజు నా ప్రయత్నాన్ని మరింత న్యాయంగా, దయతో ఎలా వివరించగలను?"
      ]
    },
    takeaway: {
      en: "A thought is not a fact just because it feels loud. Fair, evidence-based self-talk builds steady resilience.",
      te: "ఒక ఆలోచన బలంగా అనిపించినంత మాత్రాన అది నిజం కాదు. వాస్తవ ఆధారిత ఆలోచన మనస్సును బలంగా ఉంచుతుంది."
    }
  },
  {
    id: "fear",
    title: "Fear Management",
    teTitle: "భయం నిర్వహణ",
    tag: "Courage & Calm",
    teTag: "ధైర్యం & ప్రశాంతత",
    shortDesc: "Handle uncertainty calmly and build courage in manageable steps.",
    teShortDesc: "అనిశ్చితిని ప్రశాంతంగా ఎదుర్కొని, చిన్న దశలలో ధైర్యాన్ని పెంచుకోండి.",
    intro: {
      en: "Fear is one of the oldest human emotions. It is meant to keep us safe from danger, yet in modern everyday life it often shows up before exams, interviews, public speaking, or new beginnings. Understanding fear allows us to walk forward safely instead of staying stuck.",
      te: "భయం అనేది మనిషిని ప్రమాదాల నుండి రక్షించడానికి ఉన్న సహజ భావోద్వేగం. కానీ నేటి జీవితంలో అది పరీక్షలు, ఇంటర్వ్యూలు లేదా కొత్త పనులు ప్రారంభించే ముందు ఎక్కువగా కనిపిస్తుంది. భయాన్ని అర్థం చేసుకుంటే మనం ఆగిపోకుండా ముందుకు సాగగలం."
    },
    meaning: {
      en: "Fear is a natural protective reaction to perceived danger or uncertainty. Fear management does not mean never feeling afraid; it means understanding the signal and moving ahead thoughtfully.",
      te: "భయం అంటే ప్రమాదం లేదా అనిశ్చితి అనిపించినప్పుడు మనస్సు చూపే రక్షణాత్మక ప్రతిస్పందన. భయం నిర్వహణ అంటే అస్సలు భయపడకపోవడం కాదు; భయం ఉన్నప్పటికీ ప్రశాంతంగా సరైన అడుగు వేయడం."
    },
    situations: {
      en: [
        "Feeling nervous before speaking in a classroom or team meeting.",
        "Avoiding a new opportunity because the outcome is uncertain.",
        "Hesitating to learn a new skill out of fear of looking inexperienced.",
        "Worrying about what others might say if you fail."
      ],
      te: [
        "తరగతిలో లేదా మీటింగ్‌లో మాట్లాడే ముందు కంగారు పడటం.",
        "ఫలితం ఎలా ఉంటుందో తెలియక కొత్త అవకాశాన్ని వదులుకోవడం.",
        "తెలియని కొత్త నైపుణ్యాన్ని నేర్చుకోవడానికి వెనుకాడటం.",
        "విఫలమైతే ఇతరులు ఏమనుకుంటారో అని భయపడటం."
      ]
    },
    examples: {
      en: [
        "Example 1: You avoid applying for a dream internship because you don't meet 100% of the skills listed.",
        "Example 2: You stay silent during discussions even though you have helpful ideas, afraid your voice might shake."
      ],
      te: [
        "ఉదాహరణ 1: అన్ని నైపుణ్యాలు 100% లేవని మంచి ఉద్యోగ లేదా ఇంటర్న్‌షిప్ అవకాశానికి దరఖాస్తు చేయకపోవడం.",
        "ఉదాహరణ 2: మంచి ఆలోచనలు ఉన్నప్పటికీ, గొంతు వణుకుతుందేమోనని చర్చలో మాట్లాడకపోవడం."
      ]
    },
    techniques: {
      en: [
        "Understand Uncertainty: Uncertainty means 'I don't know yet,' not 'Something bad is guaranteed.'",
        "The Ladder Step Method: Break a scary goal into 4 safe, tiny steps (e.g., speak for 10 seconds to 1 friend before a group).",
        "Separate Real Danger vs Discomfort: Feeling butterflies in your stomach is discomfort, not actual harm.",
        "Prepare & Practice: Good preparation lowers fear of the unknown.",
        "Self-Encouraging Reminder: 'I only need to take step one today.'"
      ],
      te: [
        "అనిశ్చితిని అర్థం చేసుకోండి: 'నాకు ఇంకా తెలియదు' అంటే 'చెడు జరుగుతుంది' అని అర్థం కాదు.",
        "మెట్ల పద్ధతి: పెద్ద భయాన్ని 4 చిన్న సురక్షిత దశలుగా విభజించి ఒక్కో అడుగు వేయండి.",
        "ప్రమాదం vs అసౌకర్యం: కడుపులో కంగారు రావడం కేవలం అసౌకర్యం మాత్రమే, నిజమైన ప్రమాదం కాదు.",
        "ముందస్తు సిద్ధత: చిన్న సాధన చేయడం ద్వారా తెలియని భయం తగ్గుతుంది.",
        "ధైర్య వాక్యం: 'ఈ రోజు నేను కేవలం మొదటి అడుగు మాత్రమే వేయాలి' అని గుర్తుంచుకోండి."
      ]
    },
    dailyActivity: {
      en: "Pick one small task you have been avoiding due to mild fear or hesitation. Break it into the smallest 5-minute step and complete just that first step today.",
      te: "కొద్దిపాటి భయం వల్ల మీరు వాయిదా వేస్తున్న ఒక చిన్న పనిని ఎంచుకోండి. దాన్ని 5 నిమిషాల్లో చేయగల చిన్న అడుగుగా మార్చి ఈ రోజే పూర్తి చేయండి."
    },
    reflectionQuestions: {
      en: [
        "What specifically am I afraid might happen, and how realistic is it?",
        "What is a safe, manageable first step I can take today?",
        "What did I learn from a past moment when I felt nervous and still succeeded?"
      ],
      te: [
        "నేను ఖచ్చితంగా దేనికి భయపడుతున్నాను? అది జరిగే అవకాశం నిజంగా ఎంత ఉంది?",
        "ఈ రోజు నేను తీసుకోగల సురక్షితమైన మొదటి చిన్న అడుగు ఏమిటి?",
        "గతంలో కంగారుపడినా నేను విజయం సాధించిన సందర్భం నుండి నేను ఏం నేర్చుకున్నాను?"
      ]
    },
    takeaway: {
      en: "Courage grows through small, safe practice. Each tiny step teaches your mind that you can handle uncertainty.",
      te: "చిన్నచిన్న సురక్షిత ప్రయత్నాల ద్వారానే ధైర్యం పెరుగుతుంది. మీరు అనిశ్చితిని ఎదుర్కోగలరని ప్రతి అడుగు నిరూపిస్తుంది."
    }
  },
  {
    id: "stress",
    title: "Stress Management",
    teTitle: "ఒత్తిడి నిర్వహణ",
    tag: "Energy & Balance",
    teTag: "శక్తి & సమతుల్యత",
    shortDesc: "Balance workload, healthy breaks, time priorities, and restful sleep.",
    teShortDesc: "పనిభారం, ఆరోగ్యకరమైన విరామాలు, ప్రాధాన్యతలు మరియు మంచి నిద్రను సమతుల్యం చేయండి.",
    intro: {
      en: "Short bursts of pressure can help us meet a deadline, but constant everyday stress wears down focus, mood, and energy. Stress management is about noticing early overload and building simple recovery habits into your day.",
      te: "చిన్నపాటి ఒత్తిడి పనిని సమయానికి పూర్తి చేయడానికి సహాయపడవచ్చు, కానీ నిరంతర ఒత్తిడి ఏకాగ్రతను, ఉత్సాహాన్ని మరియు ఆరోగ్యాన్ని దెబ్బతీస్తుంది. ఒత్తిడిని ముందుగానే గుర్తించి రోజువారీ విశ్రాంతి అలవాట్లను పాటించడం చాలా అవసరం."
    },
    meaning: {
      en: "Stress is the body and mind's response when demands feel heavier than our current energy, time, or resources.",
      te: "ఒత్తిడి అంటే మనకున్న సమయం లేదా శక్తి కంటే బాధ్యతలు, పనులు ఎక్కువగా ఉన్నాయని అనిపించినప్పుడు శరీరం మరియు మనస్సు చూపే ప్రతిస్పందన."
    },
    situations: {
      en: [
        "Juggling multiple deadlines, messages, and responsibilities at once.",
        "Skipping breaks and feeling mentally foggy by afternoon.",
        "Scrolling late at night and waking up already tired.",
        "Saying 'yes' to every extra request when your plate is full."
      ],
      te: [
        "ఒకేసారి అనేక పనులు, బాధ్యతలు మరియు మెసేజ్‌లను నిర్వహించాల్సి రావడం.",
        "విరామం తీసుకోకుండా పనిచేయడం వల్ల మధ్యాహ్నం అలసిపోవడం.",
        "రాత్రి ఆలస్యంగా ఫోన్ చూస్తూ నిద్రను తగ్గించుకోవడం.",
        "ఇప్పటికే పనులు ఎక్కువగా ఉన్నా అందరికీ 'సరే' అని చెప్పడం."
      ]
    },
    examples: {
      en: [
        "Example 1: Writing down 12 tasks for one day creates panic; picking 3 key priorities creates calm momentum.",
        "Example 2: Taking a 5-minute walk without your phone resets concentration far better than scrolling social media."
      ],
      te: [
        "ఉదాహరణ 1: ఒకే రోజు 12 పనులు రాసుకుంటే కంగారు వస్తుంది; ముఖ్యమైన 3 పనులు ఎంచుకుంటే ప్రశాంతంగా పూర్తవుతాయి.",
        "ఉదాహరణ 2: ఫోన్ లేకుండా 5 నిమిషాలు నడవడం వల్ల సోషల్ మీడియా చూసేకంటే ఎక్కువ విశ్రాంతి లభిస్తుంది."
      ]
    },
    techniques: {
      en: [
        "Stress Awareness Check: Rate your stress 1–10 at noon; if above 6, take a 3-minute reset.",
        "Healthy Breaks: Use 45–50 minutes of focused work followed by 5–10 minutes of stretching, water, and fresh air.",
        "Time Management (Top 3 Rule): Identify the 3 tasks that matter most today before opening messages.",
        "Gentle Relaxation: Relax your shoulders, unclench your jaw, and take 4 slow breaths.",
        "Sleep Habits: Keep a steady bedtime, dim bright screens 45 minutes before sleep, and write tomorrow's to-do list on paper."
      ],
      te: [
        "ఒత్తిడి పరిశీలన: మధ్యాహ్నం మీ ఒత్తిడి 1–10 లో ఎంత ఉందో గమనించండి; 6 కంటే ఎక్కువైతే 3 నిమిషాలు విశ్రాంతి తీసుకోండి.",
        "ఆరోగ్యకరమైన విరామాలు: 45–50 నిమిషాల పని తర్వాత 5–10 నిమిషాలు లేచి నడవడం, నీళ్ళు తాగడం చేయండి.",
        "సమయ నిర్వహణ (టాప్ 3 నియమం): ఉదయాన్నే అత్యంత ముఖ్యమైన 3 పనులను మాత్రమే ముందుగా పూర్తి చేయండి.",
        "శరీర విశ్రాంతి: భుజాలను సడలించి, 4 నెమ్మదైన శ్వాసలు తీసుకోండి.",
        "నిద్ర అలవాట్లు: రోజూ ఒకే సమయానికి నిద్రపోవడం, నిద్రకు 45 నిమిషాల ముందు ఫోన్ దూరంగా ఉంచడం అలవాటు చేసుకోండి."
      ]
    },
    dailyActivity: {
      en: "Take one intentional 10-minute screen-free break today—drink water, stretch your neck and shoulders, and look out at something distant.",
      te: "ఈ రోజు కనీసం 10 నిమిషాల పాటు ఫోన్/స్క్రీన్ లేకుండా విరామం తీసుకోండి—నీళ్ళు తాగి, భుజాలను సాగదీసి, బయట ప్రశాంతంగా చూడండి."
    },
    reflectionQuestions: {
      en: [
        "What is the biggest source of everyday stress in my current week?",
        "Which non-urgent task can I simplify, delay, or say no to?",
        "How does my energy change when I protect my sleep and short breaks?"
      ],
      te: [
        "ఈ వారం నాకు ఎక్కువ ఒత్తిడిని కలిగిస్తున్న ప్రధాన విషయం ఏమిటి?",
        "అత్యవసరం కాని ఏ పనిని నేను తగ్గించుకోవచ్చు లేదా వాయిదా వేయవచ్చు?",
        "నిద్రను, చిన్న విరామాలను పాటించినప్పుడు నా శక్తిలో ఎలాంటి మార్పు కనిపిస్తుంది?"
      ]
    },
    takeaway: {
      en: "Rest is not a reward you earn only after burning out—it is fuel that keeps your mind steady and clear.",
      te: "విశ్రాంతి అనేది పూర్తిగా అలసిపోయిన తర్వాత తీసుకునేది కాదు; అది మనస్సు స్పష్టంగా పనిచేయడానికి కావాల్సిన ఇంధనం."
    }
  },
  {
    id: "anger",
    title: "Anger Management",
    teTitle: "కోపం నిర్వహణ",
    tag: "Calm Response",
    teTag: "ప్రశాంత స్పందన",
    shortDesc: "Recognize triggers early, pause before reacting, and communicate calmly.",
    teShortDesc: "కోపానికి దారితీసే కారణాలను ముందే గుర్తించి, ఆగి, ప్రశాంతంగా మాట్లాడండి.",
    intro: {
      en: "Anger is a strong signal that tells us a boundary was crossed, something feels unfair, or we are overwhelmed. Feeling angry is completely normal—it is what we do in the next few seconds that shapes our relationships and peace of mind.",
      te: "కోపం అనేది మనకు అన్యాయం జరిగిందని లేదా మన హద్దులు దాటాయని సూచించే ఒక బలమైన భావోద్వేగం. కోపం రావడం సహజమే, కానీ ఆ తర్వాత కొన్ని క్షణాల్లో మనం ఎలా స్పందిస్తామన్నదే మన సంబంధాలను, మనశ్శాంతిని నిర్ణయిస్తుంది."
    },
    meaning: {
      en: "Anger management is the skill of noticing rising frustration early, creating a calm pause, and expressing feelings respectfully without hurting yourself or others.",
      te: "కోపం నిర్వహణ అంటే కోపం పెరుగుతున్నప్పుడే దాన్ని గమనించి, కాసేపు ఆగి, ఇతరులను గాయపరచకుండా మన భావాలను గౌరవంగా తెలియజేసే నైపుణ్యం."
    },
    situations: {
      en: [
        "Being interrupted or misunderstood during an important discussion.",
        "Traffic delays, slow technology, or unexpected schedule changes when already tired.",
        "Unmet expectations from family members, friends, or teammates.",
        "Feeling ignored or disrespected."
      ],
      te: [
        "ముఖ్యమైన చర్చలో మధ్యలో ఆపడం లేదా తప్పుగా అర్థం చేసుకోవడం.",
        "అలసిపోయినప్పుడు ట్రాఫిక్ ఆలస్యం లేదా పనిలో ఆటంకాలు రావడం.",
        "కుటుంబ సభ్యులు లేదా సహోద్యోగుల నుండి ఆశించిన సహకారం అందకపోవడం.",
        "మన మాటను పట్టించుకోనట్లు అనిపించడం."
      ]
    },
    examples: {
      en: [
        "Example 1: Someone sends a sharp message. Reacting instantly in anger escalates an argument; pausing 60 seconds lets you ask a calm clarifying question.",
        "Example 2: Instead of saying 'You never listen to me!', saying 'I feel frustrated when I am interrupted; can I finish my point?'"
      ],
      te: [
        "ఉదాహరణ 1: ఎవరైనా కఠినంగా మెసేజ్ పంపినప్పుడు వెంటనే కోపంతో రిప్లై ఇస్తే గొడవ పెరుగుతుంది. 60 సెకన్లు ఆగితే ప్రశాంతంగా మాట్లాడవచ్చు.",
        "ఉదాహరణ 2: 'నువ్వు అసలు నా మాట వినవు!' అనడానికి బదులు 'మధ్యలో ఆపితే నాకు ఇబ్బందిగా అనిపిస్తుంది, దయచేసి నేను పూర్తి చేయనివ్వండి' అని చెప్పడం."
      ]
    },
    techniques: {
      en: [
        "Body Signals Check: Notice tight shoulders, clenched jaw, fast heartbeat, or raised voice as early warning signs.",
        "The Pause & Respond Technique: Stop speaking, take 3 slow breaths, and use a 30–90 second pause before replying.",
        "Calm Communication ('I' Statements): Express what you felt and what you need without personal insults.",
        "Conflict Resolution: Focus on solving the problem together rather than winning an argument.",
        "Step Away Safely: Say 'I need two minutes to cool down so we can talk respectfully.'"
      ],
      te: [
        "శరీర సంకేతాలు: భుజాలు బిగుసుకోవడం, గుండె వేగంగా కొట్టుకోవడం లేదా గొంతు పెరగడం కోపానికి ముందస్తు సంకేతాలు.",
        "ఆగి స్పందించే పద్ధతి: మాట్లాడటం ఆపి, 3 నెమ్మదైన శ్వాసలు తీసుకుని 30–90 సెకన్లు వేచి ఉండండి.",
        "శాంతమైన సంభాషణ ('నేను' వాక్యాలు): ఇతరులను నిందించకుండా మీకు ఎలా అనిపించిందో చెప్పండి.",
        "వివాద పరిష్కారం: వాదనలో గెలవడం కంటే సమస్యను కలిసి పరిష్కరించడంపై దృష్టి పెట్టండి.",
        "సురక్షితంగా పక్కకు వెళ్ళడం: 'మనం గౌరవంగా మాట్లాడుకోవడానికి నాకు రెండు నిమిషాల సమయం కావాలి' అని చెప్పండి."
      ]
    },
    dailyActivity: {
      en: "Use the Anger Pause Tool below for 60 seconds once today—even when calm—so your brain practices the habit before a stressful moment arrives.",
      te: "ఈ రోజు ఒకసారి ప్రశాంతంగా ఉన్నప్పుడే క్రింద ఉన్న కోప విరామ సాధనాన్ని 60 సెకన్ల పాటు అభ్యాసం చేయండి. దీనివల్ల ఒత్తిడి సమయంలో ఆ అలవాటు సహజంగా వస్తుంది."
    },
    reflectionQuestions: {
      en: [
        "What common situations or tiredness triggers make me lose patience quickly?",
        "What was the deeper feeling behind my recent frustration (hurt, stress, or feeling unheard)?",
        "How can I state my boundary calmly next time?"
      ],
      te: [
        "ఏ సాధారణ పరిస్థితులు లేదా అలసట నా సహనాన్ని త్వరగా కోల్పోయేలా చేస్తాయి?",
        "నా ఇటీవలి కోపం వెనుక ఉన్న అసలు భావం ఏమిటి (బాధ, ఒత్తిడి, లేదా గౌరవం తగ్గిన భావన)?",
        "తదుపరిసారి నా హద్దును ప్రశాంతంగా ఎలా తెలియజేయగలను?"
      ]
    },
    takeaway: {
      en: "Strength is not speaking the loudest in anger; true strength is pausing long enough to protect your peace and respect.",
      te: "కోపంలో గట్టిగా మాట్లాడటం బలం కాదు; మనశ్శాంతిని కాపాడుకోవడానికి ఒక్క క్షణం ఆగగలగడమే నిజమైన బలం."
    },
    interactiveTool: "anger-pause"
  },
  {
    id: "confidence",
    title: "Self-Confidence",
    teTitle: "ఆత్మవిశ్వాసం",
    tag: "Self-Respect",
    teTag: "ఆత్మగౌరవం",
    shortDesc: "Build quiet confidence through self-respect, learning from mistakes, and a growth mindset.",
    teShortDesc: "ఆత్మగౌరవం, తప్పుల నుండి నేర్చుకోవడం మరియు ఎదుగుదల మనస్తత్వంతో నిశ్శబ్ద ఆత్మవిశ్వాసాన్ని నిర్మించుకోండి.",
    intro: {
      en: "True self-confidence is not loud arrogance or pretending to know everything. It is a calm trust that you can learn, adapt, treat yourself with respect, and keep going even when something feels new.",
      te: "నిజమైన ఆత్మవిశ్వాసం అంటే అహంకారం కాదు లేదా అన్నీ తెలుసు అని నటించడం కాదు. మనం కొత్త విషయాలు నేర్చుకోగలమని, తప్పుల నుండి ఎదగగలమని మనపై మనకు ఉండే ప్రశాంతమైన నమ్మకమే ఆత్మవిశ్వాసం."
    },
    meaning: {
      en: "Self-confidence is trusting your ability to handle challenges and learn from experience, rooted in healthy self-respect.",
      te: "ఆత్మవిశ్వాసం అంటే సవాళ్లను ఎదుర్కొని, అనుభవం నుండి నేర్చుకోగలమనే నమ్మకం మరియు మన పట్ల మనకు ఉండే ఆత్మగౌరవం."
    },
    situations: {
      en: [
        "Comparing your beginner skills to someone else's years of experience.",
        "Feeling discouraged after receiving constructive feedback.",
        "Doubting your ideas because others sound louder.",
        "Struggling to accept genuine compliments."
      ],
      te: [
        "మీ ప్రారంభ స్థాయిని ఇతరుల సంవత్సరాల అనుభవంతో పోల్చుకుని నిరుత్సాహపడటం.",
        "ఎవరైనా సలహా లేదా ఫీడ్‌బ్యాక్ ఇచ్చినప్పుడు కుంగిపోవడం.",
        "ఇతరులు గట్టిగా మాట్లాడుతున్నారని మీ మంచి ఆలోచనను సందేహించడం.",
        "ఎవరైనా మెచ్చుకుంటే దానిని నమ్మలేకపోవడం."
      ]
    },
    examples: {
      en: [
        "Fixed Mindset: 'I made a mistake in my code/speech, so I am bad at this.'",
        "Growth Mindset: 'Making that mistake showed me exactly what to improve next time.'"
      ],
      te: [
        "స్థిర మనస్తత్వం: 'నేను మాట్లాడేటప్పుడు తప్పు చేశాను, కాబట్టి నాకు ఇది రాదు.'",
        "ఎదుగుదల మనస్తత్వం: 'ఈ తప్పు వల్ల తర్వాత ఏం మెరుగుపరచుకోవాలో నాకు స్పష్టంగా తెలిసింది.'"
      ]
    },
    techniques: {
      en: [
        "Practice Self-Respect: Keep small promises you make to yourself—even a 10-minute commitment builds self-trust.",
        "Adopt a Growth Mindset: Add the word 'yet' ('I haven't mastered this yet').",
        "Learn from Mistakes Cleanly: Ask 'What happened?' and 'What will I adjust?' without calling yourself names.",
        "Keep a Wins Log: Write down 1 small thing you handled well each day.",
        "Posture & Voice: Stand tall, breathe steadily, and speak at an unhurried pace."
      ],
      te: [
        "ఆత్మగౌరవాన్ని పాటించండి: మీకు మీరు చేసుకున్న చిన్న వాగ్దానాలను నిలబెట్టుకోండి (ఉదా: రోజుకు 10 నిమిషాల చదువు).",
        "ఎదుగుదల మనస్తత్వం: 'నాకు ఇది రాదు' అనడానికి బదులు 'నేను ఇది ఇంకా నేర్చుకుంటున్నాను' అనండి.",
        "తప్పుల నుండి నేర్చుకోండి: మిమ్మల్ని మీరు నిందించుకోకుండా 'తదుపరిసారి ఎలా మెరుగుపరచాలి?' అని ఆలోచించండి.",
        "విజయాల జాబితా: ప్రతి రోజూ మీరు బాగా చేసిన ఒక చిన్న పనిని రాసుకోండి.",
        "శరీర భాష: నిటారుగా నిలబడి, ప్రశాంతంగా శ్వాస తీసుకుంటూ నిదానంగా మాట్లాడండి."
      ]
    },
    dailyActivity: {
      en: "Write down 3 small strengths or efforts you demonstrated this week (such as patience, curiosity, or finishing a difficult task).",
      te: "ఈ వారం మీరు చూపించిన 3 చిన్న బలాలు లేదా ప్రయత్నాలను (ఓర్పు, నేర్చుకునే ఆసక్తి లేదా కష్టమైన పని పూర్తి చేయడం వంటివి) రాసుకోండి."
    },
    reflectionQuestions: {
      en: [
        "What is one small promise to myself I kept recently?",
        "What mistake taught me something genuinely useful this month?",
        "In what area do I need to add the word 'yet' to my inner voice?"
      ],
      te: [
        "ఇటీవల నాకు నేను చేసుకున్న ఏ చిన్న వాగ్దానాన్ని నిలబెట్టుకున్నాను?",
        "ఈ నెలలో ఏ పొరపాటు నాకు ఒక ఉపయోగకరమైన పాఠం నేర్పింది?",
        "ఏ విషయంలో నేను 'ఇంకా నేర్చుకుంటున్నాను' అని నాకు నేను చెప్పుకోవాలి?"
      ]
    },
    takeaway: {
      en: "Confidence is built by keeping small promises to yourself and treating every mistake as a stepping stone.",
      te: "మీకు మీరు చేసుకున్న చిన్న వాగ్దానాలను నిలబెట్టుకోవడం మరియు ప్రతి తప్పును నేర్చుకునే అవకాశంగా చూడటం ద్వారా ఆత్మవిశ్వాసం పెరుగుతుంది."
    }
  },
  {
    id: "emotional-intelligence",
    title: "Emotional Intelligence",
    teTitle: "భావోద్వేగ మేధస్సు",
    tag: "Empathy & Bonds",
    teTag: "సహానుభూతి & బంధాలు",
    shortDesc: "Develop self-awareness, self-regulation, empathy, and respectful communication.",
    teShortDesc: "స్వీయ అవగాహన, స్వీయ నియంత్రణ, సహానుభూతి మరియు గౌరవప్రదమైన సంభాషణను పెంపొందించుకోండి.",
    intro: {
      en: "Technical knowledge helps you solve tasks, while emotional intelligence helps you understand yourself and work harmoniously with people. It turns awkward conflicts into meaningful conversations and builds deeper trust.",
      te: "సాంకేతిక జ్ఞానం పనులను పూర్తి చేయడానికి సహాయపడితే, భావోద్వేగ మేధస్సు మనల్ని మనం అర్థంకోవడానికి మరియు ఇతరులతో మంచి సంబంధాలు కొనసాగించడానికి సహాయపడుతుంది."
    },
    meaning: {
      en: "Emotional Intelligence (EQ) is the ability to recognize, understand, and manage your own emotions while noticing and responding thoughtfully to the emotions of others.",
      te: "భావోద్వేగ మేధస్సు అంటే మన స్వంత భావోద్వేగాలను గుర్తించి నియంత్రించుకోవడం, అలాగే ఇతరుల భావాలను అర్థం చేసుకుని దయతో స్పందించే సామర్థ్యం."
    },
    situations: {
      en: [
        "Sensing when a teammate is quiet because they feel overwhelmed, not unfriendly.",
        "Recognizing that your irritability is caused by hunger or stress rather than someone's question.",
        "Listening fully without preparing your reply while the other person is still speaking.",
        "Handling disagreement respectfully without breaking trust."
      ],
      te: [
        "సహోద్యోగి మౌనంగా ఉన్నప్పుడు అది కోపం వల్ల కాదు, పని ఒత్తిడి వల్ల కావచ్చని అర్థం చేసుకోవడం.",
        "మన చిరాకుకు కారణం ఎదుటివారి ప్రశ్న కాదు, మన అలసట అని గుర్తించడం.",
        "ఎదుటివారు మాట్లాడుతున్నప్పుడు మధ్యలో ఆపకుండా పూర్తిగా వినడం.",
        "అభిప్రాయ భేదాలు వచ్చినా గౌరవంగా మాట్లాడటం."
      ]
    },
    examples: {
      en: [
        "Example 1 (Empathy): Saying 'That sounds like a really busy week—how can I support you?' instead of immediately giving unsolicited advice.",
        "Example 2 (Self-Regulation): Noticing nervousness before feedback and saying 'Thank you, let me review those points carefully.'"
      ],
      te: [
        "ఉదాహరణ 1 (సానుభూతి): వెంటనే సలహాలు ఇవ్వకుండా 'ఈ వారం చాలా కష్టంగా ఉన్నట్లుంది, నేను ఏదైనా సహాయం చేయనా?' అని అడగడం.",
        "ఉదాహరణ 2 (స్వీయ నియంత్రణ): విమర్శ వచ్చినప్పుడు కంగారును గమనించి 'ధన్యవాదాలు, ఈ విషయాలను నేను జాగ్రత్తగా పరిశీలిస్తాను' అని చెప్పడం."
      ]
    },
    techniques: {
      en: [
        "Self-Awareness: Name your emotion accurately ('disappointed', 'overwhelmed', 'excited') instead of just 'bad'.",
        "Self-Regulation: Pause between feeling an emotion and acting on it.",
        "Empathy: Ask 'What might the other person be experiencing right now?'",
        "Active Listening: Maintain eye contact, avoid checking your phone, and summarize what you heard.",
        "Relationship Skills: Express appreciation clearly and address issues privately and kindly."
      ],
      te: [
        "స్వీయ అవగాహన: కేవలం 'బాగోలేదు' అనకుండా 'నిరాశగా ఉంది' లేదా 'ఒత్తిడిగా ఉంది' అని భావాన్ని స్పష్టంగా గుర్తించండి.",
        "స్వీయ నియంత్రణ: భావోద్వేగం వచ్చిన వెంటనే స్పందించకుండా కాసేపు ఆలోచించండి.",
        "సానుభూతి: 'ఎదుటివారు ఇప్పుడు ఎలాంటి పరిస్థితిలో ఉండి ఉంటారు?' అని ఆలోచించండి.",
        "శ్రద్ధగా వినడం: ఎదుటివారు చెప్పేటప్పుడు ఫోన్ చూడకుండా పూర్తిగా విని అర్థం చేసుకోండి.",
        "సంబంధ నైపుణ్యాలు: ఇతరుల మంచిని మెచ్చుకోండి మరియు సమస్యలను ప్రశాంతంగా, వ్యక్తిగతంగా మాట్లాడండి."
      ]
    },
    dailyActivity: {
      en: "In one conversation today, practice pure listening: let the other person finish completely, pause 2 seconds, and reflect back what you heard before sharing your view.",
      te: "ఈ రోజు ఒక సంభాషణలో పూర్తిగా వినడం ప్రాక్టీస్ చేయండి: ఎదుటివారు చెప్పేది పూర్తయ్యే వరకు విని, 2 సెకన్లు ఆగి, వారు చెప్పినదాన్ని అర్థం చేసుకున్నట్లు తెలియజేసిన తర్వాతే మీ అభిప్రాయం చెప్పండి."
    },
    reflectionQuestions: {
      en: [
        "How accurately do I notice my emotions before they guide my words?",
        "Who in my life might appreciate a moment of genuine listening today?",
        "What is one relationship habit I want to strengthen this week?"
      ],
      te: [
        "నా మాటలు బయటకు రాకముందే నా భావోద్వేగాలను నేను ఎంత బాగా గమనిస్తున్నాను?",
        "ఈ రోజు నా జీవితంలో ఎవరు నేను శ్రద్ధగా వినాలని కోరుకుంటున్నారో ఆలోచించండి?",
        "ఈ వారం నేను మెరుగుపరచుకోవాలనుకునే ఒక సంబంధ నైపుణ్యం ఏమిటి?"
      ]
    },
    takeaway: {
      en: "Understanding emotions—yours and others'—turns everyday interactions into moments of clarity, respect, and connection.",
      te: "మన మరియు ఇతరుల భావోద్వేగాలను అర్థం చేసుకోవడం వల్ల రోజువారీ సంబంధాలు మరింత గౌరవంగా, దృఢంగా మారుతాయి."
    }
  },
  {
    id: "mindfulness",
    title: "Mindfulness",
    teTitle: "ప్రస్తుత క్షణంపై ధ్యాస",
    tag: "Present Moment",
    teTag: "ప్రస్తుత క్షణం",
    shortDesc: "Anchor attention in the present using gentle breathing and sensory grounding.",
    teShortDesc: "మృదువైన శ్వాస మరియు ఇంద్రియ గ్రౌండింగ్ ద్వారా మీ దృష్టిని ప్రస్తుత క్షణంలో నిలపండి.",
    intro: {
      en: "Much of our mental tiredness comes from living either in yesterday's memories or tomorrow's worries. Mindfulness is simply the gentle practice of bringing your attention back to right here, right now—without judging yourself when your mind wanders.",
      te: "మన మనస్సు ఎక్కువగా గతం లేదా భవిష్యత్తు గురించి ఆలోచిస్తూ అలసిపోతుంది. మైండ్‌ఫుల్‌నెస్ అంటే ఎలాంటి తీర్పు లేకుండా మన దృష్టిని ప్రశాంతంగా ప్రస్తుత క్షణంలోకి తీసుకురావడం."
    },
    meaning: {
      en: "Mindfulness is paying attention to the present moment—your breath, body, and surroundings—with curiosity and kindness.",
      te: "మైండ్‌ఫుల్‌నెస్ అంటే ప్రస్తుత క్షణంలో మీ శ్వాస, శరీరం మరియు చుట్టుపక్కల వాతావరణాన్ని ప్రశాంతమైన ఆసక్తితో గమనించడం."
    },
    situations: {
      en: [
        "Eating a meal while rushing and barely tasting the food.",
        "Reading a page three times because your mind drifted elsewhere.",
        "Feeling scattered after switching between too many tabs or notifications.",
        "Feeling tense before sleep or an important task."
      ],
      te: [
        "భోజనం చేస్తున్నప్పుడు రుచిని కూడా గమనించకుండా త్వరత్వరగా తినడం.",
        "మనస్సు వేరే చోట ఉండటం వల్ల ఒకే పేజీని మూడుసార్లు చదవాల్సి రావడం.",
        "అనేక నోటిఫికేషన్ల వల్ల ఏకాగ్రత కోల్పోవడం.",
        "నిద్రకు ముందు లేదా ముఖ్యమైన పనికి ముందు మనస్సు అస్థిరంగా అనిపించడం."
      ]
    },
    examples: {
      en: [
        "Example 1: Taking 60 seconds to feel the warmth of your tea/water and notice three sounds in the room.",
        "Example 2: When your thoughts wander during breathing, gently smiling and returning to the sensation of air moving in and out."
      ],
      te: [
        "ఉదాహరణ 1: టీ లేదా నీళ్ళు తాగేటప్పుడు 60 సెకన్లు ఆగి దాని అనుభూతిని మరియు గదిలోని శబ్దాలను గమనించడం.",
        "ఉదాహరణ 2: శ్వాసపై ధ్యాస పెట్టినప్పుడు మనస్సు పక్కకు వెళ్తే, విసుగు చెందకుండా మళ్ళీ నెమ్మదిగా శ్వాసపైకి తీసుకురావడం."
      ]
    },
    techniques: {
      en: [
        "Present-Moment Awareness: Notice one ordinary activity fully (walking, washing hands, drinking water).",
        "Gentle Breathing Exercise: Breathe in smoothly, then breathe out comfortably without forcing or holding your breath.",
        "5-4-3-2-1 Grounding Activity: Notice 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 thing you appreciate.",
        "Guided Body Relaxation: Scan from forehead to shoulders to hands, letting unnecessary tension soften.",
        "Kind Return: Wandering thoughts are normal; noticing them IS mindfulness."
      ],
      te: [
        "ప్రస్తుత క్షణంపై ధ్యాస: నడవడం లేదా నీళ్ళు తాగడం వంటి సాధారణ పనిని పూర్తి ధ్యాసతో చేయండి.",
        "మృదువైన శ్వాస వ్యాయామం: శ్వాసను బలవంతంగా ఆపకుండా సహజంగా, నెమ్మదిగా లోపలికి తీసుకుని బయటకు వదలండి.",
        "5-4-3-2-1 గ్రౌండింగ్: మీరు చూసే 5 విషయాలు, తాకే 4, వినే 3, వాసన చూసే 2 మరియు కృతజ్ఞత చెప్పుకునే 1 విషయాన్ని గమనించండి.",
        "శరీర విశ్రాంతి: నుదురు నుండి భుజాలు, చేతుల వరకు ఒత్తిడిని నెమ్మదిగా వదలండి.",
        "ప్రేమతో తిరిగి రావడం: మనస్సు అటు ఇటు వెళ్ళడం సహజం; దాన్ని గమనించి తిరిగి రావడమే అసలైన సాధన."
      ]
    },
    dailyActivity: {
      en: "Use the Gentle Breathing Tool and the 5-4-3-2-1 Grounding Checklist below for 2 minutes right now to experience present-moment calm.",
      te: "ప్రస్తుత క్షణంలో ప్రశాంతతను అనుభవించడానికి క్రింద ఉన్న శ్వాస సాధనాన్ని మరియు 5-4-3-2-1 గ్రౌండింగ్ చెక్‌లిస్ట్‌ను 2 నిమిషాలు ఉపయోగించండి."
    },
    reflectionQuestions: {
      en: [
        "How did my breathing and shoulders feel before vs after 2 minutes of mindfulness?",
        "Which daily routine (morning tea, walking, showering) can I turn into a screen-free mindful moment?",
        "What did I notice in my surroundings today that I usually overlook?"
      ],
      te: [
        "2 నిమిషాల మైండ్‌ఫుల్‌నెస్ ముందు మరియు తర్వాత నా శ్వాస, భుజాలు ఎలా అనిపించాయి?",
        "రోజువారీ పనులలో దేనిని (టీ తాగడం, నడక మొదలైనవి) నేను ఫోన్ లేని ప్రశాంత సమయంగా మార్చుకోగలను?",
        "సాధారణంగా గమనించకుండా వదిలేసే ఏ విషయాన్ని నేను ఈ రోజు నా చుట్టూ గమనించాను?"
      ]
    },
    takeaway: {
      en: "Peace is not found only on vacations; it is available in a single unhurried breath right where you are.",
      te: "ప్రశాంతత కోసం దూరంగా వెళ్ళాల్సిన అవసరం లేదు; మీరు ఉన్న చోటే తీసుకునే ఒక నెమ్మదైన శ్వాసలో అది దొరుకుతుంది."
    },
    interactiveTool: "mindfulness-tools"
  },
  {
    id: "discipline",
    title: "Discipline & Focus",
    teTitle: "క్రమశిక్షణ & ఏకాగ్రత",
    tag: "Consistency",
    teTag: "నిలకడ",
    shortDesc: "Design clear goals, reduce distractions, and build steady daily consistency.",
    teShortDesc: "స్పష్టమైన లక్ష్యాలు పెట్టుకుని, అంతరాయాలను తగ్గించి, రోజువారీ నిలకడను నిర్మించుకోండి.",
    intro: {
      en: "Motivation comes and goes depending on sleep, weather, and mood. Discipline and focus bridge the gap by turning good intentions into simple, repeatable habits that carry you forward even on ordinary days.",
      te: "ప్రేరణ అనేది మానసిక స్థితిని బట్టి మారుతూ ఉంటుంది. కానీ క్రమశిక్షణ మరియు ఏకాగ్రత మన మంచి ఆలోచనలను రోజువారీ అలవాట్లుగా మార్చి, సాధారణ రోజుల్లో కూడా మనల్ని ముందుకు నడిపిస్తాయి."
    },
    meaning: {
      en: "Discipline is choosing long-term progress over short-term distractions through small, sustainable routines. Focus is giving undivided attention to one priority at a time.",
      te: "క్రమశిక్షణ అంటే తాత్కాలిక ఆకర్షణల కంటే దీర్ఘకాలిక పురోగతిని ఎంచుకోవడం. ఏకాగ్రత అంటే ఒక సమయంలో ఒక ముఖ్యమైన పనిపై మాత్రమే పూర్తి దృష్టి పెట్టడం."
    },
    situations: {
      en: [
        "Checking your phone every 5 minutes while trying to study or code.",
        "Setting huge unrealistic goals and quitting after three days.",
        "Multitasking across six windows and finishing none of them.",
        "Waiting to 'feel inspired' before starting important work."
      ],
      te: [
        "చదువుతున్నప్పుడు లేదా పనిచేస్తున్నప్పుడు ప్రతి 5 నిమిషాలకు ఫోన్ చూడటం.",
        "అతి పెద్ద లక్ష్యాలు పెట్టుకుని మూడు రోజులకే వదిలేయడం.",
        "ఒకేసారి ఆరు పనులు చేస్తూ ఏదీ పూర్తి చేయలేకపోవడం.",
        "'మూడ్ వస్తేనే మొదలుపెడతాను' అని వేచి చూడటం."
      ]
    },
    examples: {
      en: [
        "Example 1: Instead of promising 'I will study 4 hours daily,' start with 'I will study with zero phone distractions for 25 minutes right after breakfast.'",
        "Example 2: Putting your phone in another room during a 25-minute focus block doubles your work quality."
      ],
      te: [
        "ఉదాహరణ 1: 'రోజుకు 4 గంటలు చదువుతాను' అనడానికి బదులు 'ఉదయం టిఫిన్ తర్వాత 25 నిమిషాలు ఫోన్ లేకుండా చదువుతాను' అని మొదలుపెట్టండి.",
        "ఉదాహరణ 2: ఫోకస్ సమయంలో ఫోన్‌ను పక్క గదిలో ఉంచితే పని నాణ్యత రెట్టింపు అవుతుంది."
      ]
    },
    techniques: {
      en: [
        "Clear Goal Setting: Make goals specific, small, and time-bound (e.g., '20 pages' or '25 minutes').",
        "Pomodoro Focus Blocks: Work with single-minded focus for 25 minutes, then take a 5-minute break.",
        "Distraction Management: Silence non-urgent notifications and close unrelated browser tabs before starting.",
        "Habit Stacking: Attach a new habit to an existing one ('After I pour morning water, I review my 3 tasks').",
        "Never Miss Twice: Consistency is not perfection; if you miss a day, simply resume the very next day."
      ],
      te: [
        "స్పష్టమైన లక్ష్యాలు: లక్ష్యాలు చిన్నవిగా, స్పష్టంగా ఉండాలి (ఉదా: '25 నిమిషాలు ఏకాగ్రతతో పని').",
        "పోమోడోరో పద్ధతి: 25 నిమిషాలు పూర్తి ఏకాగ్రతతో పని చేసి, 5 నిమిషాలు విరామం తీసుకోండి.",
        "అంతరాయాలను తగ్గించండి: పని ప్రారంభించే ముందు అనవసరమైన నోటిఫికేషన్లు మరియు ట్యాబ్‌లను ఆపండి.",
        "అలవాట్ల అనుసంధానం: ఇప్పటికే ఉన్న అలవాటుకు కొత్త అలవాటును జోడించండి.",
        "వరుసగా రెండు రోజులు మానకండి: ఒక రోజు తప్పినా నిరుత్సాహపడకుండా మరుసటి రోజే మళ్ళీ కొనసాగించండి."
      ]
    },
    dailyActivity: {
      en: "Complete one 25-minute distraction-free focus session today on your single most important task, with notifications muted.",
      te: "ఈ రోజు నోటిఫికేషన్లు ఆపివేసి, మీ అత్యంత ముఖ్యమైన పనిపై 25 నిమిషాల పాటు ఏకాగ్రతతో పని చేయండి."
    },
    reflectionQuestions: {
      en: [
        "What is the #1 distraction that interrupts my focus most often?",
        "How can I make my main daily habit easier to start in under 2 minutes?",
        "What does consistent progress (not perfection) look like for me this week?"
      ],
      te: [
        "నా ఏకాగ్రతను ఎక్కువగా దెబ్బతీస్తున్న ప్రధాన అంతరాయం ఏమిటి?",
        "నా ముఖ్యమైన రోజువారీ అలవాటును 2 నిమిషాల్లో సులభంగా ప్రారంభించేలా ఎలా మార్చగలను?",
        "ఈ వారం నాకు నిరంతర పురోగతి అంటే ఎలా ఉండాలి?"
      ]
    },
    takeaway: {
      en: "You do not need extreme willpower when your environment is clean and your daily step is small enough to repeat.",
      te: "పరిసరాలు ప్రశాంతంగా ఉండి, రోజువారీ అడుగు చిన్నదిగా ఉంటే క్రమశిక్షణ చాలా సులభంగా అలవడుతుంది."
    }
  },
  {
    id: "mind-transformation",
    title: "Mind Transformation",
    teTitle: "మనస్సు పరివర్తన ప్రణాళిక",
    tag: "Personal Growth",
    teTag: "వ్యక్తిగత వికాసం",
    shortDesc: "Put everything into practice with a daily routine, weekly review, goals, and habit tracker.",
    teShortDesc: "రోజువారీ దినచర్య, వారపు సమీక్ష, లక్ష్యాలు మరియు అలవాట్ల ట్రాకర్‌తో నేర్చుకున్నదంతా ఆచరణలో పెట్టండి.",
    intro: {
      en: "Reading lessons builds understanding, while daily practice builds transformation. This chapter brings together your daily routine, weekly review, learning goals, personal reflection, and healthy habit tracking in one actionable plan.",
      te: "పాఠాలు చదవడం అవగాహనను ఇస్తే, రోజువారీ ఆచరణ మనస్సులో నిజమైన మార్పును తెస్తుంది. ఇక్కడ మీ రోజువారీ దినచర్య, వారపు సమీక్ష, నేర్చుకునే లక్ష్యాలు మరియు ఆరోగ్యకరమైన అలవాట్ల ట్రాకర్ అన్నీ ఒకే ప్రణాళికలో ఉన్నాయి."
    },
    meaning: {
      en: "Mind transformation is the steady process of turning self-awareness into practical daily routines, honest weekly check-ins, and sustainable healthy habits.",
      te: "మనస్సు పరివర్తన అంటే స్వీయ అవగాహనను రోజువారీ దినచర్యలుగా, వారపు ఆత్మపరిశీలనగా మరియు స్థిరమైన ఆరోగ్యకరమైన అలవాట్లుగా మార్చుకునే నిరంతర ప్రక్రియ."
    },
    situations: {
      en: [
        "Feeling inspired after learning a new concept, then forgetting to apply it next week.",
        "Going through days on autopilot without checking what is working well.",
        "Trying to change 10 habits at once instead of tracking 3–4 core ones."
      ],
      te: [
        "కొత్త విషయం నేర్చుకున్న తర్వాత ఉత్సాహంగా ఉండి, మరుసటి వారం ఆచరించడం మర్చిపోవడం.",
        "ఏది సరిగ్గా పనిచేస్తుందో సమీక్షించుకోకుండా రోజులు గడిపేయడం.",
        "3–4 ముఖ్య అలవాట్ల బదులు ఒకేసారి 10 మార్పులు చేయాలని ప్రయత్నించడం."
      ]
    },
    examples: {
      en: [
        "Example 1: A 10-minute Sunday weekly review helps you celebrate wins and adjust one focus area for Monday.",
        "Example 2: Tracking 4 simple habits across the week makes consistency visible and motivating."
      ],
      te: [
        "ఉదాహరణ 1: ఆదివారం 10 నిమిషాల వారపు సమీక్ష చేయడం వల్ల మీ విజయాలను గమనించి, సోమవారం ప్రణాళికను స్పష్టంగా చేసుకోవచ్చు.",
        "ఉదాహరణ 2: వారం పొడవునా 4 సాధారణ అలవాట్లను గుర్తించడం వల్ల మీ స్థిరత్వం స్పష్టంగా కనిపిస్తుంది."
      ]
    },
    techniques: {
      en: [
        "Daily Routine Design: Anchor morning, afternoon, and evening with simple, realistic habits.",
        "Weekly Review: Every Sunday, note 3 wins, 1 challenge, and 1 focus for next week.",
        "Learning Goals: Keep 2–3 clear personal growth goals visible.",
        "Personal Reflection: Check how your thoughts and emotions felt across the week.",
        "Healthy Habit Tracking: Tick off your core daily habits below—progress saves automatically."
      ],
      te: [
        "రోజువారీ దినచర్య: ఉదయం, మధ్యాహ్నం, రాత్రి వేళల్లో చిన్న మరియు ఆచరణసాధ్యమైన అలవాట్లను పెట్టుకోండి.",
        "వారపు సమీక్ష: ప్రతి వారం మీ విజయాలు, ఎదురైన సవాళ్లు మరియు తదుపరి దృష్టి పెట్టాల్సిన అంశాన్ని రాయండి.",
        "నేర్చుకునే లక్ష్యాలు: 2–3 స్పష్టమైన వ్యక్తిగత అభివృద్ధి లక్ష్యాలను కళ్ళముందు ఉంచుకోండి.",
        "వ్యక్తిగత ఆత్మపరిశీలన: ఈ వారం మీ ఆలోచనలు మరియు భావాలు ఎలా ఉన్నాయో గమనించండి.",
        "అలవాట్ల ట్రాకింగ్: క్రింద ఉన్న అలవాట్ల ట్రాకర్‌లో మీ రోజువారీ పురోగతిని నమోదు చేయండి."
      ]
    },
    dailyActivity: {
      en: "Customize your Daily Routine, check today's habits, and fill out one section of your Weekly Review in the interactive Personal Plan workspace below.",
      te: "క్రింద ఉన్న వ్యక్తిగత ప్రణాళిక విభాగంలో మీ దినచర్యను, అలవాట్లను మరియు వారపు సమీక్షను మీకు తగినట్లుగా నమోదు చేయండి."
    },
    reflectionQuestions: {
      en: [
        "Which daily habit gave me the biggest sense of calm or focus this week?",
        "What small routine change would make my mornings or evenings smoother?",
        "What am I proud of learning about my mind so far?"
      ],
      te: [
        "ఈ వారం ఏ రోజువారీ అలవాటు నాకు ఎక్కువ ప్రశాంతత లేదా ఏకాగ్రతను ఇచ్చింది?",
        "నా ఉదయం లేదా రాత్రి సమయాన్ని మరింత ప్రశాంతంగా మార్చే చిన్న మార్పు ఏమిటి?",
        "ఇప్పటివరకు నా మనస్సు గురించి నేను నేర్చుకున్న ఏ విషయంపై గర్వపడుతున్నాను?"
      ]
    },
    takeaway: {
      en: "Transformation happens quietly through what you practice most days—not perfection, just steady care and consistency.",
      te: "నిజమైన మార్పు అనేది పరిపూర్ణత ద్వారా కాదు, ప్రతి రోజూ మనం ప్రేమతో మరియు స్థిరంగా చేసే చిన్న అభ్యాసాల ద్వారానే జరుగుతుంది."
    },
    interactiveTool: "transformation-plan"
  },
  {
    id: "speaking-skills",
    title: "Speaking Skills",
    teTitle: "స్పష్టంగా & ఆత్మవిశ్వాసంతో మాట్లాడే నైపుణ్యం",
    tag: "Voice & Clarity",
    teTag: "స్వరం & స్పష్టత",
    shortDesc: "Speak confidently, introduce yourself clearly, and reduce hesitation.",
    teShortDesc: "ఆత్మవిశ్వాసంతో మాట్లాడండి, స్పష్టంగా పరిచయం చేసుకోండి మరియు సంకోచాన్ని తగ్గించండి.",
    intro: {
      en: "Many thoughtful people have great ideas yet stay quiet because they worry about stumbling over words or sounding nervous. Speaking well is not a rare talent—it is a practical skill anyone can build through gentle breathing, slower pacing, and simple structure.",
      te: "చాలామందికి మంచి ఆలోచనలు ఉన్నప్పటికీ తడబడతామేమో అనే భయంతో మాట్లాడటానికి వెనుకాడుతారు. స్పష్టంగా మాట్లాడటం అనేది పుట్టుకతో వచ్చే ప్రతిభ కాదు; నెమ్మదైన శ్వాస, సరైన వేగం మరియు చిన్న ప్రాక్టీస్ ద్వారా ఎవరైనా నేర్చుకోగల నైపుణ్యం."
    },
    meaning: {
      en: "Speaking skills mean expressing your thoughts aloud with clear voice, steady pace, and simple structure so listeners can understand you comfortably.",
      te: "మాట్లాడే నైపుణ్యం అంటే వినేవారికి సులభంగా అర్థమయ్యేలా స్పష్టమైన స్వరంతో, స్థిరమైన వేగంతో మరియు సరళమైన క్రమంలో మన ఆలోచనలను వ్యక్తపరచడం."
    },
    situations: {
      en: [
        "Introducing yourself on the first day of a class, workshop, or new team.",
        "Explaining an idea or project update during a small group meeting.",
        "Speaking in front of an audience without rushing through your sentences.",
        "Answering a question calmly without saying excessive 'uh' or 'um' fillers."
      ],
      te: [
        "కొత్త తరగతి, వర్క్‌షాప్ లేదా బృందంలో మొదటి రోజు మిమ్మల్ని మీరు పరిచయం చేసుకుంటున్నప్పుడు.",
        "మీటింగ్‌లో మీ ఆలోచనను లేదా పని వివరాలను స్పష్టంగా వివరిస్తున్నప్పుడు.",
        "వేగంగా పరుగెత్తకుండా ప్రశాంతంగా నలుగురి ముందు మాట్లాడుతున్నప్పుడు.",
        "తడబాటు లేకుండా అడిగిన ప్రశ్నకు సమాధానం చెబుతున్నప్పుడు."
      ]
    },
    examples: {
      en: [
        "Self-Introduction Example: 'Hello everyone, I am Arun. I am currently learning web development, and I enjoy building simple tools that help people learn calmly. Thank you!'",
        "Explaining Ideas Clearly: Use Point → Reason → Example ('First, I suggest we finish the outline today, because it saves time tomorrow—for example, just 3 bullet points')."
      ],
      te: [
        "స్వీయ పరిచయ ఉదాహరణ: 'అందరికీ నమస్కారం, నా పేరు అరుణ్. నేను ప్రస్తుతం వెబ్ డెవలప్‌మెంట్ నేర్చుకుంటున్నాను, ప్రజలకు ఉపయోగపడే సరళమైన యాప్స్ తయారు చేయడం నాకు ఇష్టం.'",
        "ఆలోచనను స్పష్టంగా చెప్పడం: ముఖ్య విషయం → కారణం → చిన్న ఉదాహరణ అనే మూడు దశల్లో చెప్పండి."
      ]
    },
    techniques: {
      en: [
        "Public Speaking Basics: Focus on helping your listeners understand one main point rather than trying to impress everyone.",
        "3-Part Self-Introduction: Share (1) Name, (2) What you study or do, and (3) One interest or goal.",
        "Replace Fillers with Short Pauses: Pausing silently for 1 second sounds confident and gives your brain time to choose the next word.",
        "Voice Clarity & Pace: Speak 15% slower than you think you need to, and finish the last word of every sentence clearly.",
        "Daily Speaking Practice: Read one short paragraph aloud for 2 minutes every morning to warm up your voice."
      ],
      te: [
        "పబ్లిక్ స్పీకింగ్ ప్రాథమిక సూత్రం: అందరినీ ఆకట్టుకోవాలని కాకుండా, వినేవారికి ఒక ముఖ్య విషయం స్పష్టంగా చేరేలా మాట్లాడండి.",
        "3-భాగాల స్వీయ పరిచయం: (1) మీ పేరు, (2) మీ చదువు లేదా పని, (3) మీకు ఇష్టమైన ఒక అంశం లేదా లక్ష్యం.",
        "తడబాటు తగ్గించండి: 'అంటే...', 'ఉమ్...' అనడానికి బదులు ఒక్క సెకను మౌనంగా ఆగండి; ఆ చిన్న విరామం ఆత్మవిశ్వాసాన్ని చూపిస్తుంది.",
        "స్వర స్పష్టత & వేగం: సాధారణం కంటే కొంచెం నెమ్మదిగా మాట్లాడుతూ ప్రతి వాక్యం చివరి పదాన్ని స్పష్టంగా పలకండి.",
        "రోజువారీ అభ్యాసం: ప్రతి రోజు ఉదయం 2 నిమిషాలు ఒక చిన్న పేరాను బిగ్గరగా చదివి ప్రాక్టీస్ చేయండి."
      ]
    },
    dailyActivity: {
      en: "Stand near a mirror or quiet corner and deliver your 3-part self-introduction aloud twice at a calm, unhurried pace using the Practice Builder below.",
      te: "అద్దం ముందు లేదా ప్రశాంతమైన చోట నిలబడి క్రింద ఉన్న సాధన ద్వారా మీ 3-భాగాల స్వీయ పరిచయాన్ని రెండుసార్లు నిదానంగా, స్పష్టంగా చెప్పి చూడండి."
    },
    reflectionQuestions: {
      en: [
        "Do I tend to speak too fast or too softly when I feel nervous?",
        "How does a 1-second silent pause feel compared to rushing through words?",
        "What 3-sentence self-introduction feels most natural and honest for me?"
      ],
      te: [
        "కంగారుగా ఉన్నప్పుడు నేను చాలా వేగంగా లేదా చాలా తక్కువ స్వరంతో మాట్లాడుతున్నానా?",
        "తొందరపడకుండా ఒక్క సెకను ఆగి మాట్లాడినప్పుడు ఎలా అనిపిస్తుంది?",
        "నాకు సహజంగా మరియు నిజాయితీగా అనిపించే 3-వాక్యాల స్వీయ పరిచయం ఏది?"
      ]
    },
    takeaway: {
      en: "You do not need to speak fast or use big words to sound confident; a calm pace, clear voice, and short pauses make people listen.",
      te: "ఆత్మవిశ్వాసంతో కనిపించడానికి కఠినమైన పదాలు లేదా వేగం అవసరం లేదు; ప్రశాంతమైన వేగం, స్పష్టమైన స్వరం మరియు చిన్న విరామాలే చాలు."
    },
    interactiveTool: "speaking-studio"
  },
  {
    id: "communication-skills",
    title: "Communication Skills",
    teTitle: "సమర్థవంతమైన సంభాషణ నైపుణ్యాలు",
    tag: "Conversations",
    teTag: "సంభాషణలు",
    shortDesc: "Start and continue natural conversations, ask good questions, and avoid common mistakes.",
    teShortDesc: "సహజమైన సంభాషణలను ప్రారంభించి కొనసాగించండి, మంచి ప్రశ్నలు అడగండి మరియు సాధారణ పొరపాట్లను నివారించండి.",
    intro: {
      en: "Everyday communication connects us with classmates, coworkers, friends, elders, and new acquaintances. Knowing how to open a conversation warmly, keep it flowing naturally, and respond thoughtfully removes awkward silence and builds comfort.",
      te: "రోజువారీ సంభాషణ మనల్ని సహవిద్యార్థులు, సహోద్యోగులు, స్నేహితులు మరియు పెద్దలతో కలుపుతుంది. సంభాషణను ఆత్మీయంగా ఎలా ప్రారంభించాలి, ఎలా కొనసాగించాలి మరియు మంచి ప్రశ్నలు ఎలా అడగాలో తెలిస్తే ఇబ్బంది లేకుండా మాట్లాడగలం."
    },
    meaning: {
      en: "Communication skills are the ability to adapt your tone and words to different people, exchange ideas respectfully, and keep conversations engaging and clear.",
      te: "సంభాషణ నైపుణ్యం అంటే ఎదుటివారిని బట్టి గౌరవంగా మరియు స్పష్టంగా మాట్లాడటం, మంచి ప్రశ్నలు అడగడం మరియు సంభాషణను సహజంగా ముందుకు తీసుకెళ్ళడం."
    },
    situations: {
      en: [
        "Talking politely with a teacher or manager vs. chatting casually with a friend.",
        "Starting a conversation while waiting before an event or class.",
        "Keeping a conversation going after the initial 'How are you?'",
        "Avoiding mistakes like interrupting, dominating the talk, or checking your phone."
      ],
      te: [
        "ఉపాధ్యాయులు లేదా అధికారులతో గౌరవంగా మాట్లాడటం మరియు స్నేహితులతో సరదాగా మాట్లాడటం.",
        "తరగతి లేదా కార్యక్రమం ముందు ఖాళీగా ఉన్నప్పుడు కొత్తవారితో మాట కలపడం.",
        "'బాగున్నారా?' అన్న తర్వాత సంభాషణను సహజంగా కొనసాగించడం.",
        "మధ్యలో ఆపడం, మన గురించే మాట్లాడటం లేదా ఫోన్ చూడటం వంటి పొరపాట్లను నివారించడం."
      ]
    },
    examples: {
      en: [
        "Session Example: 'Hi! That was an interesting point in the session—what part did you find most useful?' → 'I liked the focus tip! What are you trying first?'",
        "Weekend Follow-Up: 'Hello! How did your weekend go? Did you try anything new?' → 'It went great! I started reading a helpful book. What are you working on lately?'"
      ],
      te: [
        "ఉదాహరణ 1 (సాధారణ పలకరింపు): 'నమస్తే! మీ వారాంతం ఎలా గడిచింది? కొత్తగా ఏదైనా నేర్చుకున్నారా?' → 'బాగుంది, ఒక కొత్త పుస్తకం చదవడం మొదలుపెట్టాను. మీరు ఏం చదువుతున్నారు?'",
        "ఉదాహరణ 2 (పని/చదువు): 'నమస్తే! మీరు ఈ ప్రాజెక్ట్‌పై ఎప్పటి నుండి పని చేస్తున్నారు?' → 'దాదాపు రెండు వారాలుగా చేస్తున్నాను! మీ విభాగం ఎలా సాగుతోంది?'"
      ]
    },
    techniques: {
      en: [
        "Adapt Respectfully: Use polite greetings and clear titles with elders or seniors; keep warmth and openness with peers.",
        "Easy Conversation Starters: Comment on a shared situation ('Nice weather today' or 'How did you find today's session?').",
        "Ask Open-Ended Questions: Start questions with 'How', 'What', or 'Which' instead of only yes/no questions.",
        "Respond Naturally (Answer + Add + Ask): Answer briefly, add one small detail, and ask a friendly follow-up.",
        "Avoid Common Mistakes: Don't interrupt, check your phone mid-talk, or turn every topic back onto yourself."
      ],
      te: [
        "సందర్భానుసారంగా మాట్లాడండి: పెద్దలు, గురువులతో వినయంగా; స్నేహితులతో స్నేహపూర్వకంగా, స్పష్టంగా మాట్లాడండి.",
        "సులభమైన ప్రారంభం: ఇద్దరికీ సంబంధించిన విషయం గురించి అడగండి ('ఈ రోజు ప్రోగ్రామ్ ఎలా అనిపించింది?').",
        "మంచి ప్రశ్నలు అడగండి: కేవలం 'అవును/కాదు' వచ్చే ప్రశ్నలు కాకుండా 'ఎలా', 'ఏమిటి' అనే ప్రశ్నలు అడగండి.",
        "సహజమైన స్పందన: చిన్న సమాధానం చెప్పి, ఒక చిన్న విషయం జోడించి, తిరిగి ఒక ఆసక్తికరమైన ప్రశ్న అడగండి.",
        "తప్పులను నివారించండి: మధ్యలో ఆపకండి, మాట్లాడేటప్పుడు ఫోన్ చూడకండి మరియు అవతలి వారి మాటకూ సమాన అవకాశం ఇవ్వండి."
      ]
    },
    dailyActivity: {
      en: "Use the Conversation Starter Helper below, pick one open-ended question, and use it in a real conversation with someone today.",
      te: "క్రింద ఉన్న సంభాషణ సహాయకారి నుండి ఒక ప్రశ్నను ఎంచుకుని, ఈ రోజు ఒకరితో నిజమైన సంభాషణలో ఉపయోగించండి."
    },
    reflectionQuestions: {
      en: [
        "Which communication mistake (rushing, interrupting, or staying silent) happens most for me?",
        "What are two easy open-ended questions I feel comfortable asking new people?",
        "How did someone respond when I showed genuine curiosity about their day?"
      ],
      te: [
        "మాట్లాడేటప్పుడు నాలో ఎక్కువగా కనిపించే పొరపాటు ఏమిటి (తొందరపడటం, మధ్యలో ఆపడం లేదా మౌనంగా ఉండటం)?",
        "కొత్తవారిని నేను సులభంగా అడగగల రెండు మంచి ప్రశ్నలు ఏవి?",
        "ఇతరుల రోజు గురించి ఆసక్తిగా అడిగినప్పుడు వారు ఎలా స్పందించారు?"
      ]
    },
    takeaway: {
      en: "Great communicators aren't the ones who talk the most—they are the ones who ask thoughtful questions and help others feel comfortable.",
      te: "మంచి సంభాషణకర్తలు ఎక్కువగా మాట్లాడేవారు కాదు; మంచి ప్రశ్నలు అడిగి ఎదుటివారికి సౌకర్యాన్ని కలిగించేవారే అసలైన సంభాషణకర్తలు."
    },
    interactiveTool: "communication-studio"
  },
  {
    id: "social-skills",
    title: "Social Skills & Relationship Building",
    teTitle: "సామాజిక నైపుణ్యాలు & సంబంధాల నిర్మాణం",
    tag: "Connection",
    teTag: "సామాజిక బంధం",
    shortDesc: "Make friends naturally, talk safely and respectfully, and handle misunderstandings.",
    teShortDesc: "సహజంగా స్నేహాలు నిర్మించుకోండి, సురక్షితంగా మరియు గౌరవంగా మాట్లాడండి, అపోహలను పరిష్కరించండి.",
    intro: {
      en: "Healthy relationships—with friends, family, elders, and teammates—make everyday life happier and more supportive. Social confidence grows when you combine warm friendliness with clear respect and healthy personal boundaries.",
      te: "స్నేహితులు, కుటుంబం, పెద్దలు మరియు సహోద్యోగులతో ఆరోగ్యకరమైన సంబంధాలు జీవితాన్ని ఆనందంగా మరియు బలంగా ఉంచుతాయి. ఆత్మీయత, గౌరవం మరియు వ్యక్తిగత హద్దులను సమన్వయం చేసినప్పుడు సామాజిక ఆత్మవిశ్వాసం సహజంగా పెరుగుతుంది."
    },
    meaning: {
      en: "Social skills mean building genuine friendships, speaking respectfully across age groups, interacting safely with new people, and resolving misunderstandings kindly.",
      te: "సామాజిక నైపుణ్యాలు అంటే కొత్త స్నేహాలను నిర్మించుకోవడం, పెద్దలు మరియు చిన్నవారితో గౌరవంగా మాట్లాడటం, కొత్తవారితో సురక్షితంగా వ్యవహరించడం మరియు అపోహలను ప్రశాంతంగా పరిష్కరించడం."
    },
    situations: {
      en: [
        "Starting a friendship in a new college batch, neighborhood, or workplace.",
        "Having a brief, polite, and safe chat with a stranger in a public setting (e.g., bus stop, bookstore, event).",
        "Speaking respectfully with elders and parents while sharing your honest view calmly.",
        "Clearing up a misunderstanding with a friend before silence grows."
      ],
      te: [
        "కొత్త కళాశాల, కాలనీ లేదా కార్యాలయంలో స్నేహితులను సంపాదించుకోవడం.",
        "ప్రజా ప్రదేశాలలో లేదా కార్యక్రమాలలో కొత్తవారితో సురక్షితంగా, మర్యాదగా మాట్లాడటం.",
        "పెద్దలు మరియు తల్లిదండ్రులతో గౌరవంగా ఉంటూనే మన అభిప్రాయాన్ని ప్రశాంతంగా చెప్పడం.",
        "స్నేహితుల మధ్య వచ్చిన చిన్న అపోహను పెరగకముందే సర్దుబాటు చేసుకోవడం."
      ]
    },
    examples: {
      en: [
        "Safe Chat with a Stranger: Stick to light public topics (event, directions, book) and keep private details (home address, finances, passwords) private.",
        "Handling a Misunderstanding: 'Hey, I felt a bit confused about yesterday's message—can we clarify so there are no hard feelings?'"
      ],
      te: [
        "కొత్తవారితో సురక్షిత సంభాషణ: కార్యక్రమం, పుస్తకం లేదా దారి వంటి సాధారణ విషయాలే మాట్లాడండి; మీ వ్యక్తిగత చిరునామా లేదా గోప్యమైన వివరాలు పంచుకోకండి.",
        "అపోహను సరిదిద్దడం: 'నిన్నటి మాటపై నాకు చిన్న సందేహం వచ్చింది, మనం ఒకసారి ప్రశాంతంగా మాట్లాడుకుందామా?' అని అడగడం."
      ]
    },
    techniques: {
      en: [
        "Making New Friends: Show up consistently in shared spaces (clubs, classes, walks), remember names, and follow up kindly.",
        "Talking Safely with Strangers: Be polite and friendly in open public spaces while protecting personal privacy and trusting your instincts.",
        "Elders, Friends & Family: Offer polite greetings and patience to elders; reliability and humor to friends; appreciation and listening to family.",
        "Social Confidence: Remember that almost everyone appreciates a genuine smile—you don't need to be an extrovert.",
        "Handling Misunderstandings: Clarify privately, assume positive intent first, and focus on repairing trust rather than blaming."
      ],
      te: [
        "కొత్త స్నేహాలు: తరచుగా కలిసే చోట చిరునవ్వుతో పలకరించి, వారి పేర్లను గుర్తుంచుకోండి.",
        "కొత్తవారితో సురక్షిత సరిహద్దులు: ప్రజా ప్రదేశాలలో మర్యాదగా ఉంటూనే వ్యక్తిగత గోప్యతను మరియు భద్రతను కాపాడుకోండి.",
        "పెద్దలు, స్నేహితులు & కుటుంబం: పెద్దలతో వినయంగా, స్నేహితులతో నమ్మకంగా, కుటుంబంతో ప్రేమగా మరియు ఓర్పుగా వ్యవహరించండి.",
        "సామాజిక ఆత్మవిశ్వాసం: అందరినీ ఆకట్టుకోవాలని కాకుండా, ఒక మంచి వ్యక్తిగా ఆత్మీయంగా మాట్లాడటంపై దృష్టి పెట్టండి.",
        "అపోహల పరిష్కారం: నిందలు వేయకుండా వ్యక్తిగతంగా, శాంతంగా మాట్లాడి స్పష్టత తెచ్చుకోండి."
      ]
    },
    dailyActivity: {
      en: "Send one thoughtful check-in message to a friend or family member you haven't spoken to recently, or greet someone politely by name today.",
      te: "చాలా రోజులుగా మాట్లాడని ఒక స్నేహితునికి లేదా కుటుంబ సభ్యునికి ఆత్మీయంగా పలకరింపు మెసేజ్ పంపండి, లేదా ఈ రోజు ఒకరిని పేరుతో గౌరవంగా పలకరించండి."
    },
    reflectionQuestions: {
      en: [
        "What makes me feel comfortable and respected when meeting someone new?",
        "How do I protect my personal safety and boundaries when chatting in unfamiliar settings?",
        "Is there a small misunderstanding I can clear up kindly this week?"
      ],
      te: [
        "కొత్తవారిని కలిసినప్పుడు నాకు సౌకర్యంగా మరియు గౌరవంగా అనిపించే విషయాలు ఏమిటి?",
        "కొత్త పరిచయాలలో నా వ్యక్తిగత భద్రత మరియు హద్దులను నేను ఎలా కాపాడుకుంటున్నాను?",
        "ఈ వారం నేను ప్రశాంతంగా సరిదిద్దుకోగల చిన్న అపోహ ఏదైనా ఉందా?"
      ]
    },
    takeaway: {
      en: "Strong relationships are built through everyday respect, safe boundaries, and the courage to clarify kindly.",
      te: "బలమైన సంబంధాలు రోజువారీ గౌరవం, సురక్షిత హద్దులు మరియు ప్రేమతో స్పష్టత తెచ్చుకునే స్వభావం ద్వారా నిర్మించబడతాయి."
    }
  },
  {
    id: "listening-skills",
    title: "Listening & Understanding People",
    teTitle: "శ్రద్ధగా వినడం & ఇతరులను అర్థం చేసుకోవడం",
    tag: "Deep Listening",
    teTag: "లోతైన శ్రద్ధ",
    shortDesc: "Practice active listening without interrupting, explore perspectives, and clarify calmly.",
    teShortDesc: "మధ్యలో ఆపకుండా శ్రద్ధగా వినండి, ఇతరుల దృక్కోణాన్ని అర్థం చేసుకోండి, స్పష్టత కోసం ప్రశ్నించండి.",
    intro: {
      en: "Most of us listen only long enough to think of what we want to say next. Yet when someone truly listens to us without interrupting, we immediately feel valued and understood. Deep listening is one of the highest forms of respect.",
      te: "మనలో చాలామంది ఎదుటివారు చెప్పేది పూర్తిగా వినకముందే మనం ఏం సమాధానం చెప్పాలో ఆలోచిస్తాము. కానీ మధ్యలో ఆపకుండా పూర్తిగా విన్నప్పుడు ఎదుటివారికి మనపై ఎంతో నమ్మకం మరియు గౌరవం కలుగుతాయి."
    },
    meaning: {
      en: "Active listening means giving full attention to the speaker's words and feelings, avoiding interruptions, asking clarifying questions, and respecting different perspectives.",
      te: "శ్రద్ధగా వినడం అంటే మాట్లాడేవారి మాటలు మరియు భావాలపై పూర్తి ధ్యాస పెట్టడం, మధ్యలో ఆపకపోవడం, స్పష్టత కోసం ప్రశ్నలు అడగడం మరియు భిన్న దృక్కోణాలను గౌరవించడం."
    },
    situations: {
      en: [
        "A friend shares frustration about their day and wants to be heard, not lectured.",
        "Two teammates hold different opinions on how to solve a task.",
        "Someone explains instructions quickly and you want to be sure you understood accurately.",
        "Wanting to jump in with your own story before the speaker finishes theirs."
      ],
      te: [
        "స్నేహితుడు తన బాధను పంచుకుంటున్నప్పుడు సలహాల కంటే వినే వ్యక్తిని కోరుకున్నప్పుడు.",
        "ఒక పనిని పూర్తి చేయడంలో ఇద్దరు సహోద్యోగులకు వేర్వేరు అభిప్రాయాలు ఉన్నప్పుడు.",
        "ఎవరైనా త్వరగా సూచనలు ఇచ్చినప్పుడు అవి సరిగ్గా అర్థమయ్యాయో లేదో నిర్ధారించుకోవడానికి.",
        "ఎదుటివారు పూర్తి చేయకముందే మన కథ చెప్పాలని అనిపించినప్పుడు."
      ]
    },
    examples: {
      en: [
        "Clarifying Question: 'Just to make sure I understood—are you saying we should finish the summary before Friday?'",
        "Empathetic Listening: 'It makes sense that you felt tired after all that travel. Take your time telling me what happened.'"
      ],
      te: [
        "స్పష్టత ప్రశ్న: 'నాకు సరిగ్గా అర్థమైందో లేదో చూడండి—శుక్రవారం లోపు సారాంశం పూర్తి చేయాలని మీరు చెబుతున్నారా?'",
        "సానుభూతితో వినడం: 'అంత ప్రయాణం తర్వాత మీకు అలసటగా అనిపించడం సహజమే, నిదానంగా చెప్పండి నేను వింటున్నాను.'"
      ]
    },
    techniques: {
      en: [
        "Active Listening Posture: Face the speaker, keep distractions away, and nod gently to show presence.",
        "Wait Before Replying: Count a quiet 2 seconds after they stop speaking so you don't cut off their final thought.",
        "Understand Different Perspectives: Ask yourself, 'Why does this matter from their point of view?'",
        "Ask Clarifying Questions: Use 'Could you share an example?' or 'What part feels most important to you?'",
        "Paraphrase Briefly: Repeat back the core idea in your own words before giving advice or disagreeing."
      ],
      te: [
        "శ్రద్ధగా వినే భంగిమ: ఫోన్ పక్కన పెట్టి, మాట్లాడేవారి వైపు తిరిగి మృదువైన ధ్యాసతో వినండి.",
        "సమాధానం చెప్పే ముందు 2 సెకన్లు ఆగండి: వారు పూర్తిగా మాట్లాడిన తర్వాత కాసేపు ఆగడం వల్ల వారి ఆలోచనకు భంగం కలగదు.",
        "భిన్న కోణాలను అర్థం చేసుకోండి: 'వారి పరిస్థితి నుండి చూస్తే ఇది ఎందుకు ముఖ్యంగా అనిపిస్తోంది?' అని ఆలోచించండి.",
        "స్పష్టత ప్రశ్నలు అడగండి: 'దీనికి ఒక ఉదాహరణ చెబుతారా?' లేదా 'ఇందులో మీకు అత్యంత ముఖ్యమైన విషయం ఏది?' అని అడగండి.",
        "సారాంశాన్ని చెప్పండి: మీ అభిప్రాయం చెప్పే ముందు వారు చెప్పిన ముఖ్య విషయాన్ని క్లుప్తంగా నిర్ధారించండి."
      ]
    },
    dailyActivity: {
      en: "In one conversation today, ask at least one clarifying question and wait two full seconds before sharing your own opinion.",
      te: "ఈ రోజు ఒక సంభాషణలో కనీసం ఒక్క స్పష్టత ప్రశ్న అడగండి మరియు మీ అభిప్రాయం చెప్పే ముందు 2 సెకన్లు ఆగి వినండి."
    },
    reflectionQuestions: {
      en: [
        "Do I usually listen to understand, or listen to reply quickly?",
        "How can I show patience when someone's viewpoint differs from mine?",
        "What clarifying question helped me avoid confusion recently?"
      ],
      te: [
        "నేను సాధారణంగా అర్థం చేసుకోవడానికి వింటానా, లేక త్వరగా సమాధానం చెప్పడానికి వింటానా?",
        "ఎదుటివారి అభిప్రాయం నాకు భిన్నంగా ఉన్నప్పుడు నేను ఎలా సహనాన్ని చూపగలను?",
        "ఇటీవల గందరగోళాన్ని నివారించడానికి నాకు సహాయపడిన స్పష్టత ప్రశ్న ఏది?"
      ]
    },
    takeaway: {
      en: "When you listen without interrupting and ask to understand, people open up—and misunderstandings disappear.",
      te: "మధ్యలో ఆపకుండా అర్థం చేసుకునే ఉద్దేశంతో విన్నప్పుడు ఇతరులు మనస్సు విప్పి మాట్లాడుతారు; అపోహలు దూరమవుతాయి."
    }
  },
  {
    id: "body-language",
    title: "Body Language & Confidence",
    teTitle: "శరీర భాష & ఆత్మవిశ్వాస భంగిమ",
    tag: "Nonverbal Presence",
    teTag: "భావ వ్యక్తీకరణ",
    shortDesc: "Use comfortable eye contact, open posture, natural gestures, and calm expressions.",
    teShortDesc: "సౌకర్యవంతమైన కంటి చూపు, సరళమైన భంగిమ, సహజ హావభావాలు మరియు ప్రశాంత ముఖ కవళికలను అభ్యసించండి.",
    intro: {
      en: "Before we speak a single word, our posture, facial expression, and eye contact communicate how calm and attentive we feel. Gentle, natural body language doesn't mean acting stiff—it simply helps your outside presence support your inner confidence.",
      te: "మనం ఒక్క మాట మాట్లాడకముందే మన భంగిమ, ముఖ కవళికలు మరియు కంటి చూపు మనం ఎంత ప్రశాంతంగా మరియు శ్రద్ధగా ఉన్నామో తెలియజేస్తాయి. సహజమైన శరీర భాష అంటే బిగుతుగా ఉండటం కాదు; అది మీ ఆత్మవిశ్వాసానికి సహాయపడుతుంది."
    },
    meaning: {
      en: "Body language is nonverbal communication—posture, eye contact, facial expressions, and hand gestures—that supports clear, confident, and respectful interaction.",
      te: "శరీర భాష అంటే మాటలు లేకుండా భంగిమ, కంటి చూపు, చిరునవ్వు మరియు చేతుల కదలికల ద్వారా గౌరవాన్ని, ఆత్మవిశ్వాసాన్ని వ్యక్తం చేయడం."
    },
    situations: {
      en: [
        "Walking into a classroom, interview, or community hall.",
        "Listening to someone while sitting at a desk or table.",
        "Explaining a concept using relaxed, open hand gestures.",
        "Noticing tense habits like crossed arms, slouching, or looking down continuously."
      ],
      te: [
        "తరగతి గది, ఇంటర్వ్యూ లేదా సభలోకి అడుగుపెడుతున్నప్పుడు.",
        "బల్ల వద్ద కూర్చుని ఇతరుల మాటలను వింటున్నప్పుడు.",
        "చేతులతో సహజమైన హావభావాలు చూపుతూ ఒక విషయాన్ని వివరిస్తున్నప్పుడు.",
        "చేతులు కట్టుకోవడం, వంగిపోవడం లేదా ఎప్పుడూ క్రిందకి చూడటం వంటి అలవాట్లను గమనించినప్పుడు."
      ]
    },
    examples: {
      en: [
        "Eye Contact Tip: Look gently near the bridge of the nose or eyes for 3–4 seconds, then glance naturally as you think—comfortable and respectful, never staring.",
        "Confident Presentation: Feet balanced, shoulders relaxed back, open palms when explaining ideas, and a calm, welcoming expression."
      ],
      te: [
        "కంటి చూపు సూచన: ఎదుటివారిని అసౌకర్యానికి గురిచేయకుండా 3–4 సెకన్లు మృదువుగా చూస్తూ మాట్లాడండి.",
        "ఆత్మవిశ్వాస ప్రదర్శన: పాదాలను సమానంగా ఉంచి, భుజాలను వెనుకకు సడలించి, ప్రశాంతమైన చిరునవ్వుతో విషయాన్ని వివరించండి."
      ]
    },
    techniques: {
      en: [
        "Comfortable Eye Contact: Offer warm eye contact when greeting and listening; look away briefly and naturally when thinking.",
        "Balanced Posture: Imagine a gentle string lifting the top of your head while letting your shoulders drop softly.",
        "Facial Expressions: Relax your forehead and carry a slight, approachable smile when meeting people.",
        "Natural Hand Gestures: Keep hands visible and use calm, open gestures to emphasize key points—avoid fidgeting with pens or keys.",
        "Read Basic Nonverbal Cues: Notice when someone leans in (interested) or steps back/looks at a clock (needs space or time)."
      ],
      te: [
        "మృదువైన కంటి చూపు: పలకరించేటప్పుడు మరియు వినేటప్పుడు మృదువుగా కళ్ళలోకి చూడండి; ఆలోచించేటప్పుడు సహజంగా పక్కకు చూడవచ్చు.",
        "సమతుల్య భంగిమ: వెన్నును ప్రశాంతంగా నిటారుగా ఉంచి, భుజాలను బరువు లేకుండా సడలించండి.",
        "ముఖ కవళికలు: నుదురుపై ముడతలు లేకుండా ప్రశాంతమైన, ఆత్మీయమైన చిరునవ్వుతో ఉండండి.",
        "చేతుల కదలికలు: చేతులను జేబుల్లో లేదా కట్టుకుని ఉంచకుండా, మాట్లాడేటప్పుడు సహజంగా కదిలించండి.",
        "ఇతరుల సంకేతాలను గమనించండి: ఎదుటివారు ముందుకు వంగి వింటే ఆసక్తిగా ఉన్నారని, సమయం చూస్తుంటే ముగించాలని అర్థం చేసుకోండి."
      ]
    },
    dailyActivity: {
      en: "Complete the 5-Point Pre-Conversation Posture & Presence Check below before your next meeting, class, or phone/video call.",
      te: "మీ తదుపరి క్లాస్, మీటింగ్ లేదా వీడియో కాల్‌కు ముందు క్రింద ఉన్న 5-అంశాల శరీర భంగిమ చెక్‌లిస్ట్‌ను ఒకసారి పూర్తి చేయండి."
    },
    reflectionQuestions: {
      en: [
        "What happens to my posture when I feel tired or unsure?",
        "How does sitting upright and relaxing my shoulders change how steady my voice sounds?",
        "Which nonverbal habit (eye contact, smiling, or open hands) do I want to practice this week?"
      ],
      te: [
        "అలసిపోయినప్పుడు లేదా సందేహంగా ఉన్నప్పుడు నా శరీర భంగిమ ఎలా మారుతుంది?",
        "నిటారుగా కూర్చుని భుజాలను సడలించినప్పుడు నా స్వరంలో ఎలాంటి మార్పు వస్తుంది?",
        "ఈ వారం నేను ప్రాక్టీస్ చేయాలనుకుంటున్న శరీర భాష అలవాటు ఏది (కంటి చూపు, చిరునవ్వు, లేదా భంగిమ)?"
      ]
    },
    takeaway: {
      en: "Calm, open body language sends two powerful messages at once: to others that you respect them, and to your own mind that you are steady.",
      te: "ప్రశాంతమైన శరీర భాష ఎదుటివారికి గౌరవాన్ని తెలియజేస్తుంది మరియు మీ మనస్సుకు స్థిరమైన ఆత్మవిశ్వాసాన్ని ఇస్తుంది."
    }
  },
  {
    id: "leadership-decision-making",
    title: "Leadership & Decision Making",
    teTitle: "నాయకత్వం & బాధ్యతాయుత నిర్ణయాలు",
    tag: "Ownership & Vision",
    teTag: "బాధ్యత & దృష్టికోణం",
    shortDesc: "Lead with responsibility, support teamwork, solve problems, and plan tasks clearly.",
    teShortDesc: "బాధ్యతతో నడిపించండి, బృంద స్ఫూర్తికి సహకరించండి, సమస్యలను పరిష్కరించి పనులను స్పష్టంగా ప్లాన్ చేయండి.",
    intro: {
      en: "Leadership does not require a fancy title or bossing others around. Anyone shows leadership when they take responsibility for their actions, make thoughtful decisions, organize tasks clearly, and help a team move forward together.",
      te: "నాయకత్వం అంటే పెద్ద పదవి ఉండటం లేదా ఇతరులపై ఆజమాయిషీ చేయడం కాదు. తమ బాధ్యతలను స్వీకరించి, ఆలోచనాత్మక నిర్ణయాలు తీసుకుంటూ, బృందాన్ని కలిసికట్టుగా ముందుకు నడిపించే ప్రతి ఒక్కరూ నాయకులే."
    },
    meaning: {
      en: "Leadership and decision-making mean choosing fair, responsible actions, organizing shared work clearly, supporting teammates, and owning results without blame.",
      te: "నాయకత్వం & నిర్ణయాత్మకత అంటే బాధ్యతాయుతమైన నిర్ణయాలు తీసుకోవడం, పనులను క్రమబద్ధంగా ప్లాన్ చేయడం, బృందానికి సహకరించడం మరియు తప్పులు జరిగితే ఇతరులను నిందించకుండా బాధ్యత వహించడం."
    },
    situations: {
      en: [
        "Working on a group assignment where no one is sure who is doing what.",
        "Choosing between two competing commitments for your weekend or study time.",
        "Admitting an honest mistake early and proposing a clear fix.",
        "Encouraging a quiet teammate so everyone's strengths are included."
      ],
      te: [
        "గ్రూప్ ప్రాజెక్ట్‌లో ఎవరు ఏ పని చేయాలో స్పష్టత లేనప్పుడు.",
        "వారాంతంలో లేదా చదువు సమయంలో రెండు ముఖ్యమైన పనులలో ఒకదాన్ని ఎంచుకోవాల్సి వచ్చినప్పుడు.",
        "పొరపాటు జరిగినప్పుడు దాన్ని నిజాయితీగా ఒప్పుకుని పరిష్కారాన్ని సూచించినప్పుడు.",
        "మౌనంగా ఉన్న బృంద సభ్యుడిని ప్రోత్సహించి అందరినీ భాగస్వాములను చేసినప్పుడు."
      ]
    },
    examples: {
      en: [
        "Teamwork Organization: 'Let's list our 3 deliverables, assign clear owners, and do a 5-minute check-in on Thursday.'",
        "Responsible Decision-Making: Compare (1) Impact on others, (2) Long-term goal alignment, and (3) Realistic time required before deciding."
      ],
      te: [
        "టీమ్‌వర్క్ ప్రణాళిక: 'మన 3 ముఖ్య పనులను రాసుకుని, ఎవరి బాధ్యత వారికి ఇచ్చి, గురువారం 5 నిమిషాలు సమీక్షించుకుందాం.'",
        "బాధ్యతాయుత నిర్ణయం: ఒక నిర్ణయం తీసుకునే ముందు అది (1) ఇతరులపై ఎలాంటి ప్రభావం చూపుతుంది, (2) మన లక్ష్యానికి ఎంత ఉపయోగపడుతుంది అని ఆలోచించండి."
      ]
    },
    techniques: {
      en: [
        "Leadership Mindset: Focus on 'How can I make this smoother for everyone?' rather than 'Who is in charge?'",
        "Responsible Decision-Making (PAUSE Model): Define the choice, gather key facts, weigh short vs. long-term effects, and decide cleanly.",
        "Teamwork & Appreciation: Credit teammates openly for their ideas and share clear timelines.",
        "Practical Problem Solving: Break a big blocker into root cause, two options, and one immediate test step.",
        "Taking Responsibility & Planning: Own outcomes without excuses, break plans into milestones, and track tasks visibly."
      ],
      te: [
        "నాయకత్వ దృక్పథం: 'అధికారం ఎవరిది?' అని కాకుండా 'అందరికీ ఈ పని సులభంగా ఎలా జరుగుతుంది?' అని ఆలోచించండి.",
        "బాధ్యతాయుత నిర్ణయం: ఎంపికను స్పష్టంగా చూసి, వాస్తవాలను సేకరించి, దీర్ఘకాలిక ఫలితాన్ని బట్టి నిర్ణయం తీసుకోండి.",
        "టీమ్‌వర్క్ & ప్రోత్సాహం: సహోద్యోగుల మంచి ఆలోచనలను బహిరంగంగా అభినందించండి మరియు సమయాన్ని స్పష్టంగా పంచుకోండి.",
        "సమస్య పరిష్కారం: పెద్ద సమస్యకు మూల కారణాన్ని గుర్తించి, రెండు ప్రత్యామ్నాయాలను ఆలోచించి ఒక అడుగు వేయండి.",
        "బాధ్యత & ప్రణాళిక: సాకులు చెప్పకుండా బాధ్యత తీసుకోండి; పనిని చిన్న దశలుగా ప్లాన్ చేసి క్రమంగా పూర్తి చేయండి."
      ]
    },
    dailyActivity: {
      en: "Use the Decision Clarity Helper below to clarify one upcoming personal or team decision and write down its next responsible step.",
      te: "క్రింద ఉన్న నిర్ణయ స్పష్టత సహాయకారిని ఉపయోగించి మీ రాబోయే ఒక వ్యక్తిగత లేదా బృంద పనిని స్పష్టంగా ప్లాన్ చేసుకోండి."
    },
    reflectionQuestions: {
      en: [
        "Where in my life or work can I take calm ownership instead of waiting for someone else?",
        "What decision have I been delaying that needs 5 minutes of clear fact-checking?",
        "How can I support a teammate, friend, or family member better this week?"
      ],
      te: [
        "ఇతరుల కోసం ఎదురుచూడకుండా నేను ప్రశాంతంగా బాధ్యత తీసుకోగల సందర్భం ఏది?",
        "కొద్దిపాటి పరిశీలన తర్వాత నేను తీసుకోగల ఆలస్యమైన నిర్ణయం ఏమిటి?",
        "ఈ వారం నేను ఒక సహోద్యోగికి, స్నేహితునికి లేదా కుటుంబ సభ్యునికి ఎలా సహాయపడగలను?"
      ]
    },
    takeaway: {
      en: "Real leadership is calm clarity in action—planning thoughtfully, respecting your team, and owning your choices with integrity.",
      te: "నిజమైన నాయకత్వం అంటే స్పష్టమైన ప్రణాళిక, బృందం పట్ల గౌరవం మరియు నిజాయితీతో కూడిన బాధ్యతాయుత నిర్ణయాలు తీసుకోవడం."
    }
  }
];

/* ---------- 3B. Chapter 11 (Speaking) & Chapter 12 (Communication) Sub-Lessons ---------- */
const SPEAKING_SUB_LESSONS = [
  {
    id: "sp-1",
    title: "How to Talk to Anyone",
    teTitle: "ఎవరితోనైనా సులభంగా ఎలా మాట్లాడాలి",
    enExplanation: "Talking to someone new does not require clever jokes or perfect English. A warm smile, simple greeting, and genuine curiosity about the other person help you connect effortlessly with classmates, neighbors, or coworkers.",
    teExplanation: "కొత్తవారితో మాట్లాడటానికి ప్రత్యేకమైన తెలివితేటలు లేదా కఠినమైన ఇంగ్లీష్ అవసరం లేదు. మృదువైన చిరునవ్వు, సాధారణ పలకరింపు మరియు ఎదుటివారి పట్ల నిజాయితీ ఆసక్తి ఉంటే చాలు.",
    examples: [
      { en: "At a training session: 'Hi! Are you also attending this workshop for the first time?'", te: "ఒక వర్క్‌షాప్‌లో: 'హాయ్! మీరు కూడా ఈ వర్క్‌షాప్‌కు మొదటిసారి వస్తున్నారా?'" },
      { en: "In an office or campus: 'Good morning! How is your week going so far?'", te: "ఆఫీస్ లేదా కాలేజీలో: 'గుడ్ మార్నింగ్! ఈ వారం ఎలా గడుస్తోంది?'" }
    ],
    steps: {
      en: [
        "Relax your shoulders and offer a friendly smile.",
        "Start with a simple greeting ('Hello' / 'Good morning' / 'Hi there!').",
        "Comment briefly on your shared surroundings.",
        "Ask one easy open-ended question."
      ],
      te: [
        "భుజాలను సడలించి స్నేహపూర్వక చిరునవ్వుతో ఉండండి.",
        "సాధారణ పలకరింపుతో ప్రారంభించండి ('హలో' లేదా 'నమస్తే').",
        "ఇద్దరికీ సంబంధించిన పరిసరాల గురించి చిన్న మాట చెప్పండి.",
        "ఒక సులభమైన ప్రశ్న అడగండి."
      ]
    },
    practiceSentences: [
      { en: "Hi, I'm Arun. Nice to meet you! What brings you here today?", te: "హాయ్, నా పేరు అరుణ్. మిమ్మల్ని కలవడం సంతోషంగా ఉంది! ఈ రోజు మీరు ఇక్కడికి ఎలా వచ్చారు?" },
      { en: "That sounds really interesting—how did you get started with that?", te: "అది చాలా ఆసక్తికరంగా ఉంది—మీరు దాన్ని ఎలా ప్రారంభించారు?" }
    ],
    exercise: {
      en: "Today, greet one person you usually just walk past and add one friendly question about their day.",
      te: "ఈ రోజు మీరు సాధారణంగా చూసి వెళ్ళే ఒకరిని చిరునవ్వుతో పలకరించి, వారి రోజు గురించి ఒక చిన్న ప్రశ్న అడగండి."
    },
    reflections: {
      en: ["What holds me back most when greeting someone new?", "How did the other person react when I smiled first?"],
      te: ["కొత్తవారిని పలకరించడానికి నన్ను ఎక్కువగా వెనక్కి లాగే విషయం ఏమిటి?", "నేను ముందుగా చిరునవ్వుతో పలకరించినప్పుడు వారు ఎలా స్పందించారు?"]
    }
  },
  {
    id: "sp-2",
    title: "Daily Speaking Practice",
    teTitle: "రోజువారీ మాట్లాడే అభ్యాసం",
    enExplanation: "Speaking improves through small daily repetition rather than occasional long speeches. Five quiet minutes of speaking aloud every day trains your tongue, breath, and confidence.",
    teExplanation: "ఎప్పుడో ఒకసారి పెద్దగా ప్రసంగించడం కంటే, ప్రతి రోజూ కేవలం 5 నిమిషాలు బిగ్గరగా మాట్లాడి అభ్యాసం చేయడం వల్ల స్వరం, శ్వాస మరియు ఆత్మవిశ్వాసం వేగంగా మెరుగుపడతాయి.",
    examples: [
      { en: "Morning Mirror Routine: Summarize what you plan to do today in 4 clear sentences.", te: "ఉదయం అద్దం ముందు: ఈ రోజు మీరు చేయబోయే పనులను 4 స్పష్టమైన వాక్యాలలో చెప్పడం." },
      { en: "Evening Recap: Speak aloud for 2 minutes about one good thing you learned today.", te: "సాయంత్రం సమీక్ష: ఈ రోజు మీరు నేర్చుకున్న ఒక మంచి విషయాన్ని 2 నిమిషాలు బిగ్గరగా చెప్పడం." }
    ],
    steps: {
      en: [
        "Choose a fixed 5-minute time daily (e.g., after morning water).",
        "Pick one simple topic or read 1 short paragraph aloud.",
        "Speak slowly enough to hear every word clearly.",
        "Note one word or phrase you want to say smoother tomorrow."
      ],
      te: [
        "రోజూ ఒకే 5 నిమిషాల సమయాన్ని ఎంచుకోండి.",
        "ఒక చిన్న అంశాన్ని ఎంచుకుని లేదా ఒక పేరాను బిగ్గరగా చదవండి.",
        "ప్రతి పదం స్పష్టంగా వినిపించేలా నెమ్మదిగా మాట్లాడండి.",
        "రేపు ఇంకా బాగా చెప్పాలనుకునే ఒక వాక్యాన్ని గమనించండి."
      ]
    },
    practiceSentences: [
      { en: "Today my main priority is to finish my study plan calmly and take a short evening walk.", te: "ఈ రోజు నా ముఖ్య లక్ష్యం నా చదువును ప్రశాంతంగా పూర్తి చేసి సాయంత్రం కొద్దిసేపు నడవడం." },
      { en: "Every day I practice speaking clearly for five minutes without rushing.", te: "ప్రతి రోజూ నేను తొందరపడకుండా ఐదు నిమిషాలు స్పష్టంగా మాట్లాడటం ప్రాక్టీస్ చేస్తున్నాను." }
    ],
    exercise: {
      en: "Use the Daily 5-Minute Speaking Challenge timer below right now and speak about your day aloud.",
      te: "క్రింద ఉన్న 5-నిమిషాల మాట్లాడే ఛాలెంజ్ టైమర్‌ను ప్రారంభించి మీ రోజు గురించి బిగ్గరగా మాట్లాడండి."
    },
    reflections: {
      en: ["Which time of day is easiest for my 5-minute speaking habit?", "Did my voice feel steadier in minute 3 than minute 1?"],
      te: ["నా 5-నిమిషాల అభ్యాసానికి రోజులో ఏ సమయం సులభంగా ఉంటుంది?", "మొదటి నిమిషం కంటే మూడో నిమిషంలో నా స్వరం మరింత స్థిరంగా అనిపించిందా?"]
    }
  },
  {
    id: "sp-3",
    title: "English Speaking Practice",
    teTitle: "ఇంగ్లీష్ మాట్లాడే అభ్యాసం",
    enExplanation: "Many learners understand English in their head but freeze while speaking because they translate long sentences word-for-word. Start with short, everyday English sentences instead of complex grammar.",
    teExplanation: "చాలామందికి ఇంగ్లీష్ అర్థమవుతుంది కానీ మాట్లాడేటప్పుడు మనస్సులో పొడవైన వాక్యాలను అనువదించడానికి ప్రయత్నించి ఆగిపోతారు. పెద్ద గ్రామర్ గురించి ఆందోళన పడకుండా చిన్న, సరళమైన ఇంగ్లీష్ వాక్యాలతో మొదలుపెట్టండి.",
    examples: [
      { en: "Instead of struggling for fancy words: 'Could you please explain that one more time?'", te: "కఠినమైన పదాల కోసం ఆలోచించకుండా: 'దయచేసి దాన్ని ఇంకొకసారి వివరిస్తారా?'" },
      { en: "Polite everyday phrase: 'Let me check and get back to you in ten minutes.'", te: "రోజువారీ మర్యాద వాక్యం: 'నేను ఒకసారి చూసి పది నిమిషాల్లో మీకు చెబుతాను.'" }
    ],
    steps: {
      en: [
        "Learn 3 practical everyday sentences rather than 20 random words.",
        "Think in short subject + verb + object blocks ('I enjoy learning', 'Let us start').",
        "Speak each sentence aloud 3 times comfortably.",
        "Accept minor grammar slips as normal steps while learning."
      ],
      te: [
        "20 కఠిన పదాల కంటే 3 ఉపయోగకరమైన రోజువారీ వాక్యాలు నేర్చుకోండి.",
        "చిన్న చిన్న వాక్యాలలో ఆలోచించండి ('I enjoy learning', 'Let us start').",
        "ప్రతి వాక్యాన్ని 3 సార్లు ప్రశాంతంగా బిగ్గరగా చెప్పండి.",
        "చిన్న పొరపాట్లు రావడం నేర్చుకునే ప్రక్రియలో సహజమని గుర్తుంచుకోండి."
      ]
    },
    practiceSentences: [
      { en: "I am improving my English step by step every day.", te: "నేను ప్రతి రోజూ అడుగు అడుగునా నా ఇంగ్లీష్‌ను మెరుగుపరుచుకుంటున్నాను." },
      { en: "Thank you for your patience—could you speak a little slower, please?", te: "మీ సహనానికి ధన్యవాదాలు—దయచేసి కొంచెం నెమ్మదిగా మాట్లాడగలరా?" }
    ],
    exercise: {
      en: "Speak 5 simple sentences in English describing the room you are sitting in right now.",
      te: "మీరు ఇప్పుడు కూర్చున్న గది గురించి 5 సరళమైన ఇంగ్లీష్ వాక్యాలు బిగ్గరగా చెప్పండి."
    },
    reflections: {
      en: ["Which everyday English situation makes me hesitate most?", "What 3 short English phrases can I use confidently this week?"],
      te: ["ఏ ఇంగ్లీష్ సందర్భంలో నేను ఎక్కువగా సంకోచిస్తున్నాను?", "ఈ వారం నేను ఆత్మవిశ్వాసంతో ఉపయోగించగల 3 చిన్న ఇంగ్లీష్ వాక్యాలు ఏవి?"]
    }
  },
  {
    id: "sp-4",
    title: "Self-Introduction",
    teTitle: "ఆత్మవిశ్వాసంతో స్వీయ పరిచయం",
    enExplanation: "A memorable self-introduction takes only 30–45 seconds. Organize it cleanly into Present (who you are & what you do), Past (relevant background or skill), and Future (what you enjoy or aim to build).",
    teExplanation: "మంచి స్వీయ పరిచయానికి 30–45 సెకన్లు చాలు. దాన్ని వర్తమానం (మీరు ఎవరు & ఏం చేస్తున్నారు), గతం (మీ నేపథ్యం లేదా నైపుణ్యం), భవిష్యత్తు (మీ ఆసక్తి లేదా లక్ష్యం) అనే మూడు భాగాలుగా చెప్పండి.",
    examples: [
      { en: "College/Job Intro: 'Hello! I'm Priya, a final-year computer science student. Recently I built a small mental wellness web project, and I'm excited to grow in front-end development.'", te: "కాలేజీ/ఇంటర్వ్యూ పరిచయం: 'నమస్కారం! నా పేరు ప్రియ, నేను కంప్యూటర్ సైన్స్ చివరి సంవత్సరం చదువుతున్నాను. ఇటీవల ఒక వెబ్ ప్రాజెక్ట్ చేశాను, ఫ్రంట్-ఎండ్ డెవలప్‌మెంట్‌లో ఎదగాలని ఆశిస్తున్నాను.'" }
    ],
    steps: {
      en: [
        "Start with a warm greeting and your clear full name.",
        "State your current role, study, or main focus.",
        "Share 1 recent skill, achievement, or learning experience.",
        "Close with your goal and a polite 'Thank you.'"
      ],
      te: [
        "ఆత్మీయమైన పలకరింపుతో పాటు మీ పేరును స్పష్టంగా చెప్పండి.",
        "మీ ప్రస్తుత చదువు, ఉద్యోగం లేదా పనిని తెలియజేయండి.",
        "మీరు నేర్చుకున్న ఒక నైపుణ్యం లేదా అనుభవాన్ని పంచుకోండి.",
        "మీ లక్ష్యాన్ని చెప్పి గౌరవంగా 'ధన్యవాదాలు' అని ముగించండి."
      ]
    },
    practiceSentences: [
      { en: "Good morning! My name is Kiran, and I enjoy learning practical skills and collaborating with teams.", te: "శుభోదయం! నా పేరు కిరణ్, ఆచరణాత్మక నైపుణ్యాలు నేర్చుకోవడం మరియు బృందంతో కలిసి పనిచేయడం నాకు చాలా ఇష్టం." }
    ],
    exercise: {
      en: "Fill out the 3-Part Self-Introduction Builder below and practice speaking your personalized script twice.",
      te: "క్రింద ఉన్న స్వీయ పరిచయం బిల్డర్‌లో మీ వివరాలు నింపి, మీ స్వంత పరిచయాన్ని రెండుసార్లు ప్రాక్టీస్ చేయండి."
    },
    reflections: {
      en: ["Does my self-introduction sound natural or memorized like a robot?", "Which single strength do I want people to remember about me?"],
      te: ["నా స్వీయ పరిచయం సహజంగా ఉందా లేక బట్టీ పట్టినట్లు ఉందా?", "నలుగురు నా గురించి గుర్తుంచుకోవాలని నేను కోరుకునే ఒక మంచి గుణం ఏమిటి?"]
    }
  },
  {
    id: "sp-5",
    title: "Public Speaking",
    teTitle: "పబ్లిక్ స్పీకింగ్ ప్రాథమిక సూత్రాలు",
    enExplanation: "Standing in front of a group feels easier when you shift attention from 'Are they judging me?' to 'How can I make this helpful for them?' Keep slides or notes minimal and divide your talk into 3 clear points.",
    teExplanation: "నలుగురి ముందు మాట్లాడేటప్పుడు 'వారు నన్ను ఏమనుకుంటారో?' అని కాకుండా 'నేను చెప్పేది వారికి ఎంత ఉపయోగపడుతుంది?' అని ఆలోచిస్తే భయం తగ్గుతుంది. మీ ప్రసంగాన్ని 3 ముఖ్య అంశాలుగా విభజించుకోండి.",
    examples: [
      { en: "Opening Hook: 'Have you ever noticed how one 60-second pause can prevent an entire argument? Today let's look at three simple ways to do that.'", te: "ప్రారంభం: 'కేవలం 60 సెకన్ల ప్రశాంత విరామం ఒక పెద్ద వాదనను ఎలా ఆపగలదో ఎప్పుడైనా గమనించారా? ఈ రోజు అందుకు 3 సులభమైన మార్గాలు చూద్దాం.'" }
    ],
    steps: {
      en: [
        "Take 2 slow breaths before walking to the front.",
        "Look at friendly faces around the left, center, and right of the room.",
        "Organize your talk: Opening → 3 Key Points → Clear Closing.",
        "End cleanly with 'Thank you' instead of trailing off."
      ],
      te: [
        "వేదికపైకి వెళ్ళే ముందు 2 నెమ్మదైన శ్వాసలు తీసుకోండి.",
        "గదిలో ఎడమ, మధ్య, కుడి వైపులా ఉన్న స్నేహపూర్వక ముఖాలను చూడండి.",
        "ప్రారంభం → 3 ముఖ్య విషయాలు → స్పష్టమైన ముగింపు క్రమంలో మాట్లాడండి.",
        "'ధన్యవాదాలు' అని స్పష్టంగా ముగించండి."
      ]
    },
    practiceSentences: [
      { en: "Today I would like to share three simple ideas that make daily life calmer and clearer.", te: "ఈ రోజు రోజువారీ జీవితాన్ని మరింత ప్రశాంతంగా మార్చే మూడు సులభమైన ఆలోచనలను నేను పంచుకోవాలనుకుంటున్నాను." }
    ],
    exercise: {
      en: "Pick a random topic from the Topic Generator below and give a mini 60-second talk with an opening, 2 points, and a closing.",
      te: "క్రింద ఉన్న టాపిక్ జనరేటర్ నుండి ఒక అంశాన్ని ఎంచుకుని ప్రారంభం, 2 పాయింట్లు మరియు ముగింపుతో 60 సెకన్లు మాట్లాడండి."
    },
    reflections: {
      en: ["What helps me feel grounded in the first 10 seconds of speaking to a group?", "How can I make my closing sentence stronger?"],
      te: ["సమూహం ముందు మాట్లాడే మొదటి 10 సెకన్లలో నాకు ప్రశాంతతనిచ్చే విషయం ఏమిటి?", "నా ముగింపు వాక్యాన్ని మరింత స్పష్టంగా ఎలా చెప్పగలను?"]
    }
  },
  {
    id: "sp-6",
    title: "Voice & Pronunciation",
    teTitle: "స్వరం, స్పష్టత & ఉచ్చారణ",
    enExplanation: "A clear, pleasant voice comes from steady breathing and relaxed mouth/jaw muscles—not shouting. Pronouncing word endings crisply and varying your tone keeps listeners engaged.",
    teExplanation: "మంచి స్వరం అంటే గట్టిగా అరవడం కాదు; స్థిరమైన శ్వాస మరియు సడలించిన కండరాలతో పదాలు స్పష్టంగా పలకడం. ప్రతి పదం చివరి శబ్దాన్ని స్పష్టంగా పలికితే వినేవారికి సులభంగా అర్థమవుతుంది.",
    examples: [
      { en: "Clarity Check: Instead of mumbling 'Imgoinhome', say 'I am going home' with clean spacing between words.", te: "స్పష్టత: పదాలను కలిపి గజిబిజిగా కాకుండా ప్రతి పదాన్ని విడిగా, స్పష్టంగా పలకండి." }
    ],
    steps: {
      en: [
        "Unclench your jaw and take a gentle belly breath.",
        "Read 4 sentences slowly, exaggerating crisp consonants slightly.",
        "Raise or soften your voice slightly to emphasize important words.",
        "Avoid dropping volume at the end of sentences."
      ],
      te: [
        "దవడను సడలించి, పొట్టలోకి నెమ్మదైన శ్వాస తీసుకోండి.",
        "4 వాక్యాలను నెమ్మదిగా చదువుతూ ప్రతి అక్షరాన్ని స్పష్టంగా పలకండి.",
        "ముఖ్యమైన పదాల వద్ద స్వరంలో చిన్న మార్పు చూపించండి.",
        "వాక్యం చివర స్వరం తగ్గిపోకుండా చివరి పదం వరకు స్పష్టంగా పలకండి."
      ]
    },
    practiceSentences: [
      { en: "Clear speech is a gift to the listener—slow down and let every word breathe.", te: "స్పష్టమైన మాట వినేవారికి ఇచ్చే గౌరవం; నిదానంగా మాట్లాడుతూ ప్రతి పదానికి తగిన విరామం ఇవ్వండి." }
    ],
    exercise: {
      en: "Read the practice sentence above twice: first too fast, then 20% slower with crisp endings. Notice the difference.",
      te: "పై వాక్యాన్ని రెండుసార్లు చదవండి: మొదట వేగంగా, ఆ తర్వాత 20% నెమ్మదిగా స్పష్టంగా చదివి తేడాను గమనించండి."
    },
    reflections: {
      en: ["Do people sometimes ask me to repeat myself? Why?", "How does slowing down affect my pronunciation?"],
      te: ["ఎదుటివారు నన్ను మళ్ళీ చెప్పమని అడుగుతున్నారా? దానికి కారణం ఏమై ఉంటుంది?", "నెమ్మదిగా మాట్లాడటం నా ఉచ్చారణపై ఎలాంటి ప్రభావం చూపింది?"]
    }
  },
  {
    id: "sp-7",
    title: "Storytelling Skills",
    teTitle: "ఆకట్టుకునేలా కథ చెప్పే నైపుణ్యం",
    enExplanation: "People remember stories far longer than dry facts. Even in an interview or friendly chat, sharing a short 3-step story (Situation → Action → Outcome/Lesson) makes your words come alive.",
    teExplanation: "మామూలు వివరాల కంటే కథలు మనస్సులో ఎక్కువ కాలం గుర్తుంటాయి. ఇంటర్వ్యూలోనైనా, స్నేహితుల మధ్యనైనా 'పరిస్థితి → మనం చేసిన ప్రయత్నం → ఫలితం/పాఠం' అనే క్రమంలో చెబితే అందరూ ఆసక్తిగా వింటారు.",
    examples: [
      { en: "Mini Story: 'Last month I missed a deadline because I didn't plan (Situation). So I started breaking tasks into 25-minute blocks (Action), and this week I finished two days early (Outcome).'", te: "చిన్న కథ: 'గత నెల ప్లాన్ లేక పని ఆలస్యమైంది (పరిస్థితి). దాంతో 25 నిమిషాల బ్లాక్స్‌గా విభజించి చేయడం మొదలుపెట్టాను (ప్రయత్నం). ఈ వారం రెండు రోజుల ముందే పూర్తి చేశాను (ఫలితం).'" }
    ],
    steps: {
      en: [
        "Set the scene in 1 quick sentence (Where & What happened).",
        "Describe the challenge or turning point honestly.",
        "Share the action you took.",
        "End with the clear result or lesson learned."
      ],
      te: [
        "సందర్భాన్ని ఒక చిన్న వాక్యంలో చెప్పండి.",
        "ఎదురైన సవాలును నిజాయితీగా వివరించండి.",
        "మీరు తీసుకున్న చర్యను చెప్పండి.",
        "దాని వల్ల వచ్చిన ఫలితం లేదా నేర్చుకున్న పాఠంతో ముగించండి."
      ]
    },
    practiceSentences: [
      { en: "At first I felt nervous, so I practiced for five minutes daily, and soon it became much easier.", te: "మొదట్లో నాకు కంగారుగా అనిపించింది, కానీ రోజూ ఐదు నిమిషాలు ప్రాక్టీస్ చేయడం వల్ల త్వరలోనే అది సులభంగా మారింది." }
    ],
    exercise: {
      en: "Turn one personal experience from this month into a 4-sentence story (Situation → Challenge → Action → Lesson).",
      te: "ఈ నెలలో మీకు జరిగిన ఒక అనుభవాన్ని 4 వాక్యాల చిన్న కథగా (సందర్భం → సవాలు → ప్రయత్నం → పాఠం) చెప్పి చూడండి."
    },
    reflections: {
      en: ["What small real-life experience of mine teaches a great lesson?", "Did I keep my story brief and clear without extra tangents?"],
      te: ["నా జీవితంలోని ఏ చిన్న అనుభవం ఒక మంచి పాఠాన్ని చెబుతుంది?", "అనవసరమైన వివరాలు లేకుండా కథను క్లుప్తంగా, స్పష్టంగా చెప్పానా?"]
    }
  },
  {
    id: "sp-8",
    title: "Speaking Without Hesitation",
    teTitle: "సంకోచం లేకుండా ధైర్యంగా మాట్లాడటం",
    enExplanation: "Hesitation happens when we wait for the 'perfect sentence' in our head before opening our mouth. Replacing perfectionism with simple, honest expression frees your natural voice.",
    teExplanation: "మనస్సులో 'పరిపూర్ణమైన వాక్యం' తయారయ్యే వరకు ఎదురుచూడటం వల్లే సంకోచం వస్తుంది. పరిపూర్ణత కోసం ఆగకుండా, సరళమైన నిజాయితీ మాటలతో మాట్లాడటం మొదలుపెడితే తడబాటు మాయమవుతుంది.",
    examples: [
      { en: "If you forget a word mid-sentence: 'Excuse me, let me phrase that simply—what I mean is...'", te: "మధ్యలో పదం మర్చిపోతే: 'క్షమించండి, దాన్ని మరింత సులభంగా చెబుతాను—నా ఉద్దేశం ఏమిటంటే...'" }
    ],
    steps: {
      en: [
        "Drop the rule that every sentence must be 100% flawless.",
        "Start with simple starter bridges ('I think...', 'In my view...').",
        "If you lose your train of thought, pause 1 second and smile.",
        "Keep moving forward—clarity matters more than perfection."
      ],
      te: [
        "ప్రతి వాక్యం 100% లోపరహితంగా ఉండాలనే ఒత్తిడిని వదిలేయండి.",
        "'నా అభిప్రాయం ప్రకారం...', 'నేను అనుకోవడం ఏమిటంటే...' వంటి ప్రారంభ వాక్యాలు వాడండి.",
        "మధ్యలో ఆలోచన ఆగితే ఒక్క సెకను ఆగి చిరునవ్వుతో కొనసాగించండి.",
        "పరిపూర్ణత కంటే స్పష్టతే ముఖ్యమని గుర్తుంచుకోండి."
      ]
    },
    practiceSentences: [
      { en: "Let me share my perspective in one simple point.", te: "నా అభిప్రాయాన్ని ఒక సరళమైన మాటలో పంచుకుంటాను." },
      { en: "It is okay to pause for a second—I don't have to rush.", te: "ఒక్క క్షణం ఆగడంలో తప్పు లేదు—నేను తొందరపడాల్సిన అవసరం లేదు." }
    ],
    exercise: {
      en: "Speak for 60 seconds on any topic from the Topic Generator without restarting or apologizing if you pause.",
      te: "టాపిక్ జనరేటర్ నుండి ఒక అంశాన్ని తీసుకుని మధ్యలో ఆగినా మళ్ళీ మొదలుపెట్టకుండా 60 సెకన్లు కొనసాగించి మాట్లాడండి."
    },
    reflections: {
      en: ["What thought makes me hesitate right before I speak?", "How can I recover smoothly if I forget a word?"],
      te: ["మాట్లాడే ముందు నన్ను ఆపుతున్న ఆలోచన ఏమిటి?", "మధ్యలో ఒక పదం మర్చిపోతే ప్రశాంతంగా ఎలా కొనసాగించగలను?"]
    }
  }
];

const COMM_SUB_LESSONS = [
  {
    id: "cm-1",
    title: "Daily Conversation Practice",
    teTitle: "రోజువారీ సంభాషణ అభ్యాసం",
    enExplanation: "Daily small conversations keep relationships warm and reduce social shyness. Simple check-ins and friendly comments build natural ease.",
    teExplanation: "రోజువారీ చిన్నచిన్న సంభాషణలు సంబంధాలను ఆత్మీయంగా ఉంచుతాయి మరియు బిడియాన్ని తగ్గిస్తాయి. సాధారణ పలకరింపులు మరియు మంచి మాటలు సహజమైన చొరవను పెంచుతాయి.",
    examples: [
      { en: "Morning check-in: 'Good morning! Did you sleep well?'", te: "ఉదయపు పలకరింపు: 'శుభోదయం! నిద్ర బాగా పట్టిందా?'" },
      { en: "Evening wrap-up: 'How did your day go today?'", te: "సాయంత్రపు మాట: 'ఈ రోజు మీకు ఎలా గడిచింది?'" }
    ],
    dialogue: [
      { speaker: "You", en: "Hi! How is your morning going so far?", te: "హాయ్! ఈ ఉదయం ఎలా గడుస్తోంది?" },
      { speaker: "Friend", en: "Pretty good, just finishing my breakfast. How about you?", te: "బాగుంది, ఇప్పుడే టిఫిన్ చేస్తున్నాను. మరి మీరు?" },
      { speaker: "You", en: "Same here! I'm planning to finish one study lesson before noon.", te: "నేనూ అంతే! మధ్యాహ్నం లోపు ఒక పాఠం పూర్తి చేయాలని అనుకుంటున్నాను." }
    ],
    whatToSay: {
      en: "Use warm, brief openers and add one personal detail so the other person has something easy to reply to.",
      te: "ఆత్మీయంగా పలకరించి, అవతలి వారు సులభంగా స్పందించడానికి ఒక చిన్న వ్యక్తిగత విషయాన్ని జోడించండి."
    },
    mistakes: {
      en: ["Giving only 1-word answers ('Fine', 'Nothing') and looking away.", "Checking phone notifications mid-conversation."],
      te: ["కేవలం ఒకే పదంలో సమాధానం చెప్పి పక్కకు చూడటం.", "మాట్లాడుతున్నప్పుడు ఫోన్ నోటిఫికేషన్లు చూడటం."]
    },
    exercise: {
      en: "Read the dialogue above aloud in both English and Telugu modes, then try a similar 3-line chat today.",
      te: "పై సంభాషణను ఇంగ్లీష్ మరియు తెలుగు మోడ్‌లలో బిగ్గరగా చదివి, ఈ రోజు ఒకరితో అలాంటి చిన్న సంభాషణ చేయండి."
    },
    reflections: {
      en: ["Who can I greet more warmly tomorrow morning?"],
      te: ["రేపు ఉదయం నేను మరింత ఆత్మీయంగా పలకరించగల వ్యక్తి ఎవరు?"]
    }
  },
  {
    id: "cm-2",
    title: "Family Communication",
    teTitle: "కుటుంబ సభ్యులతో ఆత్మీయ సంభాషణ",
    enExplanation: "At home, we sometimes get impatient because we take family for granted. Slowing down, expressing appreciation, and listening calmly keeps family bonds peaceful.",
    teExplanation: "ఇంట్లో మనవాళ్ళే కదా అని ఒక్కోసారి అసహనంగా మాట్లాడుతుంటాము. కొంచెం నిదానంగా ఉండి, ప్రేమను చూపిస్తూ, శ్రద్ధగా వింటే కుటుంబంలో శాంతి ఉంటుంది.",
    examples: [
      { en: "Appreciation: 'Thank you for making dinner—it tasted really good today.'", te: "అభినందన: 'ఈ రోజు భోజనం చాలా బాగుంది, ధన్యవాదాలు.'" },
      { en: "Calm request: 'I'm finishing an important task for 20 minutes; can we talk right after?'", te: "శాంతమైన వినతి: 'ఒక ముఖ్యమైన పని 20 నిమిషాల్లో పూర్తి చేసి వచ్చి మాట్లాడుతాను.'" }
    ],
    dialogue: [
      { speaker: "Parent", en: "Did you remember to check your schedule for tomorrow?", te: "రేపటి ప్రణాళిక చూసుకున్నావా?" },
      { speaker: "You", en: "Yes, thank you for reminding me! I will pack everything tonight after dinner.", te: "అవును, గుర్తు చేసినందుకు ధన్యవాదాలు! రాత్రి భోజనం తర్వాత అన్నీ సిద్ధం చేసుకుంటాను." }
    ],
    whatToSay: {
      en: "Acknowledge their care first ('Thank you for reminding me') before explaining your plan.",
      te: "వారి శ్రద్ధను ముందుగా అభినందించి, ఆ తర్వాత మీ ప్రణాళికను ప్రశాంతంగా చెప్పండి."
    },
    mistakes: {
      en: ["Replying with an irritated tone ('I already know!').", "Ignoring family members while wearing headphones at the table."],
      te: ["చిరాకుతో సమాధానం ఇవ్వడం ('నాకు తెలుసులే!').", "ఇంట్లో మాట్లాడుతున్నప్పుడు ఇయర్‌ఫోన్స్ పెట్టుకుని పట్టించుకోకపోవడం."]
    },
    exercise: {
      en: "Share one specific thank-you with a family member today and ask about their day.",
      te: "ఈ రోజు కుటుంబ సభ్యులలో ఒకరికి మనస్ఫూర్తిగా ధన్యవాదాలు చెప్పి, వారి రోజు ఎలా గడిచిందో అడగండి."
    },
    reflections: {
      en: ["How does my tone at home change when I pause before answering?"],
      te: ["సమాధానం చెప్పే ముందు ఒక్క క్షణం ఆగితే ఇంట్లో నా మాటతీరు ఎలా మారుతుంది?"]
    }
  },
  {
    id: "cm-3",
    title: "Communication with Friends",
    teTitle: "స్నేహితులతో ఆరోగ్యకరమైన సంభాషణ",
    enExplanation: "Good friendships balance fun with honesty and support. Remember to ask about their life, keep secrets safe, and encourage each other without put-downs.",
    teExplanation: "మంచి స్నేహంలో సరదాతో పాటు నిజాయితీ మరియు పరస్పర సహాయం ఉంటాయి. వారి విషయాలు అడిగి తెలుసుకోవడం, రహస్యాలను కాపాడటం మరియు ఒకరినొకరు ప్రోత్సహించుకోవడం ముఖ్యం.",
    examples: [
      { en: "Encouraging a friend: 'You worked hard on that—how are you feeling about it now?'", te: "స్నేహితుడిని ప్రోత్సహించడం: 'నువ్వు దీని కోసం చాలా కష్టపడ్డావు—ఇప్పుడు నీకు ఎలా అనిపిస్తోంది?'" }
    ],
    dialogue: [
      { speaker: "Friend", en: "I'm worried I might not do well in tomorrow's presentation.", te: "రేపటి ప్రజెంటేషన్ బాగా చేస్తానో లేదో అని భయంగా ఉంది." },
      { speaker: "You", en: "I know how that feels. Want to practice your first two minutes with me right now?", te: "ఆ భావం నాకు తెలుసు. నాతో కలిసి మొదటి రెండు నిమిషాలు ప్రాక్టీస్ చేస్తావా?" }
    ],
    whatToSay: {
      en: "Offer empathy first ('I know how that feels') and then gentle, practical support.",
      te: "ముందుగా వారి భావాన్ని అర్థం చేసుకున్నట్లు చెప్పి, ఆ తర్వాత చిన్న సహాయం అందించండి."
    },
    mistakes: {
      en: ["Teasing a friend when they are genuinely stressed.", "Sharing one friend's private matter with others."],
      te: ["స్నేహితుడు ఒత్తిడిలో ఉన్నప్పుడు ఎగతాళి చేయడం.", "ఒకరి వ్యక్తిగత విషయాన్ని ఇతరులకు చెప్పడం."]
    },
    exercise: {
      en: "Check in on one friend today with a warm question and listen without offering unsolicited lectures.",
      te: "ఈ రోజు ఒక స్నేహితునికి మెసేజ్ లేదా కాల్ చేసి ఆత్మీయంగా మాట్లాడి వారి మాటను పూర్తిగా వినండి."
    },
    reflections: {
      en: ["Am I a friend who listens as much as I talk?"],
      te: ["నేను మాట్లాడినంతగానే నా స్నేహితుల మాటలను కూడా వింటున్నానా?"]
    }
  },
  {
    id: "cm-4",
    title: "Communication with Elders",
    teTitle: "పెద్దలతో గౌరవప్రదమైన సంభాషణ",
    enExplanation: "Speaking with elders, teachers, and senior mentors combines politeness, patience, and clarity. Even when you have a different viewpoint, calm respect keeps the door open.",
    teExplanation: "పెద్దలు, ఉపాధ్యాయులు మరియు అనుభవజ్ఞులతో మాట్లాడేటప్పుడు వినయం, ఓర్పు మరియు స్పష్టత అవసరం. భిన్నాభిప్రాయం ఉన్నా గౌరవంగా చెబితే వారు మీ మాటను వింటారు.",
    examples: [
      { en: "Asking advice: 'Sir/Madam, I would value your perspective on this—may I ask a quick question?'", te: "సలహా అడగడం: 'అండి, ఈ విషయంలో మీ అనుభవంతో కూడిన సలహా కావాలి—ఒక చిన్న ప్రశ్న అడగవచ్చా?'" }
    ],
    dialogue: [
      { speaker: "You", en: "Namaste! How is your health this week?", te: "నమస్కారం అండి! ఈ వారం మీ ఆరోగ్యం ఎలా ఉంది?" },
      { speaker: "Elder", en: "Doing well, thank you! How are your studies going?", te: "బాగుంది, ధన్యవాదాలు! నీ చదువు ఎలా సాగుతోంది?" },
      { speaker: "You", en: "Going steadily! I'm learning new communication skills every day.", te: "బాగా సాగుతోంది! ప్రతి రోజూ కొత్త కమ్యూనికేషన్ నైపుణ్యాలు నేర్చుకుంటున్నాను." }
    ],
    whatToSay: {
      en: "Greet respectfully, speak clearly without rushing, and listen patiently without cutting them off.",
      te: "గౌరవంగా పలకరించి, తొందరపడకుండా స్పష్టంగా మాట్లాడుతూ, వారు చెప్పేది ఓర్పుగా వినండి."
    },
    mistakes: {
      en: ["Using overly casual slang or rushing off mid-sentence.", "Arguing sharply instead of respectfully sharing your reason."],
      te: ["అతి సాధారణ లేదా అగౌరవమైన పదాలు వాడటం.", "ప్రశాంతంగా కారణం చెప్పడానికి బదులు వాదించడం."]
    },
    exercise: {
      en: "Ask an elder or mentor one thoughtful question about an experience or lesson from their life.",
      te: "ఒక పెద్దవారిని లేదా గురువును వారి అనుభవం నుండి నేర్చుకున్న ఒక మంచి విషయం గురించి అడిగి వినండి."
    },
    reflections: {
      en: ["How can I balance respectful politeness with honest clarity when talking with elders?"],
      te: ["పెద్దలతో మాట్లాడేటప్పుడు వినయాన్ని మరియు నా స్పష్టమైన అభిప్రాయాన్ని ఎలా సమన్వయం చేయగలను?"]
    }
  },
  {
    id: "cm-5",
    title: "Interview Skills",
    teTitle: "ఇంటర్వ్యూ సంభాషణ నైపుణ్యాలు",
    enExplanation: "Interviews are structured conversations to see how you think, communicate, and work with others. Answer honestly using concise examples (Context → Action → Result).",
    teExplanation: "ఇంటర్వ్యూ అంటే మీరు ఎలా ఆలోచిస్తారు, ఎలా మాట్లాడతారు మరియు ఇతరులతో ఎలా కలిసి పనిచేస్తారో తెలుసుకునే ఒక క్రమబద్ధమైన సంభాషణ. చిన్న ఉదాహరణలతో నిజాయితీగా సమాధానం చెప్పండి.",
    examples: [
      { en: "Strength Question: 'My strength is consistency. When learning a project, I break it into small daily steps and finish on time.'", te: "బలం ప్రశ్న: 'నా ప్రధాన బలం స్థిరత్వం. ఏదైనా కొత్త పని నేర్చుకునేటప్పుడు దాన్ని చిన్న రోజువారీ దశలుగా విభజించి సమయానికి పూర్తి చేస్తాను.'" }
    ],
    dialogue: [
      { speaker: "Interviewer", en: "Tell me about a time you handled a challenge.", te: "మీరు ఒక సవాలును ఎదుర్కొన్న సందర్భాన్ని వివరించండి." },
      { speaker: "You", en: "During a recent project, I got stuck on a bug. I stayed calm, broke the problem into smaller checks, and asked a clear question to fix it on time.", te: "ఇటీవలి ప్రాజెక్ట్‌లో ఒక సమస్య ఎదురైనప్పుడు నేను కంగారుపడకుండా దాన్ని చిన్న భాగాలుగా పరిశీలించి, స్పష్టంగా సహాయం అడిగి సమయానికి పూర్తి చేశాను." }
    ],
    whatToSay: {
      en: "Take 2 seconds to think before answering, keep answers under 60–90 seconds, and stay positive about past learning.",
      te: "సమాధానం చెప్పే ముందు 2 సెకన్లు ఆలోచించి, 60–90 సెకన్లలో స్పష్టంగా మరియు సానుకూలంగా చెప్పండి."
    },
    mistakes: {
      en: ["Giving vague one-line answers without an example.", "Speaking negatively about past teachers or teammates."],
      te: ["ఉదాహరణ లేకుండా అసంపూర్ణ సమాధానం ఇవ్వడం.", "పాత సహోద్యోగులు లేదా గురువుల గురించి చెడుగా మాట్లాడటం."]
    },
    exercise: {
      en: "Use the Interview Practice Simulator below to rehearse 3 common interview questions and save your draft.",
      te: "క్రింద ఉన్న ఇంటర్వ్యూ ప్రాక్టీస్ విభాగంలో 3 సాధారణ ప్రశ్నలను ప్రాక్టీస్ చేసి మీ సమాధానాన్ని సేవ్ చేసుకోండి."
    },
    reflections: {
      en: ["Which interview question makes me feel least prepared, and what 1 real example can I attach to it?"],
      te: ["ఏ ఇంటర్వ్యూ ప్రశ్నకు నేను మరింత సిద్ధం కావాలి? అందుకు నేను చెప్పగల ఒక నిజమైన ఉదాహరణ ఏమిటి?"]
    }
  },
  {
    id: "cm-6",
    title: "Active Listening",
    teTitle: "శ్రద్ధగా వినే కళ (Active Listening)",
    enExplanation: "Active listening shows the speaker they matter. Put down distractions, maintain comfortable eye contact, and reflect back key points to confirm understanding.",
    teExplanation: "శ్రద్ధగా వినడం ఎదుటివారికి మీరు ఇస్తున్న గౌరవాన్ని చూపుతుంది. ఫోన్ పక్కన పెట్టి, కళ్ళలోకి చూస్తూ వారు చెప్పిన ముఖ్య విషయాన్ని తిరిగి నిర్ధారించండి.",
    examples: [
      { en: "Reflecting back: 'So if I heard correctly, the main concern is the tight timing—right?'", te: "తిరిగి నిర్ధారించడం: 'అంటే మీ ప్రధాన ఆందోళన సమయం తక్కువగా ఉండటమే కదా?'" }
    ],
    dialogue: [
      { speaker: "Teammate", en: "I feel overwhelmed with both the slides and the notes due tomorrow.", te: "రేపటిలోగా స్లైడ్స్ మరియు నోట్స్ రెండూ పూర్తి చేయడం కష్టంగా అనిపిస్తోంది." },
      { speaker: "You", en: "That sounds like a lot for one evening. How about I take the notes so you can focus just on the slides?", te: "ఒక్క సాయంత్రానికి అది నిజంగా ఎక్కువ పనే. నేను నోట్స్ చూసుకుంటాను, మీరు స్లైడ్స్ పూర్తి చేయండి సరేనా?" }
    ],
    whatToSay: {
      en: "Validate their feeling briefly before jumping to solutions.",
      te: "వెంటనే సలహా ఇవ్వకుండా ముందుగా వారి పరిస్థితిని అర్థం చేసుకున్నట్లు చెప్పండి."
    },
    mistakes: {
      en: ["Interrupting with 'Yeah, that happened to me too!'", "Finishing the other person's sentences prematurely."],
      te: ["'అవును, నాకూ అలాగే జరిగింది!' అని మధ్యలో ఆపడం.", "ఎదుటివారి వాక్యాన్ని పూర్తి చేయకముందే మనం ముగించడం."]
    },
    exercise: {
      en: "Practice summarizing what someone said in one brief sentence during a conversation today.",
      te: "ఈ రోజు ఒక సంభాషణలో ఎదుటివారు చెప్పిన విషయాన్ని ఒక చిన్న వాక్యంలో నిర్ధారించి చెప్పండి."
    },
    reflections: {
      en: ["How did pausing 2 seconds after someone finished speaking change the conversation?"],
      te: ["ఎదుటివారు మాట్లాడిన తర్వాత 2 సెకన్లు ఆగడం సంభాషణను ఎలా మెరుగుపరిచింది?"]
    }
  },
  {
    id: "cm-7",
    title: "Handling Difficult Conversations",
    teTitle: "కష్టమైన సంభాషణలను ప్రశాంతంగా నిర్వహించడం",
    enExplanation: "Tough talks—like addressing a missed promise or disagreement—go best when you focus on facts and 'I' statements rather than personal attacks.",
    teExplanation: "అభిప్రాయ భేదాలు లేదా వాగ్దాన భంగం వంటి కష్టమైన విషయాలను మాట్లాడేటప్పుడు వ్యక్తిగత నిందలు వేయకుండా వాస్తవాలను మరియు 'నాకు ఇలా అనిపించింది' అనే వాక్యాలను ఉపయోగించండి.",
    examples: [
      { en: "Calm feedback: 'When the report arrived late, I felt stressed because we had little time to review. Can we aim for 4 PM next time?'", te: "శాంతమైన ఫీడ్‌బ్యాక్: 'రిపోర్ట్ ఆలస్యంగా రావడం వల్ల సమీక్షకు సమయం తక్కువై నాకు ఒత్తిడిగా అనిపించింది. తదుపరిసారి 4 గంటల లోపు పూర్తి చేయగలమా?'" }
    ],
    dialogue: [
      { speaker: "You", en: "Hey, can we talk privately for two minutes about yesterday's group task?", te: "హాయ్, నిన్నటి గ్రూప్ పని గురించి రెండు నిమిషాలు విడిగా మాట్లాడుకుందామా?" },
      { speaker: "Teammate", en: "Sure, what happened?", te: "తప్పకుండా, ఏమైంది?" },
      { speaker: "You", en: "I felt worried when we didn't have an update before evening. Going forward, could we send a quick 2 PM check-in?", te: "సాయంత్రం వరకు సమాచారం లేకపోవడంతో నాకు కంగారుగా అనిపించింది. ఇకపై మధ్యాహ్నం 2 గంటలకు చిన్న అప్‌డేట్ ఇచ్చుకుందామా?" }
    ],
    whatToSay: {
      en: "Talk privately, state the specific event, share your feeling calmly, and propose a clear next step.",
      te: "విడిగా మాట్లాడి, జరిగిన వాస్తవాన్ని శాంతంగా చెప్పి, ముందుకు వెళ్లే పరిష్కారాన్ని సూచించండి."
    },
    mistakes: {
      en: ["Confronting someone in front of a crowd.", "Using extreme blame words like 'You always' or 'You never'."],
      te: ["అందరి ముందు విమర్శించడం.", "'నువ్వు ఎప్పుడూ ఇంతే' అని నిందించడం."]
    },
    exercise: {
      en: "Rewrite one past frustration into a calm 'When [fact], I felt [feeling], could we [solution]?' sentence.",
      te: "గతంలోని ఒక అసహనాన్ని 'ఇలా జరిగినప్పుడు నాకు ఇలా అనిపించింది; మనం ఇలా చేయగలమా?' అనే శాంతమైన వాక్యంగా మార్చి రాయండి."
    },
    reflections: {
      en: ["What difficult topic have I avoided because I wasn't sure how to start kindly?"],
      te: ["మంచిగా ఎలా ప్రారంభించాలో తెలియక నేను వాయిదా వేస్తున్న కష్టమైన విషయం ఏది?"]
    }
  },
  {
    id: "cm-8",
    title: "Saying No Respectfully",
    teTitle: "గౌరవంగా 'కాదు / కుదరదు' అని చెప్పడం",
    enExplanation: "Saying yes to everything causes burnout and hidden frustration. Saying no kindly protects your time and actually builds respect because people know your 'yes' is genuine.",
    teExplanation: "ప్రతి దానికి 'సరే' అని చెప్పడం వల్ల అలసట మరియు ఒత్తిడి పెరుగుతాయి. మర్యాదగా 'కుదరదు' అని చెప్పడం మీ సమయాన్ని కాపాడుతుంది మరియు మీ మాటపై నమ్మకాన్ని పెంచుతుంది.",
    examples: [
      { en: "Polite No: 'Thank you for asking me! My schedule is full this week, so I won't be able to join, though I wish you the best.'", te: "మర్యాదపూర్వక తిరస్కరణ: 'నన్ను అడిగినందుకు ధన్యవాదాలు! ఈ వారం నాకు పనులు ఎక్కువగా ఉండటం వల్ల చేరలేకపోతున్నాను, మీకు శుభాకాంక్షలు.'" }
    ],
    dialogue: [
      { speaker: "Colleague", en: "Can you cover my extra task this evening as well?", te: "ఈ సాయంత్రం నా అదనపు పనిని కూడా మీరు చూడగలరా?" },
      { speaker: "You", en: "I appreciate you trusting me with it, but I have a prior deadline tonight so I cannot take it on. Could we check tomorrow morning?", te: "మీరు నన్ను నమ్మి అడిగినందుకు ధన్యవాదాలు, కానీ ఈ రాత్రి నాకు వేరే ముఖ్యమైన పని ఉండటం వల్ల చేయలేకపోతున్నాను. రేపు ఉదయం చూడగలమా?" }
    ],
    whatToSay: {
      en: "Thank or acknowledge first → State a clear, brief 'no' without over-apologizing → Offer an alternative if genuinely possible.",
      te: "ముందుగా ధన్యవాదాలు చెప్పండి → స్పష్టంగా, మర్యాదగా 'కుదరదు' అని చెప్పండి → వీలైతే మరో సమయం సూచించండి."
    },
    mistakes: {
      en: ["Saying 'Maybe' when you mean 'No', leaving the other person waiting.", "Inventing elaborate excuses out of guilt."],
      te: ["కుదరదని తెలిసినా 'చూద్దాం' అని ఎదుటివారిని వేచి ఉండేలా చేయడం.", "అనవసరమైన అబద్ధపు కారణాలు చెప్పడం."]
    },
    exercise: {
      en: "Write two polite 'No' templates—one for friends and one for work/study—so you have them ready when needed.",
      te: "స్నేహితుల కోసం ఒకటి, చదువు/పని కోసం ఒకటి చొప్పున రెండు మర్యాదపూర్వక 'కుదరదు' వాక్యాలు రాసి ఉంచుకోండి."
    },
    reflections: {
      en: ["Why do I sometimes feel guilty when setting a healthy boundary?"],
      te: ["ఆరోగ్యకరమైన హద్దు పెట్టుకునేటప్పుడు నాకు ఎప్పుడైనా అపరాధ భావం ఎందుకు కలుగుతుంది?"]
    }
  },
  {
    id: "cm-9",
    title: "Asking Questions & Responding",
    teTitle: "మంచి ప్రశ్నలు అడగడం & సహజంగా స్పందించడం",
    enExplanation: "Good questions turn one-sided monologues into lively conversations. Pair an open-ended question ('What', 'How') with warm listening and a natural follow-up.",
    teExplanation: "మంచి ప్రశ్నలు ఒకవైపు మాటలను సజీవమైన సంభాషణలుగా మారుస్తాయి. 'ఏమిటి', 'ఎలా' వంటి ప్రశ్నలతో పాటు ఆసక్తిగా విని సహజంగా స్పందించండి.",
    examples: [
      { en: "Follow-up Question: 'You mentioned you enjoy photography—what kind of places do you like capturing most?'", te: "తదుపరి ప్రశ్న: 'మీకు ఫోటోగ్రఫీ ఇష్టమని చెప్పారు కదా—ఎలాంటి ప్రదేశాలను ఫోటోలు తీయడం మీకు ఎక్కువ ఇష్టం?'" }
    ],
    dialogue: [
      { speaker: "Friend", en: "I started learning cooking over the weekend!", te: "ఈ వారాంతంలో నేను వంట నేర్చుకోవడం మొదలుపెట్టాను!" },
      { speaker: "You", en: "Oh nice! What was the first dish you tried making?", te: "వావ్, బాగుంది! మీరు మొదట ఏ వంటకం ప్రయత్నించారు?" },
      { speaker: "Friend", en: "Vegetable pulao, and it actually turned out pretty good!", te: "వెజిటబుల్ పులావ్, నిజంగానే చాలా బాగా వచ్చింది!" }
    ],
    whatToSay: {
      en: "Pick up on one specific word the speaker used and ask a curiosity question about it.",
      te: "ఎదుటివారు చెప్పిన దానిలో ఒక ప్రత్యేక అంశాన్ని తీసుకుని దాని గురించి ఆసక్తికరమైన ప్రశ్న అడగండి."
    },
    mistakes: {
      en: ["Asking rapid-fire questions like an interrogation.", "Not reacting at all before asking the next question."],
      te: ["పోలీసు విచారణలా వరుసగా ప్రశ్నలు అడగడం.", "వారు చెప్పిన దానికి స్పందించకుండానే తర్వాతి ప్రశ్న అడగడం."]
    },
    exercise: {
      en: "In your next chat, use the pattern: React warmly ('Oh nice!') + Ask 1 follow-up question.",
      te: "మీ తదుపరి సంభాషణలో 'అవునా, బాగుంది!' అని స్పందించి + ఒక తదుపరి ప్రశ్న అడగండి."
    },
    reflections: {
      en: ["What open-ended questions naturally keep conversations comfortable for me?"],
      te: ["సంభాషణను సహజంగా కొనసాగించేందుకు నాకు సులభంగా అనిపించే ప్రశ్నలు ఏవి?"]
    }
  },
  {
    id: "cm-10",
    title: "Practical Conversation Scenarios",
    teTitle: "ఆచరణాత్మక సంభాషణ సందర్భాలు",
    enExplanation: "Practicing realistic everyday scenarios—asking for directions, clarifying instructions, resolving a mix-up, or introducing a friend—prepares your mind so words flow naturally when real moments arrive.",
    teExplanation: "దారి అడగడం, సందేహం నివృత్తి చేసుకోవడం లేదా స్నేహితుడిని పరిచయం చేయడం వంటి నిజజీవిత సందర్భాలను ముందుగానే అభ్యాసం చేస్తే అసలు సమయంలో మాటలు సహజంగా వస్తాయి.",
    examples: [
      { en: "Introducing Two People: 'Raju, meet my classmate Sneha. Sneha, Raju is great at graphic design!'", te: "ఇద్దరిని పరిచయం చేయడం: 'రాజు, ఈమె నా క్లాస్‌మేట్ స్నేహ. స్నేహ, రాజు గ్రాఫిక్ డిజైన్‌లో చాలా నిపుణుడు!'" }
    ],
    dialogue: [
      { speaker: "You", en: "Excuse me, could you guide me to the main seminar hall?", te: "క్షమించండి, మెయిన్ సెమినార్ హాల్ ఎక్కడ ఉందో చెబుతారా?" },
      { speaker: "Staff", en: "Sure, go straight and take the first left upstairs.", te: "తప్పకుండా, నేరుగా వెళ్ళి పై అంతస్తులో మొదటి ఎడమ వైపు తిరగండి." },
      { speaker: "You", en: "Got it, thank you very much for your help!", te: "అర్థమైంది, మీ సహాయానికి చాలా ధన్యవాదాలు!" }
    ],
    whatToSay: {
      en: "Stay polite, concise, and grateful in quick real-world interactions.",
      te: "రోజువారీ చిన్నచిన్న సంభాషణలలో మర్యాదగా, స్పష్టంగా మరియు కృతజ్ఞతతో మాట్లాడండి."
    },
    mistakes: {
      en: ["Over-explaining a simple request.", "Forgetting to say a warm thank you at the end."],
      te: ["చిన్న వినతిని కూడా చాలా పొడవుగా చెప్పడం.", "చివరలో ధన్యవాదాలు చెప్పడం మర్చిపోవడం."]
    },
    exercise: {
      en: "Explore all 4 scenarios in the Daily Conversation Practice section below and practice both English and Telugu lines.",
      te: "క్రింద ఉన్న రోజువారీ సంభాషణ ప్రాక్టీస్ విభాగంలోని 4 సందర్భాలను ఇంగ్లీష్ మరియు తెలుగులో చదివి ప్రాక్టీస్ చేయండి."
    },
    reflections: {
      en: ["Which everyday scenario do I want to feel much smoother handling this month?"],
      te: ["ఈ నెలలో నేను మరింత సులభంగా మాట్లాడాలనుకునే రోజువారీ సందర్భం ఏది?"]
    }
  }
];

const SPEAKING_TOPICS = [
  { en: "My favorite morning habit and why it helps my day", te: "నాకు ఇష్టమైన ఉదయపు అలవాటు మరియు అది నాకు ఎలా సహాయపడుతుందో చెప్పండి" },
  { en: "One skill I want to learn this year and my first step", te: "ఈ సంవత్సరం నేను నేర్చుకోవాలనుకునే ఒక నైపుణ్యం మరియు నా మొదటి అడుగు" },
  { en: "A teacher, friend, or family member who inspired me", te: "నన్ను ప్రేరేపించిన ఒక గురువు, స్నేహితుడు లేదా కుటుంబ సభ్యుని గురించి చెప్పండి" },
  { en: "Why taking a calm pause helps during stressful moments", te: "ఒత్తిడి సమయంలో ప్రశాంతంగా ఒక్క క్షణం ఆగడం ఎందుకు సహాయపడుతుంది" },
  { en: "A book, movie, or lesson that taught me something useful", te: "నాకు ఒక మంచి పాఠం నేర్పిన పుస్తకం, సినిమా లేదా అనుభవం" },
  { en: "How I organize my study or work tasks for better focus", te: "మంచి ఏకాగ్రత కోసం నా చదువు లేదా పనులను ఎలా ప్లాన్ చేసుకుంటాను" },
  { en: "One mistake that taught me a valuable real-life lesson", te: "నాకు ఒక విలువైన పాఠం నేర్పిన ఒక చిన్న పొరపాటు" },
  { en: "What kindness looks like in everyday conversations", te: "రోజువారీ సంభాషణలలో దయ మరియు గౌరవం ఎలా కనిపిస్తాయి" },
  { en: "Three simple things I feel grateful for this week", te: "ఈ వారం నేను కృతజ్ఞతతో భావిస్తున్న మూడు సాధారణ విషయాలు" },
  { en: "How mobile phone breaks improve focus and peace", te: "ఫోన్ విరామాలు ఏకాగ్రతను మరియు మనశ్శాంతిని ఎలా పెంచుతాయి" }
];

const DAILY_SCENARIOS = [
  {
    id: "sc-1",
    title: "Morning Family Check-In",
    teTitle: "ఉదయం కుటుంబంతో ఆత్మీయ సంభాషణ",
    turns: [
      { speaker: "Family", en: "You seem focused today—what's on your schedule?", te: "ఈ రోజు చాలా శ్రద్ధగా ఉన్నావు—ఏం పనులు ఉన్నాయి?" },
      { speaker: "You", en: "Good morning! I'm finishing two lessons before lunch and taking an evening walk.", te: "శుభోదయం! భోజనానికి ముందు రెండు పాఠాలు పూర్తి చేసి సాయంత్రం నడకకు వెళ్తున్నాను." },
      { speaker: "Family", en: "That sounds balanced. Have a calm day!", te: "చాలా మంచి ప్రణాళిక. నీ రోజు ప్రశాంతంగా గడవాలని కోరుకుంటున్నాను!" }
    ]
  },
  {
    id: "sc-2",
    title: "Asking a Mentor or Elder for Guidance",
    teTitle: "గురువు లేదా పెద్దవారిని సలహా అడగడం",
    turns: [
      { speaker: "You", en: "Excuse me Sir/Madam, may I ask for two minutes of your advice on my project plan?", te: "క్షమించండి అండి, నా ప్రాజెక్ట్ ప్రణాళికపై రెండు నిమిషాలు మీ సలహా తీసుకోవచ్చా?" },
      { speaker: "Mentor", en: "Of course! Tell me what you have outlined so far.", te: "తప్పకుండా! ఇప్పటివరకు మీరు ఏం సిద్ధం చేశారో చెప్పండి." },
      { speaker: "You", en: "Thank you! I broke it into 3 milestones, and I'd love your view on step two.", te: "ధన్యవాదాలు! నేను దీన్ని 3 దశలుగా విభజించాను, రెండో దశపై మీ అభిప్రాయం తెలుసుకోవాలనుకుంటున్నాను." }
    ]
  },
  {
    id: "sc-3",
    title: "Saying No Respectfully to Extra Overload",
    teTitle: "అదనపు భారానికి మర్యాదగా 'కుదరదు' అని చెప్పడం",
    turns: [
      { speaker: "Friend", en: "Hey, can you handle my errands plus yours this evening?", te: "అరే, ఈ సాయంత్రం నీ పనులతో పాటు నా పని కూడా చూస్తావా?" },
      { speaker: "You", en: "I really want to help when I can, but my evening is completely booked today. Can we plan for tomorrow morning?", te: "వీలైనప్పుడు తప్పకుండా సహాయం చేస్తాను, కానీ ఈ సాయంత్రం నాకు చాలా ముఖ్యమైన పనులు ఉన్నాయి. రేపు ఉదయం చూద్దామా?" },
      { speaker: "Friend", en: "Totally understand! Tomorrow morning works great.", te: "అర్థమైంది మిత్రమా! రేపు ఉదయం చాలా బాగుంటుంది." }
    ]
  },
  {
    id: "sc-4",
    title: "Clearing a Misunderstanding Kindly",
    teTitle: "చిన్న అపోహను ప్రశాంతంగా సరిదిద్దుకోవడం",
    turns: [
      { speaker: "You", en: "Hi, I noticed my short text earlier might have sounded rushed. I wasn't upset at all!", te: "హాయ్, ఇందాక నేను పంపిన చిన్న మెసేజ్ తొందరగా అనిపించి ఉండవచ్చు. నాకు ఎలాంటి కోపం లేదు సుమా!" },
      { speaker: "Friend", en: "Oh, thank you for telling me—I actually wondered for a moment!", te: "ఓహ్, చెప్పినందుకు చాలా ధన్యవాదాలు—నేను నిజంగానే ఒక క్షణం సందేహపడ్డాను!" },
      { speaker: "You", en: "Glad we cleared it up. Let's catch up soon!", te: "స్పష్టత వచ్చినందుకు సంతోషం. త్వరలో కలుద్దాం!" }
    ]
  }
];

const SPEAKER_TRANSLATIONS = {
  You: "మీరు",
  Friend: "స్నేహితుడు",
  Parent: "తల్లిదండ్రులు",
  Elder: "పెద్దవారు",
  Interviewer: "ఇంటర్వ్యూయర్",
  Teammate: "సహోద్యోగి",
  Colleague: "సహోద్యోగి",
  Staff: "సిబ్బంది",
  Family: "కుటుంబ సభ్యులు",
  Mentor: "గురువు"
};

function localizeSpeaker(speaker) {
  if (!isTe()) return speaker;
  return SPEAKER_TRANSLATIONS[speaker] || speaker;
}

const INTERVIEW_QUESTIONS = [
  {
    id: "iq-1",
    question: "Tell me about yourself.",
    teQuestion: "మీ గురించి చెప్పండి.",
    tip: "Use Present (who you are) → Past (what you built/learned) → Future (what excites you).",
    teTip: "ప్రస్తుతం (మీరు ఏం చేస్తున్నారు) → గతం (మీరు నేర్చుకున్నది/నిర్మించినది) → భవిష్యత్తు (మీ లక్ష్యం) అనే క్రమంలో చెప్పండి.",
    modelEn: "Hello! My name is Arun, and I am currently focusing on web development and communication skills. Recently I built a personal learning dashboard using HTML, CSS, and JavaScript, and I am eager to contribute to a collaborative team while learning every day.",
    modelTe: "నమస్కారం! నా పేరు అరుణ్, నేను ప్రస్తుతం వెబ్ డెవలప్‌మెంట్ మరియు కమ్యూనికేషన్ నైపుణ్యాలపై దృష్టి పెడుతున్నాను. ఇటీవల ఒక లెర్నింగ్ వెబ్ అప్లికేషన్ తయారు చేశాను; మంచి బృందంతో కలిసి పనిచేస్తూ ప్రతి రోజూ కొత్త విషయాలు నేర్చుకోవాలని ఆశిస్తున్నాను."
  },
  {
    id: "iq-2",
    question: "What is one of your key strengths?",
    teQuestion: "మీ ప్రధాన బలం ఏమిటి?",
    tip: "Name one honest strength and back it up with a short real-life example.",
    teTip: "మీలో ఉన్న ఒక నిజాయితీ బలాన్ని చెప్పి, దానికి ఒక చిన్న నిజజీవిత ఉదాహరణను జోడించండి.",
    modelEn: "One of my key strengths is consistency and staying calm under pressure. When I face a big task, I break it into small daily steps and finish it steadily without panicking.",
    modelTe: "నా ప్రధాన బలం స్థిరత్వం మరియు ఒత్తిడిలో కూడా ప్రశాంతంగా ఉండటం. పెద్ద పని ఎదురైనప్పుడు నేను దాన్ని చిన్న రోజువారీ దశలుగా విభజించి కంగారు లేకుండా పూర్తి చేస్తాను."
  },
  {
    id: "iq-3",
    question: "Tell me about a mistake you learned from.",
    teQuestion: "మీరు ఒక తప్పు నుండి నేర్చుకున్న పాఠం గురించి చెప్పండి.",
    tip: "Own the mistake cleanly without blaming others, and emphasize the habit you improved.",
    teTip: "ఇతరులను నిందించకుండా పొరపాటును నిజాయితీగా ఒప్పుకుని, ఆ తర్వాత మీరు మెరుగుపరచుకున్న అలవాటును చెప్పండి.",
    modelEn: "Earlier I used to start tasks without writing down clear steps, which caused delays. Now I spend 5 minutes listing the top 3 priorities first, and my work quality and punctuality have improved greatly.",
    modelTe: "గతంలో నేను స్పష్టమైన ప్రణాళిక రాయకుండానే పనులు ప్రారంభించేవాడిని, దానివల్ల ఆలస్యం అయ్యేది. ఇప్పుడు ముందుగా 5 నిమిషాలు ముఖ్యమైన 3 అంశాలను రాసుకుని చేయడం వల్ల నా సమయపాలన ఎంతో మెరుగుపడింది."
  },
  {
    id: "iq-4",
    question: "How do you handle disagreements in a team?",
    teQuestion: "బృందంలో అభిప్రాయ భేదాలు వచ్చినప్పుడు మీరు ఎలా వ్యవహరిస్తారు?",
    tip: "Show active listening, respect for perspectives, and focus on shared goals.",
    teTip: "మధ్యలో ఆపకుండా శ్రద్ధగా వినడం, ఎదుటివారి దృక్కోణాన్ని గౌరవించడం మరియు ఉమ్మడి లక్ష్యంపై దృష్టి పెట్టడాన్ని చూపండి.",
    modelEn: "I first listen carefully to understand the other person's reasoning without interrupting, ask a clarifying question, and then look together for an option that serves our shared goal.",
    modelTe: "ముందుగా నేను మధ్యలో ఆపకుండా ఎదుటివారి ఆలోచనను శ్రద్ధగా విని, స్పష్టత కోసం ప్రశ్న అడుగుతాను; ఆ తర్వాత మన ఉమ్మడి లక్ష్యానికి ఏది ఉత్తమమో కలిసి నిర్ణయిస్తాను."
  }
];

/* ---------- 4. Helper Functions ---------- */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const JOURNAL_CAT_TRANSLATIONS = {
  "Daily Thought": "రోజువారీ ఆలోచన",
  "Reflection": "ఆత్మపరిశీలన",
  "Learning Experience": "నేర్చుకునే అనుభవం",
  "Gratitude": "కృతజ్ఞత"
};

function localizeJournalCategory(cat) {
  if (!isTe()) return cat;
  return JOURNAL_CAT_TRANSLATIONS[cat] || cat;
}

function formatDateTime(isoString) {
  const d = new Date(isoString);
  const locale = isTe() ? "te-IN" : "en-US";
  return d.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }) + " • " + d.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return t("greetingMorning");
  if (hour < 17) return t("greetingAfternoon");
  return t("greetingEvening");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2600);
}

/**
 * Custom accessible confirmation modal (avoids native alert/confirm).
 */
function openConfirmModal(title, message, onConfirm) {
  const modal = document.getElementById("confirm-modal");
  const titleEl = document.getElementById("confirm-modal-title");
  const msgEl = document.getElementById("confirm-modal-message");
  const okBtn = document.getElementById("confirm-ok-btn");
  const cancelBtn = document.getElementById("confirm-cancel-btn");

  titleEl.textContent = title;
  msgEl.textContent = message;
  modal.classList.remove("hidden");

  const closeModal = () => {
    modal.classList.add("hidden");
    okBtn.onclick = null;
    cancelBtn.onclick = null;
  };

  cancelBtn.onclick = closeModal;
  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };
  okBtn.onclick = () => {
    closeModal();
    onConfirm();
  };
}

function stopAmbientSound(silent = false) {
  if (typeof activeAmbientStop === "function") {
    try { activeAmbientStop(); } catch (err) { /* ignore cleanup error */ }
  }
  activeAmbientStop = null;
  activeAmbientType = "";
  document.querySelectorAll("[data-ambient-sound]").forEach((btn) => {
    btn.classList.remove("active");
    btn.setAttribute("aria-pressed", "false");
  });
  const stopBtn = document.getElementById("ambient-stop-btn");
  const statusEl = document.getElementById("ambient-status-text");
  if (stopBtn) stopBtn.disabled = true;
  if (statusEl && !silent) statusEl.textContent = "";
}

function stopActiveTools() {
  if (breathingInterval) {
    clearInterval(breathingInterval);
    breathingInterval = null;
  }
  if (angerTimerInterval) {
    clearInterval(angerTimerInterval);
    angerTimerInterval = null;
  }
  if (focusTimerInterval) {
    clearInterval(focusTimerInterval);
    focusTimerInterval = null;
  }
  if (speakingChallengeInterval) {
    clearInterval(speakingChallengeInterval);
    speakingChallengeInterval = null;
  }
  if (eyeRestInterval) {
    clearInterval(eyeRestInterval);
    eyeRestInterval = null;
  }
  stopAmbientSound(true);
  if (typeof activeAudioCleanup === "function") {
    activeAudioCleanup();
    activeAudioCleanup = null;
  } else if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

function applyAccessibilitySettings() {
  const a11y = appState.accessibility || DEFAULT_STATE.accessibility;
  const htmlEl = document.documentElement;
  if (htmlEl && htmlEl.classList) {
    htmlEl.classList.toggle("font-large", a11y.fontScale === "large");
    htmlEl.classList.toggle("font-xlarge", a11y.fontScale === "xlarge");
  }
  const bodyEl = typeof document !== "undefined" ? document.body : null;
  if (bodyEl && bodyEl.classList) {
    bodyEl.classList.toggle("reading-mode", Boolean(a11y.readingMode));
    bodyEl.classList.toggle("reduced-motion", Boolean(a11y.reducedMotion));
    bodyEl.classList.toggle("high-contrast", Boolean(a11y.highContrast));
  }
  const readBtn = document.getElementById("quick-reading-btn");
  if (readBtn) {
    readBtn.classList.toggle("active", Boolean(a11y.readingMode));
    readBtn.setAttribute("aria-pressed", a11y.readingMode ? "true" : "false");
    readBtn.setAttribute("aria-label", t("readingToggleAria"));
  }
}

function checkAndFireBrowserNotification() {
  const prefs = appState.reminderPrefs;
  if (!prefs || !prefs.enabled || !prefs.browserNotify) return;
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (window.Notification.permission !== "granted") return;

  const today = getTodayDateKey();
  if (prefs.lastNotifiedDate === today) return;

  const [hh, mm] = (prefs.time || "08:30").split(":").map(Number);
  const now = new Date();
  const targetMinutes = (hh || 0) * 60 + (mm || 0);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  if (currentMinutes >= targetMinutes) {
    try {
      new window.Notification(t("notifTitle"), { body: t("notifBody") });
      appState.reminderPrefs.lastNotifiedDate = today;
      saveState();
    } catch (err) {
      /* ignore browser notification restrictions */
    }
  }
}

/**
 * Reveal sections smoothly on scroll while respecting reduced-motion preferences.
 */
function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal-on-scroll");
  if (!targets.length) return;

  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || typeof IntersectionObserver === "undefined") {
    targets.forEach((el) => el.classList.add("revealed"));
    return;
  }

  const revealVisible = () => {
    const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
    targets.forEach((el) => {
      if (el.classList.contains("revealed")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= viewH + 80) {
        el.classList.add("revealed");
      }
    });
  };

  revealVisible();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px 40px 0px" }
  );

  targets.forEach((el) => {
    if (!el.classList.contains("revealed")) {
      observer.observe(el);
    }
  });

  // Safety fallback so very tall sections on short viewports never stay hidden
  setTimeout(() => {
    targets.forEach((el) => el.classList.add("revealed"));
  }, 550);
}

function shouldShowDailyReminder() {
  const prefs = appState.reminderPrefs;
  if (!prefs || !prefs.enabled) return false;
  const today = getTodayDateKey();
  if (prefs.dismissedDate === today) return false;

  const [hh, mm] = (prefs.time || "08:30").split(":").map(Number);
  const now = new Date();
  const targetMinutes = (hh || 0) * 60 + (mm || 0);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= targetMinutes;
}

function applyTheme(theme) {
  appState.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  const sun = document.getElementById("theme-icon-sun");
  const moon = document.getElementById("theme-icon-moon");
  if (sun && moon) {
    sun.classList.toggle("hidden", theme === "light");
    moon.classList.toggle("hidden", theme === "dark");
  }
  saveState();
}

function syncShellTranslations() {
  const te = isTe();
  document.documentElement.lang = te ? "te" : "en";
  document.title = te
    ? "మైండ్ మాస్టరీ – మానసిక ఆరోగ్యం & వ్యక్తిగత వికాసం"
    : "Mind Mastery – Mental Wellness & Personal Growth";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll("[data-nav-chapter]").forEach((btn) => {
    const chId = btn.dataset.navChapter;
    const chIdx = CHAPTERS.findIndex((c) => c.id === chId);
    if (chIdx !== -1) {
      const ch = CHAPTERS[chIdx];
      const title = te ? ch.teTitle : ch.title;
      btn.textContent = `${chIdx + 1}. ${title}`;
    }
  });

  const langSwitch = document.querySelector(".lang-switch");
  if (langSwitch) langSwitch.setAttribute("aria-label", t("langSwitchAria"));

  const navEl = document.querySelector(".sidebar-nav");
  if (navEl) navEl.setAttribute("aria-label", t("navChaptersAria"));

  const menuBtn = document.getElementById("sidebar-open-btn");
  if (menuBtn) menuBtn.setAttribute("aria-label", t("toggleMenuAria"));

  const searchInput = document.getElementById("topbar-search-input");
  if (searchInput) {
    searchInput.placeholder = t("searchPlaceholder");
    searchInput.setAttribute("aria-label", t("searchInputAria"));
  }

  const readBtn = document.getElementById("quick-reading-btn");
  if (readBtn) {
    readBtn.setAttribute("aria-label", t("readingToggleAria"));
    readBtn.setAttribute("title", t("readingToggleAria"));
  }

  const breatheBtn = document.getElementById("quick-breathe-btn");
  if (breatheBtn) breatheBtn.setAttribute("title", t("navRelaxationCenter"));

  const footer = document.getElementById("footer-disclaimer");
  if (footer) footer.textContent = t("footerDisclaimer");
}

function applyLanguage(lang) {
  const normalized = normalizeLang(lang);
  appState.lang = normalized;
  selectedAudioLang = normalized;
  selectedCommDialogueLang = normalized;
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === normalized);
  });
  syncShellTranslations();
  saveState();
}

function updateProgressUI() {
  const total = CHAPTERS.length;
  const doneCount = appState.completedChapters.length;
  const pct = Math.round((doneCount / total) * 100);

  const pctEl = document.getElementById("sidebar-progress-pct");
  const fillEl = document.getElementById("sidebar-progress-fill");
  const subEl = document.getElementById("sidebar-progress-sub");
  const wrapEl = document.getElementById("sidebar-progress-bar-wrap");

  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
  if (subEl) subEl.textContent = t("progressSub", { done: doneCount, total });
  if (wrapEl) wrapEl.setAttribute("aria-valuenow", String(pct));

  // Update sidebar completion checkmarks
  document.querySelectorAll("[data-chapter-badge]").forEach((badge) => {
    const id = badge.dataset.chapterBadge;
    const isDone = appState.completedChapters.includes(id);
    badge.classList.toggle("completed", isDone);
    badge.textContent = isDone ? "✓" : "";
  });
}

/* ---------- 5. Navigation & Page Router ---------- */
function getPageTitle(pageId) {
  const map = {
    dashboard: "navDashboard",
    "learning-roadmap": "navRoadmap",
    "smart-search": "navSmartSearch",
    goals: "navGoals",
    "weekly-review": "navWeeklyReview",
    "revision-center": "navRevisionCenter",
    "relaxation-center": "navRelaxationCenter",
    "daily-challenge": "navDailyChallenge",
    "audio-lessons": "navAudioLessons",
    "quote-gallery": "navQuoteGallery",
    "growth-journey": "navGrowthJourney",
    journal: "navJournal",
    "mood-tracker": "navMoodTracker",
    settings: "navSettings"
  };
  const key = map[pageId];
  return key ? t(key) : t("navDashboard");
}

function navigateTo(pageId, options = {}) {
  stopActiveTools();
  if (pageId !== "journal") {
    editingJournalId = "";
  }

  const chapterIndex = CHAPTERS.findIndex((c) => c.id === pageId);
  const chapter = chapterIndex !== -1 ? CHAPTERS[chapterIndex] : null;
  const knownPages = new Set([
    "dashboard",
    "learning-roadmap",
    "smart-search",
    "goals",
    "weekly-review",
    "revision-center",
    "relaxation-center",
    "daily-challenge",
    "audio-lessons",
    "quote-gallery",
    "growth-journey",
    "journal",
    "mood-tracker",
    "settings"
  ]);
  const resolvedPage = chapter || knownPages.has(pageId) ? pageId : "dashboard";
  currentPage = resolvedPage;

  // Update active sidebar button
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === resolvedPage);
  });

  // Update topbar title
  const titleEl = document.getElementById("topbar-title");
  if (titleEl) {
    titleEl.textContent = chapter
      ? `${chapterIndex + 1}. ${isTe() ? chapter.teTitle : chapter.title}`
      : getPageTitle(resolvedPage);
  }

  // Close mobile sidebar if open
  closeMobileSidebar();

  // Render view
  const container = document.getElementById("app-content");
  if (!container) return;

  if (resolvedPage === "dashboard") {
    container.innerHTML = renderDashboard();
    bindDashboardEvents();
  } else if (chapter) {
    container.innerHTML = renderChapterView(chapter);
    bindChapterEvents(chapter);
  } else if (resolvedPage === "learning-roadmap") {
    container.innerHTML = renderLearningRoadmapView();
    bindLearningRoadmapEvents();
  } else if (resolvedPage === "smart-search") {
    if (typeof options.query === "string") currentSearchQuery = options.query;
    container.innerHTML = renderSmartSearchView();
    bindSmartSearchEvents();
  } else if (resolvedPage === "goals") {
    container.innerHTML = renderGoalsView();
    bindGoalsEvents();
  } else if (resolvedPage === "weekly-review") {
    container.innerHTML = renderWeeklyReviewView();
    bindWeeklyReviewEvents();
  } else if (resolvedPage === "revision-center") {
    container.innerHTML = renderRevisionCenterView();
    bindRevisionCenterEvents();
  } else if (resolvedPage === "relaxation-center") {
    container.innerHTML = renderRelaxationCenterView();
    bindRelaxationCenterEvents();
  } else if (resolvedPage === "daily-challenge") {
    container.innerHTML = renderDailyChallengeView();
    bindDailyChallengeEvents();
  } else if (resolvedPage === "audio-lessons") {
    container.innerHTML = renderAudioLessonsView();
    bindAudioLessonsEvents();
  } else if (resolvedPage === "quote-gallery") {
    container.innerHTML = renderQuoteGalleryView(options.category || "All", options.onlyFavs || false);
    bindQuoteGalleryEvents();
  } else if (resolvedPage === "growth-journey") {
    container.innerHTML = renderGrowthJourneyView();
    bindGrowthJourneyEvents();
  } else if (resolvedPage === "journal") {
    container.innerHTML = renderJournalView(options.prefillPrompt || "");
    bindJournalEvents();
  } else if (resolvedPage === "mood-tracker") {
    container.innerHTML = renderMoodTrackerView();
    bindMoodTrackerEvents();
  } else if (resolvedPage === "settings") {
    container.innerHTML = renderSettingsView();
    bindSettingsEvents();
  }

  initScrollReveal();

  // Optional scroll target (e.g. Mindfulness Breathing shortcut)
  if (options.scrollTo) {
    setTimeout(() => {
      const target = document.getElementById(options.scrollTo);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function openMobileSidebar() {
  document.getElementById("sidebar")?.classList.add("open");
  document.getElementById("sidebar-overlay")?.classList.add("open");
  document.body?.classList?.add("sidebar-open");
  document.getElementById("sidebar-open-btn")?.setAttribute("aria-expanded", "true");
}

function closeMobileSidebar() {
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebar-overlay")?.classList.remove("open");
  document.body?.classList?.remove("sidebar-open");
  document.getElementById("sidebar-open-btn")?.setAttribute("aria-expanded", "false");
}

/* ---------- 6. View Renderers ---------- */

function renderDashboard() {
  const te = isTe();
  const doneCount = appState.completedChapters.length;
  const totalChapters = CHAPTERS.length;
  const pct = Math.round((doneCount / totalChapters) * 100);

  const tasksDone = appState.dailyTasks.filter((task) => task.done).length;
  const totalTasks = appState.dailyTasks.length;

  const latestMood = appState.moodEntries[0];
  const moodObj = latestMood ? MOODS.find((m) => m.id === latestMood.moodId) : null;

  const quote = QUOTES[currentQuoteIndex];
  const aff = AFFIRMATIONS[currentAffirmationIndex];
  const unlockedBadges = getUnlockedAchievements();

  const heroFallback = createIllustrationFallback(t("appName"), "#312e81", "#0d9488");
  const nextChapterObj = CHAPTERS.find((c) => !appState.completedChapters.includes(c.id));
  const todayKey = getTodayDateKey();
  const todayChallenge = getDailyChallengeForDate(todayKey);
  const todayChallengeDone = isChallengeCompletedOnDate(todayKey);
  const lastChapter = CHAPTERS[CHAPTERS.length - 1];

  return `
    <div class="stack-lg view-animate">
      ${shouldShowDailyReminder() ? `
        <div class="reminder-banner" role="region" aria-label="${escapeHtml(t("dashReminderAria"))}">
          <div>
            <strong>⏰ ${escapeHtml(t("dashReminderLabel"))} (${escapeHtml(appState.reminderPrefs.time)}):</strong>
            ${escapeHtml(t("dashReminderBody"))}
          </div>
          <div style="display:flex;gap:0.5rem;">
            ${nextChapterObj ? `<button class="btn btn-primary btn-sm" type="button" data-jump-page="${nextChapterObj.id}">${escapeHtml(t("dashStartNextLesson"))}</button>` : ""}
            <button id="dismiss-reminder-btn" class="btn btn-outline btn-sm" type="button">${escapeHtml(t("dashDismissToday"))}</button>
          </div>
        </div>
      ` : ""}

      <!-- Welcome Hero with Inspirational Background & Floating Orbs -->
      <section class="hero-banner">
        <img
          class="hero-bg-img"
          src="${DASHBOARD_HERO_IMAGE}"
          alt="${escapeHtml(t("dashHeroAlt"))}"
          onerror="this.onerror=null;this.src='${heroFallback}';"
        />
        <div class="hero-overlay" aria-hidden="true"></div>
        <div class="float-orb orb-1" aria-hidden="true"></div>
        <div class="float-orb orb-2" aria-hidden="true"></div>

        <div>
          <span class="hero-badge">${escapeHtml(t("dashHeroBadge"))}</span>
          <h2>${escapeHtml(getGreeting())}, ${escapeHtml(appState.userName)}!</h2>
          <p class="hero-subtitle">
            ${escapeHtml(t("dashHeroSub"))}
          </p>
          <div class="hero-actions">
            <button id="dash-mindfulness-btn" class="btn hero-btn-light" type="button">
              ${escapeHtml(t("dashBtnBreathe"))}
            </button>
            <button class="btn hero-btn-glass" type="button" data-jump-page="daily-challenge">
              ${escapeHtml(t("dashBtnChallenge"))}
            </button>
            <button class="btn hero-btn-glass" type="button" data-jump-page="audio-lessons">
              ${escapeHtml(t("dashBtnAudio"))}
            </button>
            <button id="dash-journal-btn" class="btn hero-btn-glass" type="button">
              ${escapeHtml(t("dashBtnJournal"))}
            </button>
          </div>
        </div>

        <div class="quote-box">
          <span class="quote-label">${escapeHtml(t("dashDailyQuote"))}</span>
          <p class="quote-text">"${escapeHtml(te ? (quote.te || quote.text) : quote.text)}"</p>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="quote-author">— ${escapeHtml(te ? (quote.teAuthor || quote.author) : quote.author)}</span>
            <div style="display:flex;gap:0.4rem;">
              <button id="next-quote-btn" class="btn btn-sm hero-btn-glass" type="button">${escapeHtml(t("dashNewQuote"))}</button>
              <button class="btn btn-sm hero-btn-glass" type="button" data-jump-page="quote-gallery">${escapeHtml(t("dashExploreAll"))}</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Animated Daily Activity Summary Stats -->
      <section class="grid-4 reveal-on-scroll" aria-label="${escapeHtml(t("dashStatsAria"))}">
        <div class="card stat-card">
          <div class="stat-icon accent" aria-hidden="true">📘</div>
          <div>
            <span class="stat-value">${doneCount} / ${totalChapters} (${pct}%)</span>
            <span class="stat-label">${escapeHtml(t("dashStatChapters"))}</span>
          </div>
        </div>

        <div class="card stat-card">
          <div class="stat-icon teal" aria-hidden="true">✅</div>
          <div>
            <span class="stat-value">${tasksDone} / ${totalTasks}</span>
            <span class="stat-label">${escapeHtml(t("dashStatTasks"))}</span>
          </div>
        </div>

        <div class="card stat-card">
          <div class="stat-icon amber" aria-hidden="true">🎯</div>
          <div>
            <span class="stat-value">${appState.dailyChallenges.history.length}</span>
            <span class="stat-label">${escapeHtml(t("dashStatChallenges"))}</span>
          </div>
        </div>

        <div class="card stat-card">
          <div class="stat-icon rose" aria-hidden="true">${moodObj ? moodObj.emoji : "🙂"}</div>
          <div>
            <span class="stat-value">${moodObj ? escapeHtml(te ? moodObj.teLabel : moodObj.label) : escapeHtml(t("dashNotLogged"))}</span>
            <span class="stat-label">${escapeHtml(t("dashStatMood"))}</span>
          </div>
        </div>
      </section>

      <!-- Today's Daily Mind Challenge & Audio Lessons Spotlight -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card" style="background:var(--gradient-card);">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("navDailyChallenge"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dashChallengeSub"))}</p>
            </div>
            <span class="pill ${todayChallengeDone ? "pill-done" : "pill-amber"}">${todayChallengeDone ? escapeHtml(t("dashDoneToday")) : escapeHtml(localizeCategory(todayChallenge.category))}</span>
          </div>
          <strong style="display:block;font-size:1rem;margin-bottom:0.45rem;">${escapeHtml(te ? todayChallenge.teTitle : todayChallenge.title)}</strong>
          <p style="font-size:0.88rem;margin-bottom:0.9rem;">${escapeHtml(pick(todayChallenge.explanation))}</p>
          <button class="btn btn-primary btn-sm" type="button" data-jump-page="daily-challenge">
            ${escapeHtml(todayChallengeDone ? t("dashReviewChallenge") : t("dashStartChallenge"))}
          </button>
        </div>

        <div class="card" style="background:var(--gradient-card);">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("navAudioLessons"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dashAudioSub"))}</p>
            </div>
            <span class="pill pill-teal">${escapeHtml(t("dashAudioPill"))}</span>
          </div>
          <p style="font-size:0.9rem;margin-bottom:0.9rem;">
            ${escapeHtml(t("dashAudioDesc"))}
          </p>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
            <button class="btn btn-teal btn-sm" type="button" data-jump-page="audio-lessons">${escapeHtml(t("dashOpenAudio"))}</button>
            <button id="dash-anger-pause-btn" class="btn btn-outline btn-sm" type="button">${escapeHtml(t("dashAngerPauseBtn"))}</button>
          </div>
        </div>
      </section>

      <!-- Learning Journey Timeline -->
      <section class="card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("dashTimelineTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("dashTimelineSub"))}</p>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            ${nextChapterObj ? `<button class="btn btn-primary btn-sm" type="button" data-jump-page="${nextChapterObj.id}">${escapeHtml(t("dashRecommendedBadge"))}: ${escapeHtml(te ? nextChapterObj.teTitle : nextChapterObj.title)}</button>` : ""}
            <button class="btn btn-outline btn-sm" type="button" data-jump-page="learning-roadmap">${escapeHtml(t("dashRoadmapLink"))}</button>
            <button class="btn btn-soft btn-sm" type="button" data-jump-page="growth-journey">${escapeHtml(t("dashBadgesTimelineBtn"))}</button>
            <button id="dash-print-summary-btn" class="btn btn-outline btn-sm" type="button">${escapeHtml(t("dashPrintSummaryBtn"))}</button>
          </div>
        </div>

        <div class="progress-track lg" style="margin-bottom:1rem;">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>

        <div class="journey-timeline">
          ${CHAPTERS.map((c, idx) => {
            const done = appState.completedChapters.includes(c.id);
            const isNext = nextChapterObj && nextChapterObj.id === c.id;
            const isFav = appState.favoriteChapters.includes(c.id);
            const cTitle = te ? c.teTitle : c.title;
            return `
              <button
                type="button"
                class="journey-node ${done ? "completed" : ""} ${isNext ? "next-up" : ""}"
                data-jump-page="${c.id}"
                title="${escapeHtml(cTitle)}"
              >
                <div class="journey-step-badge">
                  <span>${escapeHtml(t("dashStepLabel", { num: idx + 1 }))}</span>
                  <span>${done ? `✓ ${escapeHtml(t("doneBadge"))}` : isNext ? escapeHtml(t("dashNextArrow")) : (isFav ? "♥" : "")}</span>
                </div>
                <strong style="font-size:0.88rem;">${escapeHtml(cTitle)}</strong>
              </button>
            `;
          }).join("")}
        </div>
      </section>

      <!-- Daily Affirmations + Achievement Badges Preview -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("dashAffirmationsTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dashAffirmationsSub"))}</p>
            </div>
            <button id="new-affirmation-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("dashNewAffirmation"))}</button>
          </div>

          <div class="affirmation-box">
            <p class="${te ? "affirmation-te" : "affirmation-en"}">"${escapeHtml(te ? aff.te : aff.en)}"</p>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
            <button class="btn btn-outline btn-sm" type="button" data-jump-page="mood-tracker">${escapeHtml(t("dashLogMoodBtn"))}</button>
            <button class="btn btn-outline btn-sm" type="button" data-jump-page="quote-gallery">${escapeHtml(t("navQuoteGallery"))} (${appState.favoriteQuotes.length} ★)</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("dashMilestonesTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dashMilestonesSub", { unlocked: unlockedBadges.length, total: ACHIEVEMENTS.length }))}</p>
            </div>
            <button class="btn btn-soft btn-sm" type="button" data-jump-page="growth-journey">${escapeHtml(t("dashViewAllBtn"))}</button>
          </div>

          <div class="grid-2" style="gap:0.7rem;">
            ${ACHIEVEMENTS.slice(0, 4).map((b) => {
              const unlocked = b.check(appState);
              return `
                <div class="badge-card ${unlocked ? "unlocked" : "locked"}" style="padding:0.75rem;">
                  <div class="badge-icon" style="width:40px;height:40px;font-size:1.2rem;">${b.icon}</div>
                  <strong style="font-size:0.86rem;">${escapeHtml(te ? b.teTitle : b.title)}</strong>
                  <small style="font-size:0.75rem;color:var(--text-muted);">${unlocked ? escapeHtml(t("dashUnlocked")) : escapeHtml(te ? b.teDesc : b.desc)}</small>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </section>

      <!-- Daily Learning Goals & Daily Tasks -->
      <section class="grid-2 reveal-on-scroll">
        <!-- Daily Learning Goals -->
        <div class="card">
          <div class="card-header">
            <div>
            <p class="card-subtitle">${escapeHtml(t("dashAllChaptersSub", { total: totalChapters }))}</p>
          </div>
          <button class="btn btn-soft btn-sm" type="button" data-jump-page="${lastChapter.id}">${CHAPTERS.length}. ${escapeHtml(te ? lastChapter.teTitle : lastChapter.title)}</button>
        </div>

        <div class="grid-3">
          ${CHAPTERS.map((c, idx) => {
            const isDone = appState.completedChapters.includes(c.id);
            const isFav = appState.favoriteChapters.includes(c.id);
            const media = getChapterMedia(c);
            const cTitle = te ? c.teTitle : c.title;
            const cTag = te ? (c.teTag || c.tag) : c.tag;
            const cDesc = te ? (c.teShortDesc || c.shortDesc) : c.shortDesc;
            return `
              <button class="quick-card" type="button" data-jump-page="${c.id}">
                <div class="quick-card-media">
                  <img
                    class="quick-card-img"
                    src="${media.url}"
                    alt="${escapeHtml(media.displayAlt)}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${media.fallback}';"
                  />
                </div>
                <div class="quick-card-body">
                  <div class="quick-card-top">
                    <span class="pill pill-accent">${escapeHtml(t("dashChapterPill", { num: idx + 1, tag: cTag }))}</span>
                    <span class="pill ${isDone ? "pill-done" : "pill-teal"}">${isDone ? `✓ ${escapeHtml(t("doneBadge"))}` : (isFav ? escapeHtml(t("dashSavedPill")) : escapeHtml(t("dashLessonPill")))}</span>
                  </div>
                  <strong style="font-size:1.02rem;">${idx + 1}. ${escapeHtml(cTitle)}</strong>
                  <p style="font-size:0.86rem;margin:0;">${escapeHtml(cDesc)}</p>
                </div>
              </button>
            `;
          }).join("")}
        </div>
      </section>
    </div>
  `;
}

/**
 * Helper to render bilingual text or list inside a lesson block depending on appState.lang
 */
function renderBilingualText(enText, teText) {
  if (isTe()) {
    return `<p>${escapeHtml(teText || enText)}</p>`;
  }
  return `<p>${escapeHtml(enText || teText)}</p>`;
}

function renderBilingualList(enList, teList) {
  const list = isTe() ? (teList || enList) : (enList || teList);
  return `<ul class="lesson-list">${list.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function getChapterTechniqueGuides(chapterId) {
  const p1 = (typeof window !== "undefined" && window.TECHNIQUES_PART_1) || {};
  const p2 = (typeof window !== "undefined" && window.TECHNIQUES_PART_2) || {};
  return p1[chapterId] || p2[chapterId] || null;
}

function renderPracticalTechniques(chapter, openIndices = [0], allExpanded = false) {
  const te = isTe();
  const guides = getChapterTechniqueGuides(chapter.id);
  if (!Array.isArray(guides) || guides.length === 0) {
    return renderBilingualList(chapter.techniques.en, chapter.techniques.te);
  }

  const practicedSet = new Set(appState.completedTechniques || []);
  const practicedCount = guides.filter((_, i) => practicedSet.has(`${chapter.id}::${i}`)).length;
  const chName = te ? chapter.teTitle : chapter.title;
  const visuals = typeof window !== "undefined" ? window.MIND_MASTERY_VISUALS : null;

  return `
    <div class="card-header" style="margin-bottom:0.85rem;">
      <div class="lesson-block-header" style="margin-bottom:0;">
        <span class="step-num">5</span>
        <h3>🛠️ ${escapeHtml(t("chSecTechniques"))}</h3>
      </div>
      <div class="tech-section-meta">
        <span class="tech-progress-pill">${escapeHtml(t("techPracticedCount", { done: practicedCount, total: guides.length }))}</span>
        <button id="toggle-all-techs-btn" class="btn btn-soft btn-sm" type="button" data-expanded="${allExpanded ? "1" : "0"}">
          ${escapeHtml(allExpanded ? t("techCollapseAll") : t("techExpandAll"))}
        </button>
      </div>
    </div>

    <div class="tech-list" id="chapter-tech-list">
      ${guides.map((g, idx) => {
        const techKey = `${chapter.id}::${idx}`;
        const isDone = practicedSet.has(techKey);
        const isOpen = allExpanded || openIndices.includes(idx);
        const title = te ? g.titleTe : g.titleEn;
        const summary = te ? g.summaryTe : g.summaryEn;
        const meaning = te ? g.meaningTe : g.meaningEn;
        const why = te ? g.whyTe : g.whyEn;
        const how = te ? g.howTe : g.howEn;
        const steps = te ? g.stepsTe : g.stepsEn;
        const example = te ? g.exampleTe : g.exampleEn;
        const when = te ? g.whenTe : g.whenEn;
        const mistakes = te ? g.mistakesTe : g.mistakesEn;
        const practice = te ? g.practiceTe : g.practiceEn;
        const takeaway = te ? g.takeawayTe : g.takeawayEn;
        const imgUrl = visuals && typeof visuals.createTechniqueVisual === "function"
          ? visuals.createTechniqueVisual(chapter.id, idx, title)
          : createIllustrationFallback(title, "#4338ca", "#0d9488");
        const fallbackImg = createIllustrationFallback(title, "#4338ca", "#0d9488");

        return `
          <details class="tech-card" data-tech-idx="${idx}" ${isOpen ? "open" : ""}>
            <summary class="tech-summary">
              <div class="tech-summary-left">
                <span class="tech-num-badge">${idx + 1}</span>
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.2rem;">
                    <h4 class="tech-title" style="margin:0;">${escapeHtml(title)}</h4>
                    ${isDone ? `<span class="pill pill-done">${escapeHtml(t("techDonePill"))}</span>` : ""}
                  </div>
                  <p class="tech-preview">${escapeHtml(summary)}</p>
                </div>
              </div>
              <span class="tech-chevron" aria-hidden="true">▾</span>
            </summary>

            <div class="tech-body">
              <div class="tech-visual-card">
                <div class="tech-visual-frame">
                  <img
                    class="tech-visual-img"
                    src="${imgUrl}"
                    alt="${escapeHtml(`${chName} — ${title}`)}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${fallbackImg}';"
                  />
                </div>
                <div class="tech-visual-info">
                  <span class="pill pill-accent">${escapeHtml(t("techVisualLabel"))} • ${idx + 1}/${guides.length}</span>
                  <strong style="font-size:0.96rem;color:var(--text-primary);">${escapeHtml(title)}</strong>
                  <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">${escapeHtml(summary)}</p>
                  <button
                    type="button"
                    class="btn btn-sm ${isDone ? "btn-success" : "btn-primary"}"
                    data-toggle-tech="${techKey}"
                  >
                    ${escapeHtml(isDone ? t("techDoneBtn") : t("techMarkBtn"))}
                  </button>
                </div>
              </div>

              <div class="tech-grid">
                <div class="tech-subcard">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblMeaning"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(meaning)}</p>
                </div>

                <div class="tech-subcard">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblWhy"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(why)}</p>
                </div>

                <div class="tech-subcard">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblHow"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(how)}</p>
                </div>

                <div class="tech-subcard">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblWhen"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(when)}</p>
                </div>

                <div class="tech-subcard tech-subcard-full">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblSteps"))}</h5>
                  <ol class="tech-steps">
                    ${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
                  </ol>
                </div>

                <div class="tech-subcard tech-example tech-subcard-full">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblExample"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(example)}</p>
                </div>

                <div class="tech-subcard tech-subcard-full">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblMistakes"))}</h5>
                  <ul class="tech-mistakes">
                    ${mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
                  </ul>
                </div>

                <div class="tech-subcard tech-practice">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblPractice"))}</h5>
                  <p style="margin:0;font-size:0.92rem;">${escapeHtml(practice)}</p>
                </div>

                <div class="tech-subcard tech-takeaway">
                  <h5 class="tech-subcard-title">${escapeHtml(t("techLblTakeaway"))}</h5>
                  <p style="margin:0;font-size:0.92rem;font-weight:600;color:var(--text-primary);">${escapeHtml(takeaway)}</p>
                </div>
              </div>
            </div>
          </details>
        `;
      }).join("")}
    </div>
  `;
}

function renderChapterView(chapter) {
  const te = isTe();
  const chapterIndex = CHAPTERS.findIndex((c) => c.id === chapter.id);
  const prevChapter = chapterIndex > 0 ? CHAPTERS[chapterIndex - 1] : null;
  const nextChapter = chapterIndex < CHAPTERS.length - 1 ? CHAPTERS[chapterIndex + 1] : null;
  const isCompleted = appState.completedChapters.includes(chapter.id);
  const isFavorited = appState.favoriteChapters.includes(chapter.id);
  const showCelebration = justCompletedChapterId === chapter.id;
  if (showCelebration) justCompletedChapterId = null;
  const media = getChapterMedia(chapter);

  const chapterTitle = te ? chapter.teTitle : chapter.title;
  const chapterTag = te ? (chapter.teTag || chapter.tag) : chapter.tag;
  const chapterDesc = te ? (chapter.teShortDesc || chapter.shortDesc) : chapter.shortDesc;

  return `
    <div class="stack-lg view-animate">
      <!-- Relevant Chapter Hero Image -->
      <section class="chapter-visual-banner">
        <img
          class="chapter-visual-img"
          src="${media.url}"
          alt="${escapeHtml(media.displayAlt)}"
          onerror="this.onerror=null;this.src='${media.fallback}';"
        />
        <div class="chapter-visual-overlay">
          <div class="chapter-visual-caption">
            <span>${escapeHtml(t("chOfTotal", { num: chapterIndex + 1, total: CHAPTERS.length, tag: chapterTag }))}</span>
            <strong>${escapeHtml(media.displayCaption)}</strong>
          </div>
          <button
            id="toggle-favorite-chapter-btn"
            class="fav-btn glass ${isFavorited ? "active" : ""}"
            type="button"
            aria-pressed="${isFavorited ? "true" : "false"}"
          >
            ${escapeHtml(isFavorited ? t("chFavorited") : t("chSaveLesson"))}
          </button>
        </div>
      </section>

      ${showCelebration ? `
        <div class="completion-celebration" role="status">
          <div>
            <strong style="font-size:1.05rem;color:var(--emerald);">${escapeHtml(t("chCompletedToastTitle"))}</strong>
            <p style="margin:0.15rem 0 0;font-size:0.9rem;">
              ${escapeHtml(t("chCompletedBannerBody", { title: chapterTitle }))}
            </p>
          </div>
          <button class="btn btn-teal btn-sm" type="button" data-jump-page="growth-journey">${escapeHtml(t("chViewMilestones"))}</button>
        </div>
      ` : ""}

      <!-- Lesson Header & Actions -->
      <section class="lesson-hero">
        <div class="lesson-hero-info">
          <span class="pill pill-accent" style="margin-bottom:0.5rem;">${escapeHtml(t("chOfTotal", { num: chapterIndex + 1, total: CHAPTERS.length, tag: chapterTag }))}</span>
          <h2>${escapeHtml(chapterTitle)}</h2>
          <p style="margin:0;">${escapeHtml(chapterDesc)}</p>
        </div>

        <div class="lesson-hero-actions">
          <button
            id="toggle-chapter-complete-btn"
            class="btn ${isCompleted ? "btn-success" : "btn-primary"}"
            type="button"
          >
            ${escapeHtml(isCompleted ? t("chCompletedUndo") : t("chMarkComplete"))}
          </button>
          <button id="chapter-journal-btn" class="btn btn-outline" type="button">
            ${escapeHtml(t("chReflectJournal"))}
          </button>
        </div>
      </section>

      <!-- 8 Structured Educational Sections -->
      <section class="lesson-section-grid">
        <!-- 1. Introduction -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">1</span>
            <h3>${escapeHtml(t("chSecIntro"))}</h3>
          </div>
          ${renderBilingualText(chapter.intro.en, chapter.intro.te)}
        </article>

        <!-- 2. Meaning -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">2</span>
            <h3>${escapeHtml(t("chSecMeaning"))}</h3>
          </div>
          ${renderBilingualText(chapter.meaning.en, chapter.meaning.te)}
        </article>

        <!-- 3. Common Situations -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">3</span>
            <h3>${escapeHtml(t("chSecSituations"))}</h3>
          </div>
          ${renderBilingualList(chapter.situations.en, chapter.situations.te)}
        </article>

        <!-- 4. Examples -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">4</span>
            <h3>${escapeHtml(t("chSecExamples"))}</h3>
          </div>
          ${renderBilingualList(chapter.examples.en, chapter.examples.te)}
        </article>

        <!-- Special Comparison Block (for Overthinking: Problem-Solving vs Repetitive Thinking) -->
        ${chapter.comparison ? `
          <article class="lesson-block full-span reveal-on-scroll">
            <div class="lesson-block-header">
              <span class="step-num">★</span>
              <h3>${escapeHtml(t("chSecComparison"))}</h3>
            </div>
            <div class="comparison-grid">
              <div class="comparison-card">
                <h4 style="color:var(--emerald);">✓ ${escapeHtml(te ? (chapter.comparison.teLeftTitle || chapter.comparison.leftTitle) : chapter.comparison.leftTitle)}</h4>
                <ul class="lesson-list">
                  ${(te ? (chapter.comparison.teLeftPoints || chapter.comparison.leftPoints) : chapter.comparison.leftPoints).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
                </ul>
              </div>
              <div class="comparison-card">
                <h4 style="color:var(--rose);">↻ ${escapeHtml(te ? (chapter.comparison.teRightTitle || chapter.comparison.rightTitle) : chapter.comparison.rightTitle)}</h4>
                <ul class="lesson-list">
                  ${(te ? (chapter.comparison.teRightPoints || chapter.comparison.rightPoints) : chapter.comparison.rightPoints).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}
                </ul>
              </div>
            </div>
            ${te && chapter.comparison.teNote ? `
              <div class="telugu-box">
                <span class="telugu-tag">${escapeHtml(t("chTeSummaryTag"))}</span>
                <p>${escapeHtml(chapter.comparison.teNote)}</p>
              </div>
            ` : ""}
          </article>
        ` : ""}

        <!-- 5. Practical Techniques -->
        <article id="chapter-tech-section" class="lesson-block full-span reveal-on-scroll">
          ${renderPracticalTechniques(chapter)}
        </article>

        <!-- 6. Daily Activity -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">6</span>
            <h3>${escapeHtml(t("chSecDailyActivity"))}</h3>
          </div>
          ${renderBilingualText(chapter.dailyActivity.en, chapter.dailyActivity.te)}
        </article>

        <!-- 7. Reflection Questions -->
        <article class="lesson-block reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num">7</span>
            <h3>${escapeHtml(t("chSecReflections"))}</h3>
          </div>
          ${renderBilingualList(chapter.reflectionQuestions.en, chapter.reflectionQuestions.te)}
          <div style="margin-top:0.9rem;">
            <button id="chapter-reflection-save-btn" class="btn btn-soft btn-sm" type="button">
              ${escapeHtml(t("chAnswerInJournal"))}
            </button>
          </div>
        </article>

        <!-- 8. Key Takeaway -->
        <article class="lesson-block full-span takeaway-banner reveal-on-scroll">
          <div class="lesson-block-header">
            <span class="step-num" style="background:rgba(255,255,255,0.22);color:#fff;">8</span>
            <h3>${escapeHtml(t("chSecTakeaway"))}</h3>
          </div>
          ${renderBilingualText(chapter.takeaway.en, chapter.takeaway.te)}
        </article>
      </section>

      <!-- Interactive Chapter-Specific Tools / Exercises -->
      ${chapter.interactiveTool === "anger-pause" ? renderAngerPauseTool() : ""}
      ${chapter.interactiveTool === "mindfulness-tools" ? renderMindfulnessTools() : ""}
      ${chapter.interactiveTool === "transformation-plan" ? renderTransformationPlanTool() : ""}
      ${chapter.interactiveTool === "speaking-studio" ? renderSpeakingStudio() : ""}
      ${chapter.interactiveTool === "communication-studio" ? renderCommunicationStudio() : ""}
      ${!chapter.interactiveTool ? renderChapterExercise(chapter.id) : ""}

      <!-- Prev / Next Chapter Navigation -->
      <nav class="lesson-footer-nav" aria-label="${escapeHtml(t("chNavAria"))}">
        <div>
          ${prevChapter ? `<button class="btn btn-outline" type="button" data-jump-page="${prevChapter.id}">${escapeHtml(t("chPrevPrefix", { title: te ? prevChapter.teTitle : prevChapter.title }))}</button>` : `<button class="btn btn-outline" type="button" data-jump-page="dashboard">${escapeHtml(t("chBackDashboard"))}</button>`}
        </div>
        <div>
          ${nextChapter ? `<button class="btn btn-primary" type="button" data-jump-page="${nextChapter.id}">${escapeHtml(t("chNextPrefix", { title: te ? nextChapter.teTitle : nextChapter.title }))}</button>` : `<button class="btn btn-primary" type="button" data-jump-page="growth-journey">${escapeHtml(t("chViewGrowthJourney"))}</button>`}
        </div>
      </nav>
    </div>
  `;
}

function renderMindfulnessTools() {
  const groundingItems = [
    { id: "g-5", label: t("grounding5") },
    { id: "g-4", label: t("grounding4") },
    { id: "g-3", label: t("grounding3") },
    { id: "g-2", label: t("grounding2") },
    { id: "g-1", label: t("grounding1") }
  ];

  return `
    <section id="breathing-tool-section" class="grid-2">
      <!-- Interactive Breathing Tool -->
      <div class="tool-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("toolBreatheTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("toolBreatheSub"))}</p>
          </div>
          <select id="breathing-pace-select" class="select" style="width:auto;" aria-label="${escapeHtml(t("toolBreathePaceAria"))}">
            <option value="4000-4000">${escapeHtml(t("toolBreatheBalanced"))}</option>
            <option value="4000-6000">${escapeHtml(t("toolBreatheSoothing"))}</option>
          </select>
        </div>

        <div class="breathing-stage">
          <div class="breathing-orb-wrap">
            <div class="breathing-ring" aria-hidden="true"></div>
            <div id="breathing-orb" class="breathing-orb">${escapeHtml(t("toolBreatheReady"))}</div>
          </div>

          <div id="breathing-instruction" class="breathing-instruction">
            ${escapeHtml(t("toolBreatheStartPrompt"))}
          </div>
          <p id="breathing-subtext" style="font-size:0.88rem;margin:0;">
            ${escapeHtml(t("toolBreatheCycles"))} <strong id="breathing-cycles">0</strong>
          </p>

          <div class="tool-controls">
            <button id="breathing-start-btn" class="btn btn-teal" type="button">${escapeHtml(t("toolBreatheStartBtn"))}</button>
            <button id="breathing-stop-btn" class="btn btn-outline" type="button" disabled>${escapeHtml(t("stop"))}</button>
          </div>
        </div>
      </div>

      <!-- 5-4-3-2-1 Grounding Activity -->
      <div class="tool-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("toolGroundingTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("toolGroundingSub"))}</p>
          </div>
          <button id="grounding-reset-btn" class="btn btn-outline btn-sm" type="button">${escapeHtml(t("reset"))}</button>
        </div>

        <ul class="checklist" id="grounding-checklist">
          ${groundingItems.map((item) => `
            <li class="check-row">
              <label class="check-label">
                <input type="checkbox" class="grounding-check" />
                <span class="check-text">${escapeHtml(item.label)}</span>
              </label>
            </li>
          `).join("")}
        </ul>
        <p id="grounding-status" style="margin-top:0.85rem;font-size:0.88rem;color:var(--teal);font-weight:600;"></p>
      </div>
    </section>
  `;
}

function renderAngerPauseTool() {
  return `
    <section id="anger-pause-section" class="tool-card">
      <div class="card-header">
        <div>
          <h3 class="card-title">${escapeHtml(t("toolAngerTitle"))}</h3>
          <p class="card-subtitle">${escapeHtml(t("toolAngerSub"))}</p>
        </div>
        <select id="anger-duration-select" class="select" style="width:auto;" aria-label="${escapeHtml(t("toolAngerDurAria"))}">
          <option value="30">${escapeHtml(t("toolAngerSec30"))}</option>
          <option value="60" selected>${escapeHtml(t("toolAngerSec60"))}</option>
          <option value="90">${escapeHtml(t("toolAngerSec90"))}</option>
        </select>
      </div>

      <div class="anger-pause-grid">
        <div class="timer-circle-wrap">
          <div class="timer-svg-box">
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <circle class="timer-bg-circle" cx="80" cy="80" r="68" />
              <circle
                id="anger-progress-circle"
                class="timer-fg-circle"
                cx="80"
                cy="80"
                r="68"
                stroke-dasharray="427.26"
                stroke-dashoffset="0"
              />
            </svg>
            <div class="timer-readout">
              <strong id="anger-timer-display">60s</strong>
              <span id="anger-timer-state">${escapeHtml(t("toolAngerReadyState"))}</span>
            </div>
          </div>

          <div class="tool-controls">
            <button id="anger-start-btn" class="btn btn-teal btn-sm" type="button">${escapeHtml(t("toolAngerStartBtn"))}</button>
            <button id="anger-stop-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("toolAngerStopBtn"))}</button>
          </div>
        </div>

        <div>
          <h4 style="margin-bottom:0.35rem;">${escapeHtml(t("toolAngerRemTitle"))}</h4>
          <p style="font-size:0.88rem;">${escapeHtml(t("toolAngerRemSub"))}</p>
          <ul class="calm-reminders">
            <li><strong>${escapeHtml(t("toolAngerRem1Title"))}</strong> ${escapeHtml(t("toolAngerRem1Body"))}</li>
            <li><strong>${escapeHtml(t("toolAngerRem2Title"))}</strong> ${escapeHtml(t("toolAngerRem2Body"))}</li>
            <li><strong>${escapeHtml(t("toolAngerRem3Title"))}</strong> ${escapeHtml(t("toolAngerRem3Body"))}</li>
            <li><strong>${escapeHtml(t("toolAngerRem4Title"))}</strong> ${escapeHtml(t("toolAngerRem4Body"))}</li>
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderTransformationPlanTool() {
  const plan = appState.transformationPlan;
  const days = t("weekdaysShort");

  return `
    <section class="stack-lg">
      <!-- Daily Routine & Weekly Review -->
      <div class="grid-2">
        <div class="tool-card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("planDailyTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("planDailySub"))}</p>
            </div>
          </div>

          <form id="routine-form">
            <div class="form-group">
              <label for="morning-routine">${escapeHtml(t("planMorning"))}</label>
              <textarea id="morning-routine" class="textarea" style="min-height:70px;">${escapeHtml(getLocalizedDefaultText(plan.morningRoutine))}</textarea>
            </div>
            <div class="form-group">
              <label for="afternoon-routine">${escapeHtml(t("planAfternoon"))}</label>
              <textarea id="afternoon-routine" class="textarea" style="min-height:70px;">${escapeHtml(getLocalizedDefaultText(plan.afternoonRoutine))}</textarea>
            </div>
            <div class="form-group">
              <label for="evening-routine">${escapeHtml(t("planEvening"))}</label>
              <textarea id="evening-routine" class="textarea" style="min-height:70px;">${escapeHtml(getLocalizedDefaultText(plan.eveningRoutine))}</textarea>
            </div>
            <button class="btn btn-primary" type="submit">${escapeHtml(t("planSaveDaily"))}</button>
          </form>
        </div>

        <div class="tool-card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("planWeeklyTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("planWeeklySub"))}</p>
            </div>
          </div>

          <form id="weekly-review-form">
            <div class="form-group">
              <label for="weekly-wins">${escapeHtml(t("planWeeklyWins"))}</label>
              <textarea id="weekly-wins" class="textarea" style="min-height:70px;" placeholder="${escapeHtml(t("planWeeklyWinsPh"))}">${escapeHtml(plan.weeklyReview.wins)}</textarea>
            </div>
            <div class="form-group">
              <label for="weekly-challenges">${escapeHtml(t("planWeeklyChallenges"))}</label>
              <textarea id="weekly-challenges" class="textarea" style="min-height:70px;" placeholder="${escapeHtml(t("planWeeklyChallengesPh"))}">${escapeHtml(plan.weeklyReview.challenges)}</textarea>
            </div>
            <div class="form-group">
              <label for="weekly-next">${escapeHtml(t("planWeeklyNext"))}</label>
              <input id="weekly-next" class="input" type="text" placeholder="${escapeHtml(t("planWeeklyNextPh"))}" value="${escapeHtml(plan.weeklyReview.nextFocus)}" />
            </div>
            <button class="btn btn-teal" type="submit">${escapeHtml(t("planSaveWeekly"))}</button>
          </form>
        </div>
      </div>

      <!-- Healthy Habit Tracking -->
      <div class="tool-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("planHabitTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("planHabitSub"))}</p>
          </div>
        </div>

        <form id="add-habit-form" style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem;max-width:520px;">
          <input id="new-habit-input" class="input" type="text" placeholder="${escapeHtml(t("planAddHabitPh"))}" maxlength="90" required style="flex:1;min-width:min(180px,100%);" />
          <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("planAddHabitBtn"))}</button>
        </form>

        <div class="stack-md">
          ${plan.habits.map((h) => {
            const count = h.days.filter(Boolean).length;
            const habitLabel = getLocalizedDefaultText(h.id, h.name);
            return `
              <div class="check-row" style="flex-wrap:wrap;">
                <div style="min-width:min(220px,100%);flex:1;">
                  <strong style="font-size:0.93rem;">${escapeHtml(habitLabel)}</strong>
                  <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t("planHabitDays", { count }))}</div>
                </div>
                <div style="display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;">
                  ${h.days.map((done, idx) => `
                    <button
                      type="button"
                      class="btn btn-sm ${done ? "btn-success" : "btn-outline"}"
                      data-habit-id="${h.id}"
                      data-day-index="${idx}"
                      aria-label="${escapeHtml(t("planHabitToggleAria", { name: habitLabel, day: idx + 1 }))}"
                      style="min-width:34px;padding:0.35rem 0.5rem;"
                    >
                      ${days[idx]}
                    </button>
                  `).join("")}
                  <button type="button" class="btn btn-outline btn-sm" data-delete-habit="${h.id}" aria-label="${escapeHtml(t("planDeleteHabitAria"))}">✕</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderJournalView(prefillPrompt = "") {
  const editingEntry = editingJournalId
    ? appState.journalEntries.find((e) => e.id === editingJournalId)
    : null;
  if (editingJournalId && !editingEntry) editingJournalId = "";

  const formCat = editingEntry ? editingEntry.category : "Daily Thought";
  const formTitle = editingEntry ? editingEntry.title : "";
  const formBody = editingEntry ? editingEntry.body : prefillPrompt;

  return `
    <div class="stack-lg view-animate">
      <div class="grid-2">
        <!-- Write or Edit Journal Entry -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(editingEntry ? t("jEditTitle") : t("jWriteTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("jWriteSub"))}</p>
            </div>
            <button id="prompt-inspire-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("jUsePrompt"))}</button>
          </div>

          ${editingEntry ? `
            <div class="journal-edit-banner" role="status">
              ${escapeHtml(t("jEditingBanner"))}
            </div>
          ` : ""}

          <form id="journal-form">
            <div class="form-group">
              <label for="journal-category">${escapeHtml(t("jEntryType"))}</label>
              <select id="journal-category" class="select">
                <option value="Daily Thought" ${formCat === "Daily Thought" ? "selected" : ""}>${escapeHtml(t("jTypeDailyThought"))}</option>
                <option value="Reflection" ${formCat === "Reflection" ? "selected" : ""}>${escapeHtml(t("jTypeReflection"))}</option>
                <option value="Learning Experience" ${formCat === "Learning Experience" ? "selected" : ""}>${escapeHtml(t("jTypeLearning"))}</option>
                <option value="Gratitude" ${formCat === "Gratitude" ? "selected" : ""}>${escapeHtml(t("jTypeGratitude"))}</option>
              </select>
            </div>

            <div class="form-group">
              <label for="journal-title">${escapeHtml(t("jTitleLabel"))}</label>
              <input id="journal-title" class="input" type="text" value="${escapeHtml(formTitle)}" placeholder="${escapeHtml(t("jTitlePh"))}" maxlength="120" required />
            </div>

            <div class="form-group">
              <label for="journal-body">${escapeHtml(t("jBodyLabel"))}</label>
              <textarea id="journal-body" class="textarea" placeholder="${escapeHtml(t("jBodyPh"))}" maxlength="4000" required>${escapeHtml(formBody)}</textarea>
            </div>

            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <button id="journal-submit-btn" class="btn btn-primary" type="submit">${escapeHtml(editingEntry ? t("jUpdateBtn") : t("jSaveBtn"))}</button>
              ${editingEntry ? `<button id="journal-cancel-edit-btn" class="btn btn-outline" type="button">${escapeHtml(t("jCancelEditBtn"))}</button>` : ""}
            </div>
          </form>
        </section>

        <!-- Saved Journal Entries -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("jPrevTitle", { count: appState.journalEntries.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("jPrevSub"))}</p>
            </div>
          </div>

          <div style="display:flex;gap:0.5rem;margin-bottom:1rem;flex-wrap:wrap;">
            <input id="journal-search" class="input" type="search" placeholder="${escapeHtml(t("jSearchPh"))}" style="flex:1;min-width:min(160px,100%);" />
            <select id="journal-filter" class="select" style="width:auto;" aria-label="${escapeHtml(t("jFilterAria"))}">
              <option value="all">${escapeHtml(t("jAllTypes"))}</option>
              <option value="Daily Thought">${escapeHtml(t("jTypeDailyThought"))}</option>
              <option value="Reflection">${escapeHtml(t("jTypeReflection"))}</option>
              <option value="Learning Experience">${escapeHtml(t("jTypeLearning"))}</option>
              <option value="Gratitude">${escapeHtml(t("jTypeGratitude"))}</option>
            </select>
          </div>

          <div id="journal-list" class="stack-md">
            ${renderJournalListHTML(appState.journalEntries)}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderJournalListHTML(entries) {
  if (!entries.length) {
    return `
      <div class="empty-state">
        <p style="margin-bottom:0.35rem;"><strong>${escapeHtml(t("jEmptyTitle"))}</strong></p>
        <p style="font-size:0.86rem;">${escapeHtml(t("jEmptySub"))}</p>
      </div>
    `;
  }

  return entries.map((entry) => `
    <article class="entry-card">
      <div class="entry-card-top">
        <div>
          <span class="pill pill-accent" style="margin-bottom:0.35rem;">${escapeHtml(localizeJournalCategory(entry.category))}</span>
          <h4 style="margin:0;font-size:0.98rem;">${escapeHtml(entry.title)}</h4>
          <span class="entry-meta">
            ${escapeHtml(formatDateTime(entry.createdAt))}${entry.updatedAt ? ` • ${escapeHtml(t("jEditedLabel"))} ${escapeHtml(formatDateTime(entry.updatedAt))}` : ""}
          </span>
        </div>
        <div class="entry-actions">
          <button class="btn btn-soft btn-sm" type="button" data-edit-journal="${entry.id}">
            ${escapeHtml(t("edit"))}
          </button>
          <button class="btn btn-outline btn-sm" type="button" data-delete-journal="${entry.id}" aria-label="${escapeHtml(t("jDeleteAria"))}">
            ${escapeHtml(t("delete"))}
          </button>
        </div>
      </div>
      <p style="white-space:pre-line;font-size:0.92rem;margin:0.25rem 0 0;">${escapeHtml(entry.body)}</p>
    </article>
  `).join("");
}

function renderMoodTrackerView() {
  const te = isTe();
  const counts = {};
  MOODS.forEach((m) => (counts[m.id] = 0));
  appState.moodEntries.forEach((entry) => {
    if (counts[entry.moodId] !== undefined) counts[entry.moodId] += 1;
  });
  const totalMoods = appState.moodEntries.length;

  return `
    <div class="stack-lg view-animate">
      <div class="card" style="background:var(--gradient-card);">
        <p style="margin:0;font-size:0.9rem;">
          <strong>${escapeHtml(t("mAwarenessNoteTitle"))}</strong> ${escapeHtml(t("mAwarenessNoteBody"))}
        </p>
      </div>

      <div class="grid-2">
        <!-- Record Daily Mood -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("mRightNowTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("mRightNowSub"))}</p>
            </div>
          </div>

          <form id="mood-form">
            <div class="mood-options" role="radiogroup" aria-label="${escapeHtml(t("mSelectAria"))}" style="margin-bottom:1rem;">
              ${MOODS.map((m, index) => `
                <button
                  type="button"
                  class="mood-btn ${index === 0 ? "selected" : ""}"
                  data-mood-choice="${m.id}"
                >
                  <span class="mood-emoji" aria-hidden="true">${m.emoji}</span>
                  <span style="font-size:0.84rem;">${escapeHtml(te ? m.teLabel : m.label)}</span>
                </button>
              `).join("")}
            </div>

            <div class="form-group">
              <label for="mood-note">${escapeHtml(t("mNoteLabel"))}</label>
              <input id="mood-note" class="input" type="text" placeholder="${escapeHtml(t("mNotePh"))}" maxlength="160" />
            </div>

            <button class="btn btn-primary" type="submit">${escapeHtml(t("mSaveBtn"))}</button>
          </form>
        </section>

        <!-- Visual Mood Summary -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("mOverviewTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("mOverviewSub", { count: totalMoods }))}</p>
            </div>
          </div>

          <div class="mood-chart-bars">
            ${MOODS.map((m) => {
              const count = counts[m.id];
              const pct = totalMoods ? Math.round((count / totalMoods) * 100) : 0;
              return `
                <div class="mood-bar-row">
                  <span>${m.emoji} ${escapeHtml(te ? m.teLabel : m.label)}</span>
                  <div class="mood-bar-track">
                    <div class="mood-bar-fill" style="width:${pct}%"></div>
                  </div>
                  <strong style="text-align:right;">${count}</strong>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      </div>

      <!-- Recent Mood History -->
      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("mHistoryTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("mHistorySub"))}</p>
          </div>
        </div>

        ${appState.moodEntries.length === 0 ? `
          <div class="empty-state">
            <p><strong>${escapeHtml(t("mEmptyTitle"))}</strong> ${escapeHtml(t("mEmptySub"))}</p>
          </div>
        ` : `
          <div class="grid-3">
            ${appState.moodEntries.map((entry) => {
              const m = MOODS.find((item) => item.id === entry.moodId) || MOODS[0];
              return `
                <article class="entry-card">
                  <div class="entry-card-top">
                    <div style="display:flex;align-items:center;gap:0.55rem;">
                      <span style="font-size:1.45rem;">${m.emoji}</span>
                      <div>
                        <strong>${escapeHtml(te ? m.teLabel : m.label)}</strong>
                        <div class="entry-meta">${escapeHtml(formatDateTime(entry.createdAt))}</div>
                      </div>
                    </div>
                    <button class="btn btn-outline btn-sm" type="button" data-delete-mood="${entry.id}" aria-label="${escapeHtml(t("mDeleteAria"))}">✕</button>
                  </div>
                  ${entry.note ? `<p style="font-size:0.88rem;margin:0;">${escapeHtml(entry.note)}</p>` : ""}
                </article>
              `;
            }).join("")}
          </div>
        `}
      </section>
    </div>
  `;
}

function renderSpeakingStudio() {
  const te = isTe();
  const activeSub = SPEAKING_SUB_LESSONS.find((s) => s.id === selectedSpeakingSubId) || SPEAKING_SUB_LESSONS[0];
  const subIdx = SPEAKING_SUB_LESSONS.findIndex((s) => s.id === activeSub.id);
  const doneCount = SPEAKING_SUB_LESSONS.filter((s) => appState.completedSubLessons.includes(s.id)).length;
  const subPct = Math.round((doneCount / SPEAKING_SUB_LESSONS.length) * 100);
  const isSubDone = appState.completedSubLessons.includes(activeSub.id);
  const isEnglishPracticeSub = activeSub.id === "sp-3";
  const topic = SPEAKING_TOPICS[selectedDailyTopicIndex % SPEAKING_TOPICS.length];
  const todayKey = getTodayDateKey();
  const fiveMinDoneToday = (appState.daily5MinSpeaking && appState.daily5MinSpeaking.completedDates || []).includes(todayKey);

  return `
    <div class="stack-lg">
      <!-- Interactive Sub-Lessons 1-8 -->
      <section class="studio-card reveal-on-scroll">
        <div class="card-header">
          <div>
            <span class="pill pill-accent" style="margin-bottom:0.4rem;">${escapeHtml(t("spModulePill", { done: doneCount, total: SPEAKING_SUB_LESSONS.length }))}</span>
            <h3 class="card-title">${escapeHtml(t("spModuleTitle", { total: SPEAKING_SUB_LESSONS.length }))}</h3>
            <p class="card-subtitle">${escapeHtml(t("spModuleSub"))}</p>
          </div>
          <button class="btn btn-soft btn-sm" type="button" id="speaking-open-audio-btn">${escapeHtml(t("spOpenAudioBtn"))}</button>
        </div>

        <div class="progress-track lg" style="margin-bottom:1rem;">
          <div class="progress-fill" style="width:${subPct}%"></div>
        </div>

        <div class="sublesson-tabs" role="tablist" aria-label="${escapeHtml(t("spTabsAria"))}">
          ${SPEAKING_SUB_LESSONS.map((s, i) => {
            const done = appState.completedSubLessons.includes(s.id);
            const active = s.id === activeSub.id;
            return `
              <button
                type="button"
                class="sublesson-tab ${active ? "active" : ""} ${done ? "done" : ""}"
                data-speaking-sub="${s.id}"
                role="tab"
                aria-selected="${active ? "true" : "false"}"
              >
                ${done ? "✓ " : ""}${i + 1}. ${escapeHtml(te ? s.teTitle : s.title)}
              </button>
            `;
          }).join("")}
        </div>

        <div class="card" style="background:var(--bg-surface-alt);">
          <div class="sublesson-visual-card">
            <img
              class="sublesson-visual-img"
              src="${escapeHtml(typeof window !== "undefined" && window.MIND_MASTERY_VISUALS ? window.MIND_MASTERY_VISUALS.createSubLessonVisual(activeSub.id, te ? activeSub.teTitle : activeSub.title) : createIllustrationFallback(te ? activeSub.teTitle : activeSub.title, "#4338ca", "#0d9488"))}"
              alt="${escapeHtml(te ? activeSub.teTitle : activeSub.title)}"
              loading="lazy"
            />
          </div>
          <div class="card-header">
            <div>
              <span class="pill pill-teal" style="margin-bottom:0.35rem;">${escapeHtml(t("spSubOfTotal", { num: subIdx + 1, total: SPEAKING_SUB_LESSONS.length }))}</span>
              <h4 style="font-size:1.15rem;margin-bottom:0.2rem;">${escapeHtml(te ? activeSub.teTitle : activeSub.title)}</h4>
            </div>
            <button
              id="toggle-speaking-sub-done-btn"
              class="btn btn-sm ${isSubDone ? "btn-success" : "btn-primary"}"
              type="button"
              data-sub-id="${activeSub.id}"
            >
              ${escapeHtml(isSubDone ? t("spSubDoneBtn") : t("spSubMarkBtn"))}
            </button>
          </div>

          <div class="grid-2">
            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("spExplanation"))}</strong>
              ${renderBilingualText(activeSub.enExplanation, activeSub.teExplanation)}
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("spStepsTitle"))}</strong>
              ${renderBilingualList(activeSub.steps.en, activeSub.steps.te)}
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(isEnglishPracticeSub && te ? t("spExamplesEnLearnTitle") : t("spExamplesTitle"))}</strong>
              <ul class="lesson-list">
                ${activeSub.examples.map((ex) => {
                  if (isEnglishPracticeSub && te) {
                    return `
                      <li>
                        <div>${escapeHtml(ex.en)}</div>
                        <div style="color:var(--teal);font-size:0.9rem;">${escapeHtml(ex.te)}</div>
                      </li>
                    `;
                  }
                  return `<li>${escapeHtml(te ? ex.te : ex.en)}</li>`;
                }).join("")}
              </ul>
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("spExerciseTitle"))}</strong>
              <p style="margin:0;">${escapeHtml(te ? activeSub.exercise.te : activeSub.exercise.en)}</p>
            </div>
          </div>

          <div class="entry-card" style="background:var(--bg-surface);margin-top:1rem;">
            <strong>${escapeHtml(isEnglishPracticeSub && te ? t("spSentencesEnLearnTitle") : t("spSentencesTitle"))}</strong>
            <div class="stack-md" style="margin-top:0.55rem;">
              ${activeSub.practiceSentences.map((sent) => {
                const speakText = isEnglishPracticeSub ? sent.en : (te ? sent.te : sent.en);
                const speakLang = isEnglishPracticeSub ? "en" : (te ? "te" : "en");
                return `
                  <div class="sentence-chip">
                    <div>
                      <div style="font-weight:600;">${escapeHtml(isEnglishPracticeSub && te ? sent.en : (te ? sent.te : sent.en))}</div>
                      ${isEnglishPracticeSub && te ? `<div style="color:var(--teal);font-size:0.88rem;margin-top:0.2rem;">${escapeHtml(sent.te)}</div>` : ""}
                    </div>
                    <button
                      type="button"
                      class="btn btn-soft btn-sm"
                      data-speak-text="${escapeHtml(speakText)}"
                      data-speak-lang="${speakLang}"
                    >
                      ${escapeHtml(isEnglishPracticeSub && te ? t("spListenEnBtn") : t("spListenBtn"))}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div class="entry-card" style="background:var(--bg-surface);margin-top:1rem;">
            <strong>${escapeHtml(t("spReflectionsTitle"))}</strong>
            ${renderBilingualList(activeSub.reflections.en, activeSub.reflections.te)}
            <div style="margin-top:0.65rem;">
              <button id="speaking-sub-journal-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("spReflectBtn"))}</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Self-Introduction Practice + Topic Generator + 5-Min Speaking Challenge -->
      <section class="grid-2 reveal-on-scroll">
        <div class="practice-card">
          <h3 style="margin-bottom:0.25rem;">${escapeHtml(t("spIntroTitle"))}</h3>
          <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("spIntroSub"))}</p>

          <form id="intro-builder-form" class="stack-md">
            <div class="form-group">
              <label class="form-label" for="intro-name-input">${escapeHtml(t("spIntroName"))}</label>
              <input id="intro-name-input" class="input" type="text" placeholder="${escapeHtml(t("spIntroNamePh"))}" maxlength="60" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="intro-role-input">${escapeHtml(t("spIntroRole"))}</label>
              <input id="intro-role-input" class="input" type="text" placeholder="${escapeHtml(t("spIntroRolePh"))}" maxlength="100" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="intro-interest-input">${escapeHtml(t("spIntroGoal"))}</label>
              <input id="intro-interest-input" class="input" type="text" placeholder="${escapeHtml(t("spIntroGoalPh"))}" maxlength="100" required />
            </div>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("spGenerateScript"))}</button>
              <button id="intro-save-journal-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("spSaveJournal"))}</button>
            </div>
          </form>

          <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
        </div>

        <div class="stack-md">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${escapeHtml(t("spTopicTitle"))}</h3>
                <p class="card-subtitle">${escapeHtml(t("spTopicSub"))}</p>
              </div>
              <button id="new-speaking-topic-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("spNewTopic"))}</button>
            </div>
            <div class="topic-spotlight">
              <strong style="font-size:1rem;">${escapeHtml(te ? topic.te : topic.en)}</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${escapeHtml(t("sp5MinTitle"))}</h3>
                <p class="card-subtitle">${escapeHtml(t("sp5MinTotalDays", { count: (appState.daily5MinSpeaking && appState.daily5MinSpeaking.completedDates ? appState.daily5MinSpeaking.completedDates.length : 0) }))}</p>
              </div>
              <span class="pill pill-accent">${escapeHtml(t("sp5MinTimerPill"))}</span>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.85rem;">
              <span id="speaking-5min-display" class="focus-timer-pill">05:00</span>
              <span id="speaking-5min-status" style="font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(t("sp5MinStatusReady"))}</span>
            </div>

            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <button id="speaking-5min-start-btn" class="btn btn-primary btn-sm" type="button">${escapeHtml(t("sp5MinStart"))}</button>
              <button id="speaking-5min-stop-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("stop"))}</button>
              <button
                id="speaking-5min-complete-btn"
                class="btn btn-sm ${fiveMinDoneToday ? "btn-success" : "btn-teal"}"
                type="button"
                ${fiveMinDoneToday ? "disabled" : ""}
              >
                ${escapeHtml(fiveMinDoneToday ? t("sp5MinDoneToday") : t("sp5MinMarkDone"))}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderCommunicationStudio() {
  const te = isTe();
  const activeSub = COMM_SUB_LESSONS.find((s) => s.id === selectedCommSubId) || COMM_SUB_LESSONS[0];
  const subIdx = COMM_SUB_LESSONS.findIndex((s) => s.id === activeSub.id);
  const doneCount = COMM_SUB_LESSONS.filter((s) => appState.completedSubLessons.includes(s.id)).length;
  const subPct = Math.round((doneCount / COMM_SUB_LESSONS.length) * 100);
  const isSubDone = appState.completedSubLessons.includes(activeSub.id);

  const scenario = DAILY_SCENARIOS.find((s) => s.id === selectedScenarioId) || DAILY_SCENARIOS[0];
  const iq = INTERVIEW_QUESTIONS.find((q) => q.id === selectedInterviewQId) || INTERVIEW_QUESTIONS[0];

  return `
    <div class="stack-lg">
      <!-- Interactive Sub-Lessons 1-10 -->
      <section class="studio-card reveal-on-scroll">
        <div class="card-header">
          <div>
            <span class="pill pill-accent" style="margin-bottom:0.4rem;">${escapeHtml(t("spModulePill", { done: doneCount, total: COMM_SUB_LESSONS.length }))}</span>
            <h3 class="card-title">${escapeHtml(t("cmModuleTitle", { total: COMM_SUB_LESSONS.length }))}</h3>
            <p class="card-subtitle">${escapeHtml(t("cmModuleSub"))}</p>
          </div>
          <button class="btn btn-soft btn-sm" type="button" id="comm-open-audio-btn">${escapeHtml(t("spOpenAudioBtn"))}</button>
        </div>

        <div class="progress-track lg" style="margin-bottom:1rem;">
          <div class="progress-fill" style="width:${subPct}%"></div>
        </div>

        <div class="sublesson-tabs" role="tablist" aria-label="${escapeHtml(t("cmTabsAria"))}">
          ${COMM_SUB_LESSONS.map((s, i) => {
            const done = appState.completedSubLessons.includes(s.id);
            const active = s.id === activeSub.id;
            return `
              <button
                type="button"
                class="sublesson-tab ${active ? "active" : ""} ${done ? "done" : ""}"
                data-comm-sub="${s.id}"
                role="tab"
                aria-selected="${active ? "true" : "false"}"
              >
                ${done ? "✓ " : ""}${i + 1}. ${escapeHtml(te ? s.teTitle : s.title)}
              </button>
            `;
          }).join("")}
        </div>

        <div class="card" style="background:var(--bg-surface-alt);">
          <div class="sublesson-visual-card">
            <img
              class="sublesson-visual-img"
              src="${escapeHtml(typeof window !== "undefined" && window.MIND_MASTERY_VISUALS ? window.MIND_MASTERY_VISUALS.createSubLessonVisual(activeSub.id, te ? activeSub.teTitle : activeSub.title) : createIllustrationFallback(te ? activeSub.teTitle : activeSub.title, "#0f766e", "#2563eb"))}"
              alt="${escapeHtml(te ? activeSub.teTitle : activeSub.title)}"
              loading="lazy"
            />
          </div>
          <div class="card-header">
            <div>
              <span class="pill pill-teal" style="margin-bottom:0.35rem;">${escapeHtml(t("spSubOfTotal", { num: subIdx + 1, total: COMM_SUB_LESSONS.length }))}</span>
              <h4 style="font-size:1.15rem;margin-bottom:0.2rem;">${escapeHtml(te ? activeSub.teTitle : activeSub.title)}</h4>
            </div>
            <button
              id="toggle-comm-sub-done-btn"
              class="btn btn-sm ${isSubDone ? "btn-success" : "btn-primary"}"
              type="button"
              data-sub-id="${activeSub.id}"
            >
              ${escapeHtml(isSubDone ? t("spSubDoneBtn") : t("spSubMarkBtn"))}
            </button>
          </div>

          <div class="grid-2">
            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("spExplanation"))}</strong>
              ${renderBilingualText(activeSub.enExplanation, activeSub.teExplanation)}
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("cmWhatToSay"))}</strong>
              ${renderBilingualText(activeSub.whatToSay.en, activeSub.whatToSay.te)}
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("cmExamplesTitle"))}</strong>
              <ul class="lesson-list">
                ${activeSub.examples.map((ex) => `<li>${escapeHtml(te ? ex.te : ex.en)}</li>`).join("")}
              </ul>
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("cmMistakesTitle"))}</strong>
              ${renderBilingualList(activeSub.mistakes.en, activeSub.mistakes.te)}
            </div>
          </div>

          <div class="entry-card" style="background:var(--bg-surface);margin-top:1rem;">
            <strong>${escapeHtml(t("cmDialogueTitle"))}</strong>
            <div class="dialogue-box">
              ${activeSub.dialogue.map((turn, idx) => {
                const lineText = te ? turn.te : turn.en;
                return `
                  <div class="dialogue-line ${idx % 2 === 1 ? "alt" : ""}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                      <span class="dialogue-speaker">${escapeHtml(localizeSpeaker(turn.speaker))}</span>
                      <button
                        type="button"
                        class="btn btn-soft btn-sm"
                        data-speak-text="${escapeHtml(lineText)}"
                        data-speak-lang="${te ? "te" : "en"}"
                      >
                        ${escapeHtml(t("spListenBtn"))}
                      </button>
                    </div>
                    <p style="margin:0;">${escapeHtml(lineText)}</p>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <div class="grid-2" style="margin-top:1rem;">
            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("cmExerciseTitle"))}</strong>
              <p style="margin:0;">${escapeHtml(te ? activeSub.exercise.te : activeSub.exercise.en)}</p>
            </div>

            <div class="entry-card" style="background:var(--bg-surface);">
              <strong>${escapeHtml(t("spReflectionsTitle"))}</strong>
              ${renderBilingualList(activeSub.reflections.en, activeSub.reflections.te)}
              <div style="margin-top:0.65rem;">
                <button id="comm-sub-journal-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("spReflectBtn"))}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Daily Conversation Scenarios + Interview Practice -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("cmDailyPracticeTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("cmDailyPracticeSub"))}</p>
            </div>
          </div>

          <div class="sublesson-tabs">
            ${DAILY_SCENARIOS.map((sc) => `
              <button
                type="button"
                class="sublesson-tab ${sc.id === scenario.id ? "active" : ""}"
                data-daily-scenario="${sc.id}"
              >
                ${escapeHtml(te ? sc.teTitle : sc.title)}
              </button>
            `).join("")}
          </div>

          <div class="dialogue-box">
            ${scenario.turns.map((turn, idx) => {
              const lineText = te ? turn.te : turn.en;
              return `
                <div class="dialogue-line ${idx % 2 === 1 ? "alt" : ""}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                    <span class="dialogue-speaker">${escapeHtml(localizeSpeaker(turn.speaker))}</span>
                    <button
                      type="button"
                      class="btn btn-soft btn-sm"
                      data-speak-text="${escapeHtml(lineText)}"
                      data-speak-lang="${te ? "te" : "en"}"
                    >
                      ${escapeHtml(t("spListenBtn"))}
                    </button>
                  </div>
                  <p style="margin:0;">${escapeHtml(lineText)}</p>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="practice-card">
          <h3 style="margin-bottom:0.25rem;">${escapeHtml(t("cmInterviewTitle"))}</h3>
          <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("cmInterviewSub"))}</p>

          <div class="form-group" style="margin-bottom:0.85rem;">
            <label class="form-label" for="interview-q-select">${escapeHtml(t("cmInterviewSelect"))}</label>
            <select id="interview-q-select" class="select">
              ${INTERVIEW_QUESTIONS.map((q) => `
                <option value="${q.id}" ${q.id === iq.id ? "selected" : ""}>${escapeHtml(te ? q.teQuestion : q.question)}</option>
              `).join("")}
            </select>
          </div>

          <div class="entry-card" style="background:var(--bg-surface);margin-bottom:0.85rem;">
            <p style="margin:0 0 0.45rem;font-size:0.88rem;">
              <strong>${escapeHtml(t("cmTipPrefix"))}</strong> ${escapeHtml(te ? iq.teTip : iq.tip)}
            </p>
            <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">
              <strong>${escapeHtml(t("cmSampleLabel"))}</strong> ${escapeHtml(te ? iq.modelTe : iq.modelEn)}
            </p>
          </div>

          <form id="interview-answer-form" class="stack-md">
            <div class="form-group">
              <label class="form-label" for="interview-user-answer">${escapeHtml(t("cmDraftLabel"))}</label>
              <textarea id="interview-user-answer" class="textarea" rows="3" placeholder="${escapeHtml(t("cmDraftPh"))}" maxlength="600" required></textarea>
            </div>
            <button class="btn btn-primary btn-sm" type="submit" style="align-self:flex-start;">${escapeHtml(t("cmSaveAnswerBtn"))}</button>
          </form>
        </div>
      </section>
    </div>
  `;
}

function renderChapterExercise(chapterId) {
  if (chapterId === "overthinking") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exOverTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exOverSub"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button class="btn btn-outline btn-sm" type="button" data-exercise-choice="over-1">${escapeHtml(t("exOverC1Label"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-exercise-choice="over-2">${escapeHtml(t("exOverC2Label"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-exercise-choice="over-3">${escapeHtml(t("exOverC3Label"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-exercise-choice="over-4">${escapeHtml(t("exOverC4Label"))}</button>
        </div>
        <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
      </section>
    `;
  }

  if (chapterId === "fear") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exFearTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exFearSub"))}</p>
        <form id="fear-step-form" class="stack-md">
          <div class="form-group">
            <label class="form-label" for="fear-challenge-input">${escapeHtml(t("exFearChallenge"))}</label>
            <input id="fear-challenge-input" class="input" type="text" placeholder="${escapeHtml(t("exFearChallengePh"))}" maxlength="120" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="fear-tiny-input">${escapeHtml(t("exFearTiny"))}</label>
            <input id="fear-tiny-input" class="input" type="text" placeholder="${escapeHtml(t("exFearTinyPh"))}" maxlength="140" required />
          </div>
          <button class="btn btn-primary btn-sm" type="submit" style="align-self:flex-start;">${escapeHtml(t("exFearSaveBtn"))}</button>
        </form>
      </section>
    `;
  }

  if (chapterId === "negative-thinking") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exNegTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exNegSub"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button class="btn btn-outline btn-sm" type="button" data-reframe-key="mistake">${escapeHtml(t("exNegBtn1"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-reframe-key="behind">${escapeHtml(t("exNegBtn2"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-reframe-key="fail">${escapeHtml(t("exNegBtn3"))}</button>
        </div>
        <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
      </section>
    `;
  }

  if (chapterId === "stress") {
    const items = [t("exStressItem1"), t("exStressItem2"), t("exStressItem3"), t("exStressItem4")];
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exStressTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exStressSub"))}</p>
        <ul class="checklist" style="margin-bottom:0.75rem;">
          ${items.map((label) => `
            <li class="check-row">
              <label class="check-label">
                <input type="checkbox" class="stress-reset-check" />
                <span class="check-text">${escapeHtml(label)}</span>
              </label>
            </li>
          `).join("")}
        </ul>
        <p id="stress-reset-msg" style="margin:0;font-weight:600;color:var(--teal);">${escapeHtml(t("exStressProgress", { done: 0, total: items.length }))}</p>
      </section>
    `;
  }

  if (chapterId === "confidence") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exConfTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exConfSub"))}</p>
        <form id="confidence-win-form" style="display:flex;gap:0.55rem;flex-wrap:wrap;">
          <input id="confidence-win-input" class="input" type="text" placeholder="${escapeHtml(t("exConfPh"))}" maxlength="160" required style="flex:1;min-width:min(220px,100%);" />
          <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("exConfSaveBtn"))}</button>
        </form>
      </section>
    `;
  }

  if (chapterId === "emotional-intelligence") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exEqTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exEqSub"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button class="btn btn-outline btn-sm" type="button" data-eq-choice="fix">${escapeHtml(t("exEqBtn1"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-eq-choice="empathy">${escapeHtml(t("exEqBtn2"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-eq-choice="compare">${escapeHtml(t("exEqBtn3"))}</button>
        </div>
        <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
      </section>
    `;
  }

  if (chapterId === "discipline") {
    return `
      <section class="practice-card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("exDiscTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("exDiscSub"))}</p>
          </div>
          <select id="focus-duration-select" class="select" style="width:auto;" aria-label="${escapeHtml(t("exDiscDurAria"))}">
            <option value="600">${escapeHtml(t("exDiscOpt10"))}</option>
            <option value="900">${escapeHtml(t("exDiscOpt15"))}</option>
            <option value="1500">${escapeHtml(t("exDiscOpt25"))}</option>
          </select>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.85rem;flex-wrap:wrap;margin-bottom:0.85rem;">
          <span id="focus-timer-display" class="focus-timer-pill">10:00</span>
          <span id="focus-timer-status" style="font-size:0.9rem;color:var(--text-secondary);">${escapeHtml(t("exDiscReadyStatus"))}</span>
        </div>
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
          <button id="focus-start-btn" class="btn btn-primary btn-sm" type="button">${escapeHtml(t("exDiscStartBtn"))}</button>
          <button id="focus-stop-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("exDiscStopBtn"))}</button>
        </div>
      </section>
    `;
  }

  if (chapterId === "social-skills") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exSocialTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exSocialSub"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button class="btn btn-outline btn-sm" type="button" data-social-choice="share">${escapeHtml(t("exSocialBtn1"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-social-choice="boundary">${escapeHtml(t("exSocialBtn2"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-social-choice="rude">${escapeHtml(t("exSocialBtn3"))}</button>
        </div>
        <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
      </section>
    `;
  }

  if (chapterId === "listening-skills") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exListenTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exListenSub"))}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          <button class="btn btn-outline btn-sm" type="button" data-listen-key="interrupt">${escapeHtml(t("exListenBtn1"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-listen-key="disagree">${escapeHtml(t("exListenBtn2"))}</button>
          <button class="btn btn-outline btn-sm" type="button" data-listen-key="unclear">${escapeHtml(t("exListenBtn3"))}</button>
        </div>
        <div id="chapter-exercise-result" class="telugu-box" style="display:none;margin-top:0.9rem;"></div>
      </section>
    `;
  }

  if (chapterId === "body-language") {
    const items = [t("exBodyItem1"), t("exBodyItem2"), t("exBodyItem3"), t("exBodyItem4"), t("exBodyItem5")];
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exBodyTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exBodySub"))}</p>
        <ul class="checklist" style="margin-bottom:0.75rem;">
          ${items.map((label) => `
            <li class="check-row">
              <label class="check-label">
                <input type="checkbox" class="body-lang-check" />
                <span class="check-text">${escapeHtml(label)}</span>
              </label>
            </li>
          `).join("")}
        </ul>
        <p id="body-lang-msg" style="margin:0;font-weight:600;color:var(--teal);">${escapeHtml(t("exBodyProgress", { done: 0, total: items.length }))}</p>
      </section>
    `;
  }

  if (chapterId === "leadership-decision-making") {
    return `
      <section class="practice-card reveal-on-scroll">
        <h3>${escapeHtml(t("exLeadTitle"))}</h3>
        <p class="card-subtitle" style="margin-bottom:0.9rem;">${escapeHtml(t("exLeadSub"))}</p>
        <form id="leadership-decision-form" class="stack-md">
          <div class="form-group">
            <label class="form-label" for="lead-decision-input">${escapeHtml(t("exLeadDecision"))}</label>
            <input id="lead-decision-input" class="input" type="text" placeholder="${escapeHtml(t("exLeadDecisionPh"))}" maxlength="140" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="lead-step-input">${escapeHtml(t("exLeadStep"))}</label>
            <input id="lead-step-input" class="input" type="text" placeholder="${escapeHtml(t("exLeadStepPh"))}" maxlength="140" required />
          </div>
          <button class="btn btn-primary btn-sm" type="submit" style="align-self:flex-start;">${escapeHtml(t("exLeadSaveBtn"))}</button>
        </form>
      </section>
    `;
  }

  return "";
}

function renderQuoteGalleryView(selectedCategory = "All", onlyFavs = false) {
  const te = isTe();
  const filtered = QUOTE_GALLERY.filter((q) => {
    const matchesCat = selectedCategory === "All" || q.category === selectedCategory;
    const matchesFav = !onlyFavs || appState.favoriteQuotes.includes(q.id);
    return matchesCat && matchesFav;
  });

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("qgTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("qgSub", { count: appState.favoriteQuotes.length }))}</p>
          </div>
          <button
            id="quote-only-favs-btn"
            class="btn btn-sm ${onlyFavs ? "btn-primary" : "btn-outline"}"
            type="button"
            data-only-favs="${onlyFavs ? "1" : "0"}"
          >
            ${escapeHtml(onlyFavs ? t("qgShowingFavs") : t("qgFavsOnly"))}
          </button>
        </div>

        <div class="quote-filter-bar" role="group" aria-label="${escapeHtml(t("qgFilterAria"))}">
          ${QUOTE_CATEGORIES.map((cat) => `
            <button
              type="button"
              class="btn btn-sm ${cat === selectedCategory ? "btn-primary" : "btn-outline"}"
              data-quote-cat="${escapeHtml(cat)}"
            >
              ${escapeHtml(localizeCategory(cat))}
            </button>
          `).join("")}
        </div>
      </section>

      ${filtered.length === 0 ? `
        <section class="card">
          <div class="empty-state">
            <p><strong>${escapeHtml(t("qgEmptyTitle"))}</strong></p>
            <p style="margin:0;">${escapeHtml(t("qgEmptySub"))}</p>
          </div>
        </section>
      ` : `
        <section class="grid-3 reveal-on-scroll">
          ${filtered.map((q) => {
            const isFav = appState.favoriteQuotes.includes(q.id);
            return `
              <article class="quote-card">
                <div>
                  <span class="pill pill-accent" style="margin-bottom:0.65rem;">${escapeHtml(localizeCategory(q.category))}</span>
                  <p class="${te ? "quote-card-te" : "quote-card-en"}" style="font-size:1rem;font-weight:600;color:var(--text-primary);margin:0;">
                    "${escapeHtml(te ? q.te : q.en)}"
                  </p>
                </div>
                <div class="quote-card-footer">
                  <span class="entry-meta">${escapeHtml(t("qgSource"))}</span>
                  <button
                    type="button"
                    class="btn btn-sm ${isFav ? "btn-primary" : "btn-outline"}"
                    data-toggle-quote="${q.id}"
                  >
                    ${escapeHtml(isFav ? t("qgSavedBtn") : t("qgSaveBtn"))}
                  </button>
                </div>
              </article>
            `;
          }).join("")}
        </section>
      `}
    </div>
  `;
}

function renderDailyChallengeView() {
  const te = isTe();
  const todayKey = getTodayDateKey();
  const challenge = getDailyChallengeForDate(todayKey);
  const doneToday = isChallengeCompletedOnDate(todayKey);
  const history = (appState.dailyChallenges && appState.dailyChallenges.history) || [];
  const steps = te ? challenge.steps.te : challenge.steps.en;
  const fallbackImg = createIllustrationFallback(te ? challenge.teTitle : challenge.title, "#4338ca", "#0d9488");

  // Progress counts by skill category
  const catCounts = {};
  DAILY_CHALLENGES.forEach((c) => {
    if (!catCounts[c.category]) catCounts[c.category] = 0;
  });
  history.forEach((h) => {
    catCounts[h.category] = (catCounts[h.category] || 0) + 1;
  });

  return `
    <div class="stack-lg view-animate">
      <section class="chapter-visual-banner">
        <img
          class="chapter-visual-img"
          src="${DASHBOARD_HERO_IMAGE}"
          alt="${escapeHtml(t("dcBannerAlt"))}"
          onerror="this.onerror=null;this.src='${fallbackImg}';"
        />
        <div class="chapter-visual-overlay">
          <div class="chapter-visual-caption">
            <span>${escapeHtml(t("dcBannerLabel", { date: todayKey }))}</span>
            <strong>${escapeHtml(te ? challenge.teTitle : challenge.title)}</strong>
          </div>
          <span class="pill ${doneToday ? "pill-done" : "pill-amber"}">
            ${escapeHtml(doneToday ? t("dashDoneToday") : localizeCategory(challenge.category))}
          </span>
        </div>
      </section>

      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <span class="pill pill-accent" style="margin-bottom:0.5rem;">${escapeHtml(localizeCategory(challenge.category))}</span>
          <h3 class="card-title" style="margin-bottom:0.45rem;">${escapeHtml(t("dcSituationTitle"))}</h3>
          <p style="margin-bottom:1rem;">${escapeHtml(pick(challenge.situation))}</p>
          <h3 class="card-title" style="margin-bottom:0.45rem;">${escapeHtml(t("dcExerciseTitle"))}</h3>
          <p style="margin:0;">${escapeHtml(pick(challenge.explanation))}</p>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("dcStepsTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dcStepsSub"))}</p>
            </div>
          </div>

          <ol class="challenge-steps">
            ${steps.map((step, i) => `
              <li class="challenge-step-item">
                <span class="challenge-step-num">${i + 1}</span>
                <span>${escapeHtml(step)}</span>
              </li>
            `).join("")}
          </ol>
        </div>
      </section>

      <section class="practice-card reveal-on-scroll">
        ${doneToday ? `
          <div class="completion-celebration" role="status">
            <div>
              <strong style="color:var(--emerald);">${escapeHtml(t("dcDoneNotice"))}</strong>
              <p style="margin:0.35rem 0 0;font-size:0.9rem;">${escapeHtml(pick(challenge.motivation))}</p>
            </div>
          </div>
        ` : `
          <form id="complete-challenge-form" class="stack-md">
            <div class="form-group">
              <label class="form-label" for="challenge-note-input">${escapeHtml(t("dcNoteLabel"))}</label>
              <input id="challenge-note-input" class="input" type="text" placeholder="${escapeHtml(t("dcNotePh"))}" maxlength="200" />
            </div>
            <button class="btn btn-primary" type="submit" style="align-self:flex-start;">${escapeHtml(t("dcCompleteBtn"))}</button>
          </form>
        `}
      </section>

      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("dcProgressTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dcProgressSub", { count: history.length }))}</p>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
            ${Object.entries(catCounts).map(([cat, count]) => `
              <span class="pill ${count > 0 ? "pill-teal" : "pill-accent"}">${escapeHtml(localizeCategory(cat))}: ${count}</span>
            `).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("dcHistoryTitle", { count: history.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("dcHistorySub"))}</p>
            </div>
          </div>
          ${history.length === 0 ? `
            <div class="empty-state">
              <p><strong>${escapeHtml(t("dcHistoryEmptyTitle"))}</strong></p>
              <p style="margin:0;">${escapeHtml(t("dcHistoryEmptySub"))}</p>
            </div>
          ` : `
            <div class="stack-md">
              ${history.slice(0, 8).map((item) => {
                const matched = DAILY_CHALLENGES.find((c) => c.id === item.challengeId);
                const itemTitle = matched ? (te ? matched.teTitle : matched.title) : item.title;
                return `
                  <div class="entry-card">
                    <div class="entry-card-top">
                      <strong>${escapeHtml(itemTitle)}</strong>
                      <span class="pill pill-done">${escapeHtml(localizeCategory(item.category))}</span>
                    </div>
                    <span class="entry-meta">${escapeHtml(item.dateKey || formatDateTime(item.completedAt))}</span>
                    ${item.note ? `<p style="margin:0;font-size:0.86rem;">${escapeHtml(t("dcYourNote", { note: item.note }))}</p>` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </section>
    </div>
  `;
}

function buildAudioLessonSegments(chapter, lang, subId = "full") {
  const te = normalizeLang(lang) === "te";
  const segments = [];

  if (chapter.id === "speaking-skills" && subId !== "full") {
    const sub = SPEAKING_SUB_LESSONS.find((s) => s.id === subId);
    if (sub) {
      segments.push({
        label: te ? "ఉప-పాఠం వివరణ" : "Sub-Lesson Explanation",
        text: `${te ? sub.teTitle : sub.title}. ${te ? sub.teExplanation : sub.enExplanation}`
      });
      segments.push({
        label: te ? "సులభ దశలు" : "Step-by-Step Guide",
        text: (te ? sub.steps.te : sub.steps.en).join(" ")
      });
      segments.push({
        label: te ? "అభ్యాస వాక్యాలు" : "Practice Sentences",
        text: sub.practiceSentences.map((s) => (te ? s.te : s.en)).join(" ")
      });
      segments.push({
        label: te ? "రోజువారీ అభ్యాసం" : "Daily Exercise",
        text: te ? sub.exercise.te : sub.exercise.en
      });
      return segments;
    }
  }

  if (chapter.id === "communication-skills" && subId !== "full") {
    const sub = COMM_SUB_LESSONS.find((s) => s.id === subId);
    if (sub) {
      segments.push({
        label: te ? "ఉప-పాఠం వివరణ" : "Sub-Lesson Explanation",
        text: `${te ? sub.teTitle : sub.title}. ${te ? sub.teExplanation : sub.enExplanation}`
      });
      segments.push({
        label: te ? "ఏం చెప్పాలి & ఎలా స్పందించాలి" : "What to Say & Respond",
        text: te ? sub.whatToSay.te : sub.whatToSay.en
      });
      segments.push({
        label: te ? "నిజజీవిత సంభాషణ" : "Real-Life Dialogue",
        text: sub.dialogue.map((d) => (te ? d.te : d.en)).join(" ")
      });
      segments.push({
        label: te ? "ఆచరణాత్మక అభ్యాసం" : "Practical Exercise",
        text: te ? sub.exercise.te : sub.exercise.en
      });
      return segments;
    }
  }

  segments.push({
    label: te ? "పరిచయం" : "Introduction",
    text: `${te ? chapter.teTitle : chapter.title}. ${te ? chapter.intro.te : chapter.intro.en}`
  });
  segments.push({
    label: te ? "వివరణ & అర్థం" : "Meaning",
    text: te ? chapter.meaning.te : chapter.meaning.en
  });
  segments.push({
    label: te ? "ఉదాహరణలు" : "Examples",
    text: (te ? chapter.examples.te : chapter.examples.en).join(" ")
  });
  const guides = getChapterTechniqueGuides(chapter.id);
  const techSpeechText = Array.isArray(guides) && guides.length
    ? guides.map((g, i) => `${i + 1}. ${te ? g.titleTe : g.titleEn}. ${te ? g.meaningTe : g.meaningEn} ${te ? g.takeawayTe : g.takeawayEn}`).join(" ")
    : (te ? chapter.techniques.te : chapter.techniques.en).join(" ");
  segments.push({
    label: te ? "ఆచరణాత్మక పద్ధతులు" : "Practical Techniques",
    text: techSpeechText
  });
  segments.push({
    label: te ? "రోజువారీ అభ్యాసం & సారాంశం" : "Daily Activity & Takeaway",
    text: `${te ? chapter.dailyActivity.te : chapter.dailyActivity.en} ${te ? chapter.takeaway.te : chapter.takeaway.en}`
  });
  return segments;
}

function renderAudioLessonsView() {
  const te = isTe();
  const chapterIndex = Math.max(0, CHAPTERS.findIndex((c) => c.id === selectedAudioChapterId));
  const chapter = CHAPTERS[chapterIndex] || CHAPTERS[0];
  const media = getChapterMedia(chapter);
  const segments = buildAudioLessonSegments(chapter, selectedAudioLang, selectedAudioSubLessonId);
  const subList =
    chapter.id === "speaking-skills"
      ? SPEAKING_SUB_LESSONS
      : chapter.id === "communication-skills"
        ? COMM_SUB_LESSONS
        : null;

  return `
    <div class="stack-lg view-animate">
      <section class="chapter-visual-banner">
        <img
          class="chapter-visual-img"
          src="${media.url}"
          alt="${escapeHtml(media.displayAlt)}"
          onerror="this.onerror=null;this.src='${media.fallback}';"
        />
        <div class="chapter-visual-overlay">
          <div class="chapter-visual-caption">
            <span>${escapeHtml(t("auBannerSub"))} • ${escapeHtml(t("auChapterOf", { num: chapterIndex + 1, total: CHAPTERS.length }))}</span>
            <strong>${escapeHtml(te ? chapter.teTitle : chapter.title)}</strong>
          </div>
          <span class="pill pill-teal">${escapeHtml(t("auNarrationPill"))}</span>
        </div>
      </section>

      <section class="audio-layout">
        <aside class="card">
          <h3 class="card-title" style="margin-bottom:0.25rem;">${escapeHtml(t("auSelectChapter"))}</h3>
          <p class="card-subtitle" style="margin-bottom:0.85rem;">${escapeHtml(t("auAllReady", { total: CHAPTERS.length }))}</p>
          <div class="audio-chapter-list">
            ${CHAPTERS.map((c, idx) => `
              <button
                type="button"
                class="audio-chapter-btn ${c.id === chapter.id ? "active" : ""}"
                data-audio-chapter="${c.id}"
              >
                <span>${idx + 1}. ${escapeHtml(te ? c.teTitle : c.title)}</span>
              </button>
            `).join("")}
          </div>
        </aside>

        <div class="audio-player-panel">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(175px,100%),1fr));gap:0.7rem;margin-bottom:1rem;">
            <select id="audio-chapter-select" class="select" aria-label="${escapeHtml(t("auChapterAria"))}">
              ${CHAPTERS.map((c, idx) => `
                <option value="${c.id}" ${c.id === chapter.id ? "selected" : ""}>${idx + 1}. ${escapeHtml(te ? c.teTitle : c.title)}</option>
              `).join("")}
            </select>

            ${subList ? `
              <select id="audio-sublesson-select" class="select" aria-label="${escapeHtml(t("auSubAria"))}">
                <option value="full" ${selectedAudioSubLessonId === "full" ? "selected" : ""}>${escapeHtml(t("auFullOverview"))}</option>
                ${subList.map((s, i) => `
                  <option value="${s.id}" ${selectedAudioSubLessonId === s.id ? "selected" : ""}>${i + 1}. ${escapeHtml(te ? s.teTitle : s.title)}</option>
                `).join("")}
              </select>
            ` : ""}

            <select id="audio-lang-select" class="select" aria-label="${escapeHtml(t("auLangAria"))}">
              <option value="te" ${selectedAudioLang === "te" ? "selected" : ""}>${escapeHtml(t("auOptTe"))}</option>
              <option value="en" ${selectedAudioLang === "en" ? "selected" : ""}>${escapeHtml(t("auOptEn"))}</option>
            </select>

            <select id="audio-speed-select" class="select" aria-label="${escapeHtml(t("auSpeedAria"))}">
              <option value="0.75" ${selectedAudioRate === 0.75 ? "selected" : ""}>${escapeHtml(t("auRate075"))}</option>
              <option value="0.95" ${selectedAudioRate === 0.95 ? "selected" : ""}>${escapeHtml(t("auRate095"))}</option>
              <option value="1" ${selectedAudioRate === 1 ? "selected" : ""}>${escapeHtml(t("auRate100"))}</option>
              <option value="1.15" ${selectedAudioRate === 1.15 ? "selected" : ""}>${escapeHtml(t("auRate115"))}</option>
              <option value="1.3" ${selectedAudioRate === 1.3 ? "selected" : ""}>${escapeHtml(t("auRate130"))}</option>
            </select>
          </div>

          <div id="audio-voice-status" class="audio-voice-notice warn">${escapeHtml(t("auCheckingVoices"))}</div>

          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.86rem;margin-bottom:0.4rem;">
            <strong id="audio-status-label">${escapeHtml(t("auReadyPlay"))}</strong>
            <span id="audio-progress-pct">0%</span>
          </div>
          <div class="progress-track lg">
            <div id="audio-progress-fill" class="progress-fill" style="width:0%"></div>
          </div>

          <div class="audio-controls-bar">
            <button id="audio-play-btn" class="btn btn-primary btn-sm" type="button">${escapeHtml(t("auPlayBtn"))}</button>
            <button id="audio-pause-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("auPauseBtn"))}</button>
            <button id="audio-resume-btn" class="btn btn-outline btn-sm" type="button" disabled>${escapeHtml(t("auResumeBtn"))}</button>
            <button id="audio-stop-btn" class="btn btn-soft btn-sm" type="button" disabled>${escapeHtml(t("auStopBtn"))}</button>
          </div>

          <p style="font-size:0.82rem;color:var(--text-muted);margin:0;">${escapeHtml(t("auCompatNote"))}</p>

          <div class="audio-segments">
            ${segments.map((seg) => `
              <div class="audio-segment">
                <span class="audio-segment-label">${escapeHtml(seg.label)}</span>
                <p style="margin:0;font-size:0.93rem;">${escapeHtml(seg.text)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    </div>
  `;
}

function getSummaryCountsInDays(days) {
  const cutoff = Date.now() - days * 86400000;
  const isRecent = (iso) => {
    if (!iso) return false;
    const ms = new Date(iso).getTime();
    return Number.isFinite(ms) && ms >= cutoff;
  };

  const chapters = Object.values(appState.completionDates || {}).filter(isRecent).length;
  const challenges = ((appState.dailyChallenges && appState.dailyChallenges.history) || [])
    .filter((item) => isRecent(item.completedAt || (item.dateKey ? `${item.dateKey}T12:00:00` : ""))).length;
  const journals = (appState.journalEntries || []).filter((e) => isRecent(e.createdAt)).length;
  const moods = (appState.moodEntries || []).filter((m) => isRecent(m.createdAt)).length;

  return { chapters, challenges, journals, moods };
}

function renderGrowthJourneyView() {
  const te = isTe();
  const startDate = new Date(appState.firstUsedDate || Date.now());
  const daysUsing = Math.max(1, Math.floor((Date.now() - startDate.getTime()) / 86400000) + 1);
  const todayKey = getTodayDateKey();
  const todayTasksDone = appState.dailyTasks.filter((task) => task.done).length;
  const todayChallengeDone = isChallengeCompletedOnDate(todayKey);
  const todayJournals = appState.journalEntries.filter((e) => (e.createdAt || "").slice(0, 10) === todayKey).length;
  const todayMoods = appState.moodEntries.filter((m) => (m.createdAt || "").slice(0, 10) === todayKey).length;

  const weeklySummary = getSummaryCountsInDays(7);
  const monthlySummary = getSummaryCountsInDays(30);
  const unlockedBadges = getUnlockedAchievements();
  const completedLessons = CHAPTERS.filter((c) => appState.completedChapters.includes(c.id));
  const weekly = (appState.transformationPlan && appState.transformationPlan.weeklyReview) || {};
  const favChapters = CHAPTERS.filter((c) => appState.favoriteChapters.includes(c.id));
  const favQuotes = QUOTE_GALLERY.filter((q) => appState.favoriteQuotes.includes(q.id));

  const events = [];
  events.push({
    type: "joined",
    dot: "teal",
    title: t("gjTlJoinedTitle"),
    detail: t("gjTlJoinedDetail"),
    date: appState.firstUsedDate
  });

  completedLessons.forEach((c) => {
    events.push({
      type: "chapter",
      dot: "emerald",
      title: t("gjTlChPrefix", { title: te ? c.teTitle : c.title }),
      detail: te ? c.takeaway.te : c.takeaway.en,
      date: (appState.completionDates && appState.completionDates[c.id]) || appState.firstUsedDate
    });
  });

  ((appState.dailyChallenges && appState.dailyChallenges.history) || []).slice(0, 8).forEach((item) => {
    const matched = DAILY_CHALLENGES.find((c) => c.id === item.challengeId);
    const chTitle = matched ? (te ? matched.teTitle : matched.title) : item.title;
    events.push({
      type: "challenge",
      dot: "teal",
      title: t("gjTlChlPrefix", { cat: localizeCategory(item.category), title: chTitle }),
      detail: item.note || t("gjTlChlFallbackDetail"),
      date: item.completedAt || (item.dateKey ? `${item.dateKey}T12:00:00` : "")
    });
  });

  appState.journalEntries.slice(0, 6).forEach((entry) => {
    events.push({
      type: "journal",
      dot: "accent",
      title: t("gjTlJrPrefix", { cat: localizeJournalCategory(entry.category), title: entry.title }),
      detail: (entry.body || "").slice(0, 120),
      date: entry.createdAt
    });
  });

  appState.moodEntries.slice(0, 6).forEach((m) => {
    const moodObj = MOODS.find((item) => item.id === m.moodId) || MOODS[0];
    events.push({
      type: "mood",
      dot: "teal",
      title: t("gjTlMdPrefix", { emoji: moodObj.emoji, label: te ? moodObj.teLabel : moodObj.label }),
      detail: m.note || t("gjTlMdFallbackDetail"),
      date: m.createdAt
    });
  });

  events.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const formattedStartDate = startDate.toLocaleDateString(te ? "te-IN" : "en-US", { month: "short", day: "numeric", year: "numeric" });

  return `
    <div class="stack-lg view-animate">
      <!-- Summary Header + Export / Print -->
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header" style="margin-bottom:0.4rem;">
          <div>
            <h3 class="card-title">${escapeHtml(t("gjHeaderTitle", { name: appState.userName }))}</h3>
            <p class="card-subtitle">
              ${escapeHtml(t("gjHeaderSub", { days: daysUsing }))}
            </p>
          </div>
          <div style="display:flex;gap:0.55rem;flex-wrap:wrap;" class="no-print">
            <button id="export-growth-summary-btn" class="btn btn-teal btn-sm" type="button">${escapeHtml(t("gjExportBtn"))}</button>
            <button id="print-summary-btn" class="btn btn-primary btn-sm" type="button">${escapeHtml(t("gjPrintBtn"))}</button>
          </div>
        </div>
        <p style="font-size:0.84rem;margin:0;color:var(--text-muted);">
          ${escapeHtml(t("gjDisclaimer"))}
        </p>
      </section>

      <!-- Required 3 Spotlight Pillars: Starting Point, Progress Today, Next Learning Goal -->
      <section class="grid-3 reveal-on-scroll">
        <div class="card">
          <span class="pill pill-teal" style="margin-bottom:0.55rem;">${escapeHtml(t("gjStartPill"))}</span>
          <h4 style="margin-bottom:0.35rem;">${escapeHtml(t("gjStartedDate", { date: formattedStartDate }))}</h4>
          <p style="font-size:0.88rem;margin:0;">
            ${escapeHtml(t("gjStartDesc", { days: daysUsing, unit: daysUsing === 1 ? t("gjDaySingular") : t("gjDayPlural") }))}
          </p>
        </div>

        <div class="card">
          <span class="pill pill-accent" style="margin-bottom:0.55rem;">${escapeHtml(t("gjTodayPill"))}</span>
          <ul class="lesson-list" style="margin:0;font-size:0.88rem;">
            <li>${escapeHtml(t("gjTodayTasks"))} <strong>${todayTasksDone} / ${appState.dailyTasks.length}</strong></li>
            <li>${escapeHtml(t("gjTodayChallenge"))} <strong>${escapeHtml(todayChallengeDone ? t("completedText") + " ✓" : t("gjTodayChallengeOpen"))}</strong></li>
            <li>${escapeHtml(t("gjTodaySubLessons"))} <strong>${appState.completedSubLessons.length} / ${SPEAKING_SUB_LESSONS.length + COMM_SUB_LESSONS.length}</strong></li>
            <li>${escapeHtml(t("gjToday5Min"))} <strong>${(appState.daily5MinSpeaking && appState.daily5MinSpeaking.completedDates ? appState.daily5MinSpeaking.completedDates.length : 0)}</strong></li>
            <li>${escapeHtml(t("gjTodayJM"))} <strong>${todayJournals} / ${todayMoods}</strong></li>
          </ul>
        </div>

        <div class="card">
          <span class="pill pill-amber" style="margin-bottom:0.55rem;">${escapeHtml(t("gjNextGoalPill"))}</span>
          <form id="next-goal-form" style="display:flex;flex-direction:column;gap:0.55rem;">
            <input id="next-goal-input" class="input" type="text" value="${escapeHtml(getLocalizedDefaultText(appState.nextLearningGoal))}" maxlength="160" required />
            <button class="btn btn-primary btn-sm" type="submit" style="align-self:flex-start;">${escapeHtml(t("gjSaveGoalBtn"))}</button>
          </form>
        </div>
      </section>

      <!-- Growth Statistics + Weekly & Monthly Summaries -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjWeeklyTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjWeeklySub"))}</p>
            </div>
          </div>
          <div class="grid-2" style="gap:0.75rem;">
            <div class="entry-card"><strong>${weeklySummary.chapters}</strong><span class="entry-meta">${escapeHtml(t("gjStatCh"))}</span></div>
            <div class="entry-card"><strong>${weeklySummary.challenges}</strong><span class="entry-meta">${escapeHtml(t("gjStatChl"))}</span></div>
            <div class="entry-card"><strong>${weeklySummary.journals}</strong><span class="entry-meta">${escapeHtml(t("gjStatJr"))}</span></div>
            <div class="entry-card"><strong>${weeklySummary.moods}</strong><span class="entry-meta">${escapeHtml(t("gjStatMd"))}</span></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjMonthlyTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjMonthlySub"))}</p>
            </div>
          </div>
          <div class="grid-2" style="gap:0.75rem;">
            <div class="entry-card"><strong>${monthlySummary.chapters}</strong><span class="entry-meta">${escapeHtml(t("gjStatCh"))}</span></div>
            <div class="entry-card"><strong>${monthlySummary.challenges}</strong><span class="entry-meta">${escapeHtml(t("gjStatChl"))}</span></div>
            <div class="entry-card"><strong>${monthlySummary.journals}</strong><span class="entry-meta">${escapeHtml(t("gjStatJr"))}</span></div>
            <div class="entry-card"><strong>${monthlySummary.moods}</strong><span class="entry-meta">${escapeHtml(t("gjStatMd"))}</span></div>
          </div>
        </div>
      </section>

      <!-- My Achievements (Badges & Milestones) -->
      <section class="card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("gjBadgesTitle", { unlocked: unlockedBadges.length, total: ACHIEVEMENTS.length }))}</h3>
            <p class="card-subtitle">${escapeHtml(t("gjBadgesSub"))}</p>
          </div>
        </div>
        <div class="badges-grid">
          ${ACHIEVEMENTS.map((b) => {
            const unlocked = b.check(appState);
            const unlockedIso = appState.achievementDates && appState.achievementDates[b.id];
            return `
              <div class="badge-card ${unlocked ? "unlocked" : "locked"}">
                <div class="badge-icon">${b.icon}</div>
                <strong style="font-size:0.93rem;">${escapeHtml(te ? b.teTitle : b.title)}</strong>
                <p style="font-size:0.8rem;margin:0;">${escapeHtml(te ? b.teDesc : b.desc)}</p>
                <span class="pill ${unlocked ? "pill-done" : "pill-accent"}">${escapeHtml(unlocked ? t("gjBadgeUnlocked") : t("gjBadgeLocked"))}</span>
                ${unlocked && unlockedIso ? `<small style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(t("gjBadgeDatePrefix"))} ${escapeHtml(new Date(unlockedIso).toLocaleDateString(te ? "te-IN" : "en-US", { month: "short", day: "numeric" }))}</small>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <!-- Printable Completion Certificates -->
      <section class="card reveal-on-scroll no-print">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("gjCertsTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("gjCertsSub"))}</p>
          </div>
          <button class="btn btn-soft btn-sm" type="button" data-open-cert="progress">${escapeHtml(t("gjCertPracticePreview"))}</button>
        </div>
        <div class="grid-2" style="gap:0.85rem;">
          ${ROADMAP_STAGES.map((st) => {
            const stDone = st.chapterIds.filter((id) => appState.completedChapters.includes(id)).length;
            const stComplete = stDone === st.chapterIds.length;
            return `
              <div class="entry-card">
                <div class="entry-card-top">
                  <div>
                    <strong>${escapeHtml(t(st.certTitleKey))}</strong>
                    <div class="entry-meta">${escapeHtml(t("rmStageProg", { done: stDone, total: st.chapterIds.length }))}</div>
                  </div>
                  <button class="btn btn-sm ${stComplete ? "btn-teal" : "btn-outline"}" type="button" data-open-cert="${st.id}">
                    🏅 ${escapeHtml(t("gjOpenCertBtn"))}
                  </button>
                </div>
              </div>
            `;
          }).join("")}
          <div class="entry-card" style="background:var(--gradient-card);">
            <div class="entry-card-top">
              <div>
                <strong>🏆 ${escapeHtml(t("gjCertFullTitle"))}</strong>
                <div class="entry-meta">${escapeHtml(t("gjCertFullDesc", { done: appState.completedChapters.length }))}</div>
              </div>
              <button class="btn btn-sm btn-primary" type="button" data-open-cert="full">
                🏅 ${escapeHtml(t("gjOpenCertBtn"))}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Lessons Learned + Personal Reflection Notes -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjLessonsTitle", { done: completedLessons.length, total: CHAPTERS.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjLessonsSub"))}</p>
            </div>
          </div>
          ${completedLessons.length === 0 ? `
            <div class="empty-state">
              <p>${escapeHtml(t("gjLessonsEmpty"))}</p>
            </div>
          ` : `
            <div class="stack-md">
              ${completedLessons.map((c) => `
                <div class="entry-card">
                  <div class="entry-card-top">
                    <strong>✓ ${escapeHtml(te ? c.teTitle : c.title)}</strong>
                    <button class="btn btn-outline btn-sm" type="button" data-jump-page="${c.id}">${escapeHtml(t("gjRevisitBtn"))}</button>
                  </div>
                  <p style="margin:0;font-size:0.86rem;">${escapeHtml(te ? c.takeaway.te : c.takeaway.en)}</p>
                </div>
              `).join("")}
            </div>
          `}
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjNotesTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjNotesSub"))}</p>
            </div>
          </div>

          <form id="growth-reflection-form" style="display:flex;gap:0.5rem;margin-bottom:0.9rem;">
            <input id="growth-reflection-input" class="input" type="text" placeholder="${escapeHtml(t("gjNotesPh"))}" maxlength="200" required />
            <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("save"))}</button>
          </form>

          ${appState.growthReflections.length === 0 ? `
            <p style="font-size:0.86rem;">${escapeHtml(t("gjNotesEmpty"))}</p>
          ` : `
            <div class="stack-md">
              ${appState.growthReflections.map((r) => `
                <div class="entry-card">
                  <div class="entry-card-top">
                    <span class="entry-meta">${escapeHtml(formatDateTime(r.createdAt))}</span>
                    <button class="btn btn-outline btn-sm" type="button" data-delete-growth-note="${r.id}">✕</button>
                  </div>
                  <p style="margin:0;font-size:0.88rem;">${escapeHtml(r.text)}</p>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      </section>

      <!-- Weekly Reflection Snapshot + Favorites Collection -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjSnapTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjSnapSub"))}</p>
            </div>
            <button class="btn btn-outline btn-sm no-print" type="button" data-jump-page="mind-transformation">${escapeHtml(t("gjEditBtn"))}</button>
          </div>
          <div class="stack-md">
            <div class="entry-card">
              <strong>${escapeHtml(t("gjSnapWins"))}</strong>
              <p style="margin:0;font-size:0.9rem;">${weekly.wins ? escapeHtml(weekly.wins) : escapeHtml(t("gjSnapWinsEmpty"))}</p>
            </div>
            <div class="entry-card">
              <strong>${escapeHtml(t("gjSnapChallenges"))}</strong>
              <p style="margin:0;font-size:0.9rem;">${weekly.challenges ? escapeHtml(weekly.challenges) : escapeHtml(t("gjSnapChallengesEmpty"))}</p>
            </div>
            <div class="entry-card">
              <strong>${escapeHtml(t("gjSnapNextFocus"))}</strong>
              <p style="margin:0;font-size:0.9rem;">${weekly.nextFocus ? escapeHtml(weekly.nextFocus) : escapeHtml(t("gjSnapNextEmpty"))}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("gjFavsTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("gjFavsSub", { lessons: favChapters.length, quotes: favQuotes.length }))}</p>
            </div>
          </div>

          <h4 style="font-size:0.9rem;margin-bottom:0.45rem;">${escapeHtml(t("gjFavLessons"))}</h4>
          ${favChapters.length === 0 ? `<p style="font-size:0.86rem;">${escapeHtml(t("gjFavLessonsEmpty"))}</p>` : `
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-bottom:1rem;">
              ${favChapters.map((c) => `
                <button class="btn btn-soft btn-sm" type="button" data-jump-page="${c.id}">♥ ${escapeHtml(te ? c.teTitle : c.title)}</button>
              `).join("")}
            </div>
          `}

          <h4 style="font-size:0.9rem;margin-bottom:0.45rem;">${escapeHtml(t("gjFavQuotes"))}</h4>
          ${favQuotes.length === 0 ? `<p style="font-size:0.86rem;">${escapeHtml(t("gjFavQuotesEmpty"))}</p>` : `
            <div class="stack-md">
              ${favQuotes.slice(0, 4).map((q) => `
                <div class="entry-card" style="padding:0.75rem;">
                  <p style="margin:0;font-size:0.88rem;font-weight:600;">"${escapeHtml(te ? q.te : q.en)}"</p>
                </div>
              `).join("")}
            </div>
          `}
        </div>
      </section>

      <!-- My Learning Journey Timeline -->
      <section class="card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("gjTimelineTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("gjTimelineSub"))}</p>
          </div>
        </div>

        <div class="vertical-timeline">
          ${events.slice(0, 18).map((ev) => `
            <div class="timeline-item">
              <span class="timeline-dot ${ev.dot}" aria-hidden="true"></span>
              <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
                <strong style="font-size:0.94rem;">${escapeHtml(ev.title)}</strong>
                <span class="entry-meta">${ev.date ? escapeHtml(formatDateTime(ev.date)) : escapeHtml(t("completedText"))}</span>
              </div>
              <p style="margin:0.25rem 0 0;font-size:0.88rem;">${escapeHtml(ev.detail)}</p>
            </div>
          `).join("")}
        </div>
      </section>
    </div>
  `;
}

function renderSettingsView() {
  const reminder = appState.reminderPrefs || { enabled: false, time: "08:30", browserNotify: false };
  const a11y = appState.accessibility || DEFAULT_STATE.accessibility;
  const lang = normalizeLang(appState.lang);

  let notifStatusKey = "setNotifUnsupported";
  let notifSupported = false;
  if (typeof window !== "undefined" && "Notification" in window) {
    notifSupported = true;
    const perm = window.Notification.permission;
    if (perm === "granted") notifStatusKey = "setNotifGranted";
    else if (perm === "denied") notifStatusKey = "setNotifDenied";
    else notifStatusKey = "setNotifDefault";
  }

  return `
    <div class="stack-lg view-animate">
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("setPrefsTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("setPrefsSub"))}</p>
            </div>
          </div>

          <form id="settings-form">
            <div class="form-group">
              <label for="settings-name">${escapeHtml(t("setNameLabel"))}</label>
              <input id="settings-name" class="input" type="text" value="${escapeHtml(appState.userName)}" maxlength="40" required />
            </div>

            <div class="form-group">
              <label for="settings-theme">${escapeHtml(t("setThemeLabel"))}</label>
              <select id="settings-theme" class="select">
                <option value="light" ${appState.theme === "light" ? "selected" : ""}>${escapeHtml(t("setThemeLight"))}</option>
                <option value="dark" ${appState.theme === "dark" ? "selected" : ""}>${escapeHtml(t("setThemeDark"))}</option>
              </select>
            </div>

            <div class="form-group">
              <label for="settings-lang">${escapeHtml(t("setLangLabel"))}</label>
              <select id="settings-lang" class="select">
                <option value="te" ${lang === "te" ? "selected" : ""}>${escapeHtml(t("setLangOptTe"))}</option>
                <option value="en" ${lang === "en" ? "selected" : ""}>${escapeHtml(t("setLangOptEn"))}</option>
              </select>
            </div>

            <div class="form-group">
              <label style="display:flex;align-items:center;gap:0.55rem;cursor:pointer;">
                <input id="settings-reminder-enabled" type="checkbox" ${reminder.enabled ? "checked" : ""} />
                <span>${escapeHtml(t("setReminderLabel"))}</span>
              </label>
            </div>

            <div class="form-group">
              <label for="settings-reminder-time">${escapeHtml(t("setReminderTimeLabel"))}</label>
              <input id="settings-reminder-time" class="input" type="time" value="${escapeHtml(reminder.time || "08:30")}" />
            </div>

            <div class="form-group">
              <label style="display:flex;align-items:center;gap:0.55rem;cursor:pointer;">
                <input id="settings-browser-notify" type="checkbox" ${reminder.browserNotify ? "checked" : ""} ${!notifSupported ? "disabled" : ""} />
                <span>${escapeHtml(t("setBrowserNotifyLabel"))}</span>
              </label>
              <small style="display:block;color:var(--text-muted);margin-top:0.3rem;">${escapeHtml(t(notifStatusKey))}</small>
            </div>

            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <button class="btn btn-primary" type="submit">${escapeHtml(t("setSaveBtn"))}</button>
              ${notifSupported ? `
                <button id="request-browser-notify-btn" class="btn btn-outline btn-sm" type="button">${escapeHtml(t("setBrowserNotifyBtn"))}</button>
                <button id="test-browser-notify-btn" class="btn btn-soft btn-sm" type="button">${escapeHtml(t("setBrowserTestBtn"))}</button>
              ` : ""}
            </div>
          </form>
        </section>

        <!-- Accessibility & Comfortable Reading Mode -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("setA11yTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("setA11ySub"))}</p>
            </div>
          </div>

          <form id="a11y-form" class="stack-md">
            <div class="form-group" style="margin:0;">
              <label for="a11y-font-scale">${escapeHtml(t("setFontSizeLabel"))}</label>
              <select id="a11y-font-scale" class="select">
                <option value="normal" ${a11y.fontScale === "normal" ? "selected" : ""}>${escapeHtml(t("setFontNormal"))}</option>
                <option value="large" ${a11y.fontScale === "large" ? "selected" : ""}>${escapeHtml(t("setFontLarge"))}</option>
                <option value="xlarge" ${a11y.fontScale === "xlarge" ? "selected" : ""}>${escapeHtml(t("setFontXLarge"))}</option>
              </select>
            </div>

            <label style="display:flex;align-items:center;gap:0.55rem;cursor:pointer;">
              <input id="a11y-reading-mode" type="checkbox" ${a11y.readingMode ? "checked" : ""} />
              <span>${escapeHtml(t("setReadingModeLabel"))}</span>
            </label>

            <label style="display:flex;align-items:center;gap:0.55rem;cursor:pointer;">
              <input id="a11y-reduced-motion" type="checkbox" ${a11y.reducedMotion ? "checked" : ""} />
              <span>${escapeHtml(t("setReducedMotionLabel"))}</span>
            </label>

            <label style="display:flex;align-items:center;gap:0.55rem;cursor:pointer;">
              <input id="a11y-high-contrast" type="checkbox" ${a11y.highContrast ? "checked" : ""} />
              <span>${escapeHtml(t("setHighContrastLabel"))}</span>
            </label>

            <p style="font-size:0.84rem;color:var(--text-muted);margin:0;">
              ${escapeHtml(t("setShortcutsNote"))}
            </p>
          </form>
        </section>
      </div>

      <!-- Backup, Export & Restore -->
      <section class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("setDataTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("setDataSub"))}</p>
          </div>
        </div>

        <div class="stack-md">
          <p style="font-size:0.9rem;">
            ${escapeHtml(t("setDataDesc"))}
          </p>

          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
            <button id="settings-print-btn" class="btn btn-primary" type="button">${escapeHtml(t("setPrintBtn"))}</button>
            <button id="export-data-btn" class="btn btn-teal" type="button">${escapeHtml(t("setExportBtn"))}</button>
            <button id="export-journal-btn" class="btn btn-outline" type="button">${escapeHtml(t("setExportJournalBtn"))}</button>
            <button id="export-progress-btn" class="btn btn-outline" type="button">${escapeHtml(t("setExportProgressBtn"))}</button>
            <button id="export-goals-btn" class="btn btn-outline" type="button">${escapeHtml(t("setExportGoalsBtn"))}</button>
            <label class="btn btn-soft" style="cursor:pointer;">
              <span>📥 ${escapeHtml(t("setRestoreChooseLabel"))}</span>
              <input id="restore-backup-input" type="file" accept=".json,application/json" style="display:none;" />
            </label>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:0.65rem;padding-top:0.5rem;border-top:1px solid var(--border-color);">
            <button id="reset-progress-btn" class="btn btn-outline" type="button">${escapeHtml(t("setResetBtn"))}</button>
            <button id="clear-all-data-btn" class="btn btn-danger" type="button">${escapeHtml(t("setClearBtn"))}</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderLearningRoadmapView() {
  const te = isTe();
  const nextCh = getNextRecommendedChapter();
  const nextIdx = nextCh ? CHAPTERS.findIndex((c) => c.id === nextCh.id) : -1;

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("rmTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("rmSub"))}</p>
          </div>
          <span class="pill pill-accent">${appState.completedChapters.length} / ${CHAPTERS.length}</span>
        </div>

        <div class="entry-card" style="background:var(--bg-surface);">
          <span class="pill pill-amber" style="margin-bottom:0.4rem;">${escapeHtml(t("rmNextTitle"))}</span>
          ${nextCh ? `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
              <div>
                <strong style="font-size:1.05rem;">${nextIdx + 1}. ${escapeHtml(te ? nextCh.teTitle : nextCh.title)}</strong>
                <p style="margin:0.2rem 0 0;font-size:0.88rem;">${escapeHtml(te ? (nextCh.teShortDesc || nextCh.shortDesc) : nextCh.shortDesc)}</p>
              </div>
              <button class="btn btn-primary btn-sm" type="button" data-jump-page="${nextCh.id}">${escapeHtml(t("rmNextBtn"))}</button>
            </div>
          ` : `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
              <strong>🎉 ${escapeHtml(t("rmNextDoneAll"))}</strong>
              <button class="btn btn-teal btn-sm" type="button" data-jump-page="revision-center">${escapeHtml(t("rmReviewBtn"))}</button>
            </div>
          `}
        </div>
      </section>

      ${ROADMAP_STAGES.map((stage) => {
        const stageChapters = stage.chapterIds.map((id) => CHAPTERS.find((c) => c.id === id)).filter(Boolean);
        const doneCount = stageChapters.filter((c) => appState.completedChapters.includes(c.id)).length;
        const pct = Math.round((doneCount / stageChapters.length) * 100);
        return `
          <section class="roadmap-stage reveal-on-scroll">
            <div class="card-header">
              <div>
                <h3 class="card-title">${escapeHtml(t(stage.titleKey))}</h3>
                <p class="card-subtitle">${escapeHtml(t(stage.subKey))}</p>
              </div>
              <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                <span class="pill ${doneCount === stageChapters.length ? "pill-done" : "pill-teal"}">${escapeHtml(t("rmStageProg", { done: doneCount, total: stageChapters.length }))}</span>
                <button class="btn btn-outline btn-sm" type="button" data-open-cert="${stage.id}">🏅 ${escapeHtml(t("rmCertBtn"))}</button>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="roadmap-stage-nodes">
              ${stageChapters.map((c) => {
                const idx = CHAPTERS.findIndex((item) => item.id === c.id);
                const done = appState.completedChapters.includes(c.id);
                const isNext = nextCh && nextCh.id === c.id;
                const statusLabel = done ? t("rmStatusDone") : isNext ? t("rmStatusNext") : t("rmStatusReady");
                return `
                  <button
                    type="button"
                    class="roadmap-node ${done ? "completed" : ""} ${isNext ? "next-up" : ""}"
                    data-jump-page="${c.id}"
                  >
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                      <span class="pill pill-accent">${escapeHtml(t("chapterNumLabel", { num: idx + 1 }))}</span>
                      <small style="font-weight:700;color:${done ? "var(--emerald)" : isNext ? "var(--accent)" : "var(--text-muted)"};">${escapeHtml(statusLabel)}</small>
                    </div>
                    <strong style="font-size:0.95rem;">${escapeHtml(te ? c.teTitle : c.title)}</strong>
                    <span style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(te ? (c.teShortDesc || c.shortDesc) : c.shortDesc)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}
    </div>
  `;
}

function renderGoalsView() {
  const te = isTe();
  const tfLabel = (tf) => (tf === "weekly" ? t("goTfWeekly") : tf === "monthly" ? t("goTfMonthly") : t("goTfDaily"));
  const allGoals = appState.learningGoals || [];
  const activeGoals = allGoals.filter((g) => !g.done && (selectedGoalsFilter === "all" || g.timeframe === selectedGoalsFilter));
  const completedGoals = allGoals.filter((g) => g.done);

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header" style="margin-bottom:0.25rem;">
          <div>
            <h3 class="card-title">${escapeHtml(t("goTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("goSub"))}</p>
          </div>
        </div>
      </section>

      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("goAddTitle"))}</h3>
            </div>
          </div>

          <form id="goals-create-form">
            <div class="form-group">
              <label for="goal-text-input">${escapeHtml(t("goTextLabel"))}</label>
              <input id="goal-text-input" class="input" type="text" placeholder="${escapeHtml(t("goTextPh"))}" maxlength="140" required />
            </div>

            <div class="form-group">
              <label for="goal-timeframe-select">${escapeHtml(t("goTimeframeLabel"))}</label>
              <select id="goal-timeframe-select" class="select">
                <option value="daily">${escapeHtml(t("goTfDaily"))}</option>
                <option value="weekly">${escapeHtml(t("goTfWeekly"))}</option>
                <option value="monthly">${escapeHtml(t("goTfMonthly"))}</option>
              </select>
            </div>

            <button class="btn btn-primary" type="submit">${escapeHtml(t("goAddBtn"))}</button>
          </form>
        </section>

        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("goActiveListTitle", { count: activeGoals.length }))}</h3>
            </div>
          </div>

          <div class="sublesson-tabs" style="margin-bottom:0.85rem;">
            ${[
              { id: "all", label: t("goFilterAll") },
              { id: "daily", label: t("goTfDaily") },
              { id: "weekly", label: t("goTfWeekly") },
              { id: "monthly", label: t("goTfMonthly") }
            ].map((f) => `
              <button
                type="button"
                class="sublesson-tab ${selectedGoalsFilter === f.id ? "active" : ""}"
                data-goal-filter="${f.id}"
              >${escapeHtml(f.label)}</button>
            `).join("")}
          </div>

          ${activeGoals.length === 0 ? `
            <div class="empty-state">
              <p>${escapeHtml(t("goEmptyFiltered"))}</p>
            </div>
          ` : `
            <div class="stack-md">
              ${activeGoals.map((g) => {
                const displayText = getLocalizedDefaultText(g.id, g.text);
                const isEditing = editingGoalId === g.id;
                return `
                  <article class="goal-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                      <span class="pill pill-accent">${escapeHtml(tfLabel(g.timeframe))}</span>
                      <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t("goProgressLabel", { pct: g.progress || 0 }))}</span>
                    </div>
                    ${isEditing ? `
                      <form class="goal-inline-edit-form" data-save-edit-goal="${g.id}" style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                        <input class="input" type="text" value="${escapeHtml(displayText)}" maxlength="140" required style="flex:1;min-width:min(160px,100%);" />
                        <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("goSaveBtn"))}</button>
                        <button class="btn btn-outline btn-sm" type="button" id="cancel-edit-goal-btn">${escapeHtml(t("cancel"))}</button>
                      </form>
                    ` : `
                      <strong style="font-size:0.96rem;">${escapeHtml(displayText)}</strong>
                    `}
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="10"
                      value="${g.progress || 0}"
                      class="goal-progress-slider"
                      data-goal-progress="${g.id}"
                      aria-label="${escapeHtml(t("goProgressLabel", { pct: g.progress || 0 }))}"
                    />
                    <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                      <button class="btn btn-teal btn-sm" type="button" data-complete-goal-btn="${g.id}">${escapeHtml(t("goDoneBtn"))}</button>
                      <button class="btn btn-outline btn-sm" type="button" data-edit-goal-btn="${g.id}">${escapeHtml(t("goEditBtn"))}</button>
                      <button class="btn btn-outline btn-sm" type="button" data-remove-goal-btn="${g.id}">${escapeHtml(t("delete"))}</button>
                    </div>
                  </article>
                `;
              }).join("")}
            </div>
          `}
        </section>
      </div>

      <section class="card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("goHistoryTitle", { count: completedGoals.length }))}</h3>
            <p class="card-subtitle">${escapeHtml(t("goHistorySub"))}</p>
          </div>
        </div>

        ${completedGoals.length === 0 ? `
          <div class="empty-state">
            <p>${escapeHtml(t("goHistoryEmpty"))}</p>
          </div>
        ` : `
          <div class="grid-2">
            ${completedGoals.map((g) => `
              <article class="goal-card done">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                  <span class="pill pill-done">${escapeHtml(tfLabel(g.timeframe))}</span>
                  <span style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t("goCompletedOn"))} ${escapeHtml(g.completedAt ? formatDateTime(g.completedAt) : formatDateTime(new Date().toISOString()))}</span>
                </div>
                <strong>✓ ${escapeHtml(getLocalizedDefaultText(g.id, g.text))}</strong>
                <div style="display:flex;gap:0.45rem;">
                  <button class="btn btn-outline btn-sm" type="button" data-reopen-goal-btn="${g.id}">${escapeHtml(t("goReopenBtn"))}</button>
                  <button class="btn btn-outline btn-sm" type="button" data-remove-goal-btn="${g.id}">${escapeHtml(t("delete"))}</button>
                </div>
              </article>
            `).join("")}
          </div>
        `}
      </section>
    </div>
  `;
}

function renderWeeklyReviewView() {
  const te = isTe();
  const weekly = appState.transformationPlan.weeklyReview || { wins: "", challenges: "", nextFocus: "" };
  const snapshots = appState.weeklySnapshots || [];
  const nowMs = Date.now();
  const inLast7Days = (iso) => {
    if (!iso) return false;
    const ms = new Date(iso).getTime();
    return !Number.isNaN(ms) && (nowMs - ms) <= 7 * 86400000;
  };

  const chapters7d = Object.values(appState.completionDates || {}).filter(inLast7Days).length;
  const challenges7d = (appState.dailyChallenges.history || []).filter((h) => inLast7Days(h.completedAt)).length;
  const journals7d = appState.journalEntries.filter((j) => inLast7Days(j.createdAt)).length;
  const moods7d = appState.moodEntries.filter((m) => inLast7Days(m.createdAt)).length;
  const habitsTotal = (appState.transformationPlan.habits || []).reduce((acc, h) => acc + h.days.filter(Boolean).length, 0);

  // Build 7-day bar counts (today back 6 days)
  const dayBars = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const cCount = Object.values(appState.completionDates || {}).filter((iso) => String(iso).slice(0, 10) === key).length;
    const chCount = (appState.dailyChallenges.history || []).filter((h) => h.dateKey === key).length;
    const jCount = appState.journalEntries.filter((j) => String(j.createdAt || "").slice(0, 10) === key).length;
    const mCount = appState.moodEntries.filter((m) => String(m.createdAt || "").slice(0, 10) === key).length;
    const label = d.toLocaleDateString(te ? "te-IN" : "en-US", { weekday: "short" });
    dayBars.push({ key, label, total: cCount + chCount + jCount + mCount });
  }
  const maxBar = Math.max(1, ...dayBars.map((b) => b.total));
  const completedChapters = CHAPTERS.filter((c) => appState.completedChapters.includes(c.id));

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header" style="margin-bottom:0.25rem;">
          <div>
            <h3 class="card-title">${escapeHtml(t("wrTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("wrSub"))}</p>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-jump-page="growth-journey">${escapeHtml(t("navGrowthJourney"))}</button>
        </div>
      </section>

      <section class="grid-3">
        <div class="card stat-card"><div class="stat-icon accent">📘</div><div><span class="stat-value">${chapters7d}</span><span class="stat-label">${escapeHtml(t("wrStatsCh"))}</span></div></div>
        <div class="card stat-card"><div class="stat-icon teal">🎯</div><div><span class="stat-value">${challenges7d}</span><span class="stat-label">${escapeHtml(t("wrStatsChl"))}</span></div></div>
        <div class="card stat-card"><div class="stat-icon amber">✍️</div><div><span class="stat-value">${journals7d + moods7d}</span><span class="stat-label">${escapeHtml(t("wrStatsJr"))} / ${escapeHtml(t("wrStatsMd"))}</span></div></div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("wrChartTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("wrChartSub"))} • ${escapeHtml(t("wrStatsHabits"))}: ${habitsTotal}</p>
            </div>
          </div>

          <div class="weekly-chart-wrap" aria-label="${escapeHtml(t("wrChartTitle"))}">
            ${dayBars.map((bar) => {
              const heightPct = bar.total > 0 ? Math.max(18, Math.round((bar.total / maxBar) * 100)) : 8;
              return `
                <div class="weekly-bar-col">
                  <strong style="font-size:0.75rem;color:var(--accent);">${bar.total}</strong>
                  <div class="weekly-bar-fill" style="height:${heightPct}%;"></div>
                  <small style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(bar.label)}</small>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("wrCompletedChTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("wrCompletedChSub", { recent: chapters7d, total: completedChapters.length }))} • ${escapeHtml(t("wrStatsSub"))}: ${appState.completedSubLessons.length}</p>
            </div>
          </div>

          ${completedChapters.length === 0 ? `
            <div class="empty-state">
              <p>${escapeHtml(t("wrCompletedChEmpty"))}</p>
            </div>
          ` : `
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
              ${completedChapters.map((c) => `
                <button class="btn btn-soft btn-sm" type="button" data-jump-page="${c.id}">✓ ${escapeHtml(te ? c.teTitle : c.title)}</button>
              `).join("")}
            </div>
          `}
        </div>
      </section>

      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("wrSnapFormTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("wrSnapFormSub"))}</p>
            </div>
          </div>

          <form id="weekly-review-archive-form">
            <div class="form-group">
              <label for="wr-wins-input">${escapeHtml(t("planWeeklyWins"))}</label>
              <textarea id="wr-wins-input" class="textarea" style="min-height:70px;" placeholder="${escapeHtml(t("planWeeklyWinsPh"))}" required>${escapeHtml(weekly.wins)}</textarea>
            </div>
            <div class="form-group">
              <label for="wr-challenges-input">${escapeHtml(t("planWeeklyChallenges"))}</label>
              <textarea id="wr-challenges-input" class="textarea" style="min-height:70px;" placeholder="${escapeHtml(t("planWeeklyChallengesPh"))}">${escapeHtml(weekly.challenges)}</textarea>
            </div>
            <div class="form-group">
              <label for="wr-next-input">${escapeHtml(t("planWeeklyNext"))}</label>
              <input id="wr-next-input" class="input" type="text" placeholder="${escapeHtml(t("planWeeklyNextPh"))}" value="${escapeHtml(weekly.nextFocus)}" required />
            </div>
            <button class="btn btn-primary" type="submit">${escapeHtml(t("wrArchiveSnapBtn"))}</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("wrArchiveTitle", { count: snapshots.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("wrArchiveSub"))}</p>
            </div>
          </div>

          ${snapshots.length === 0 ? `
            <div class="empty-state">
              <p>${escapeHtml(t("wrArchiveEmpty"))}</p>
            </div>
          ` : `
            <div class="stack-md">
              ${snapshots.map((snap) => `
                <article class="entry-card">
                  <div class="entry-card-top">
                    <div>
                      <span class="pill pill-teal">${escapeHtml(snap.weekDate || getTodayDateKey())}</span>
                      <span class="entry-meta" style="margin-left:0.4rem;">${escapeHtml(formatDateTime(snap.savedAt))}</span>
                    </div>
                    <button class="btn btn-outline btn-sm" type="button" data-delete-snapshot="${snap.id}">✕</button>
                  </div>
                  <p style="margin:0.35rem 0 0.2rem;font-size:0.88rem;"><strong>${escapeHtml(t("gjSnapWins"))}:</strong> ${escapeHtml(snap.wins)}</p>
                  ${snap.challenges ? `<p style="margin:0 0 0.2rem;font-size:0.86rem;"><strong>${escapeHtml(t("gjSnapChallenges"))}:</strong> ${escapeHtml(snap.challenges)}</p>` : ""}
                  <p style="margin:0;font-size:0.86rem;color:var(--accent);"><strong>${escapeHtml(t("gjSnapNextFocus"))}:</strong> ${escapeHtml(snap.nextFocus)}</p>
                </article>
              `).join("")}
            </div>
          `}
        </div>
      </section>
    </div>
  `;
}

function renderRevisionCenterView() {
  const te = isTe();
  const completed = CHAPTERS.filter((c) => appState.completedChapters.includes(c.id));
  const favChapters = CHAPTERS.filter((c) => appState.favoriteChapters.includes(c.id));
  const quiz = REVISION_QUIZ_ITEMS[selectedRevisionQuizIdx % REVISION_QUIZ_ITEMS.length];
  const quizCh = CHAPTERS.find((c) => c.id === quiz.chapterId) || CHAPTERS[0];
  const convScenario = DAILY_SCENARIOS.find((sc) => sc.id === selectedRevisionConvId) || DAILY_SCENARIOS[0];
  const notes = appState.revisionNotes || [];

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header" style="margin-bottom:0.25rem;">
          <div>
            <h3 class="card-title">${escapeHtml(t("rcTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("rcSub"))}</p>
          </div>
          <button class="btn btn-soft btn-sm" type="button" data-jump-page="smart-search">${escapeHtml(t("navSmartSearch"))} →</button>
        </div>
      </section>

      <!-- Completed Chapters & Saved Favorites -->
      <section class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("rcCompletedTitle", { count: completed.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("rcCompletedSub"))}</p>
            </div>
          </div>
          ${completed.length === 0 ? `
            <div class="empty-state"><p>${escapeHtml(t("rcCompletedEmpty"))}</p></div>
          ` : `
            <div class="stack-md">
              ${completed.map((c) => `
                <article class="entry-card">
                  <div class="entry-card-top">
                    <strong>✓ ${escapeHtml(te ? c.teTitle : c.title)}</strong>
                    <div style="display:flex;gap:0.4rem;">
                      <button class="btn btn-outline btn-sm" type="button" data-revision-audio="${c.id}">${escapeHtml(t("rcListenAudioBtn"))}</button>
                      <button class="btn btn-primary btn-sm" type="button" data-jump-page="${c.id}">${escapeHtml(t("gjRevisitBtn"))}</button>
                    </div>
                  </div>
                  <p style="margin:0.25rem 0 0;font-size:0.86rem;">${escapeHtml(te ? c.takeaway.te : c.takeaway.en)}</p>
                </article>
              `).join("")}
            </div>
          `}
        </div>

        <div class="stack-md">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${escapeHtml(t("rcFavoritesTitle", { count: favChapters.length }))}</h3>
              </div>
            </div>
            ${favChapters.length === 0 ? `
              <p style="font-size:0.88rem;color:var(--text-muted);margin:0;">${escapeHtml(t("rcFavoritesEmpty"))}</p>
            ` : `
              <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
                ${favChapters.map((c) => `
                  <button class="btn btn-soft btn-sm" type="button" data-jump-page="${c.id}">♥ ${escapeHtml(te ? c.teTitle : c.title)}</button>
                `).join("")}
              </div>
            `}
          </div>

          <!-- Active Recall Quiz (All 16 Chapters) -->
          <div class="practice-card">
            <div class="card-header">
              <div>
                <h3 class="card-title">${escapeHtml(t("rcQuizTitle"))}</h3>
                <p class="card-subtitle">${escapeHtml(t("rcQuizSub"))} • ${escapeHtml(t("rcQuizReviewed", { count: reviewedQuizChapters.size, total: REVISION_QUIZ_ITEMS.length }))}</p>
              </div>
              <span class="pill pill-accent">${escapeHtml(te ? quizCh.teTitle : quizCh.title)}</span>
            </div>
            <p style="font-weight:600;color:var(--text-primary);margin-bottom:0.55rem;">${escapeHtml(te ? quiz.qTe : quiz.qEn)}</p>
            <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:0.7rem;">${escapeHtml(t("rcQuizCheckHint"))}</p>
            <div class="quiz-options">
              ${(te ? quiz.optionsTe : quiz.optionsEn).map((optText, idx) => {
                let cls = "quiz-option";
                if (selectedRevisionQuizOption !== -1) {
                  if (idx === quiz.correctIdx) cls += " selected-correct";
                  else if (idx === selectedRevisionQuizOption) cls += " selected-review";
                }
                return `<button type="button" class="${cls}" data-quiz-opt="${idx}">${escapeHtml(optText)}</button>`;
              }).join("")}
            </div>
            ${revisionQuizRevealed || selectedRevisionQuizOption !== -1 ? `
              <div class="quiz-feedback" role="status">
                ${selectedRevisionQuizOption !== -1 ? `
                  <strong style="display:block;margin-bottom:0.25rem;color:${selectedRevisionQuizOption === quiz.correctIdx ? "var(--emerald)" : "var(--amber)"};">
                    ${escapeHtml(selectedRevisionQuizOption === quiz.correctIdx ? t("rcQuizCorrectMsg") : t("rcQuizSupportMsg"))}
                  </strong>
                ` : ""}
                <p style="margin:0;font-size:0.9rem;color:var(--text-primary);">${escapeHtml(te ? quiz.aTe : quiz.aEn)}</p>
              </div>
            ` : ""}
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              ${!revisionQuizRevealed && selectedRevisionQuizOption === -1 ? `<button id="rc-quiz-reveal-btn" class="btn btn-teal btn-sm" type="button">${escapeHtml(t("rcQuizRevealBtn"))}</button>` : ""}
              <button id="rc-quiz-next-btn" class="btn btn-primary btn-sm" type="button">${escapeHtml(t("rcQuizNextBtn"))}</button>
              <button class="btn btn-soft btn-sm" type="button" data-jump-page="${quiz.chapterId}">${escapeHtml(t("rcQuizRevisitBtn"))}</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Conversation Revision + Important Notes -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("rcConvTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("rcConvSub"))}</p>
            </div>
          </div>
          <div class="sublesson-tabs" style="margin-bottom:0.8rem;">
            ${DAILY_SCENARIOS.map((sc) => `
              <button
                type="button"
                class="sublesson-tab ${sc.id === convScenario.id ? "active" : ""}"
                data-rev-conv="${sc.id}"
              >${escapeHtml(te ? sc.teTitle : sc.title)}</button>
            `).join("")}
          </div>
          <div class="dialogue-box">
            ${convScenario.turns.map((turn, i) => `
              <div class="dialogue-line ${i % 2 === 1 ? "alt" : ""}">
                <span class="dialogue-speaker">${escapeHtml(localizeSpeaker(turn.speaker))}</span>
                <p style="margin:0;">${escapeHtml(te ? turn.te : turn.en)}</p>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("rcNotesTitle", { count: notes.length }))}</h3>
              <p class="card-subtitle">${escapeHtml(t("rcNotesSub"))}</p>
            </div>
          </div>

          <form id="revision-note-form" style="margin-bottom:0.9rem;">
            <div class="form-group">
              <label for="rev-note-chapter">${escapeHtml(t("rcNoteTagLabel"))}</label>
              <select id="rev-note-chapter" class="select">
                ${CHAPTERS.map((c, idx) => `<option value="${c.id}">${idx + 1}. ${escapeHtml(te ? c.teTitle : c.title)}</option>`).join("")}
              </select>
            </div>
            <div style="display:flex;gap:0.5rem;">
              <input id="rev-note-text" class="input" type="text" placeholder="${escapeHtml(t("rcNotePh"))}" maxlength="220" required />
              <button class="btn btn-primary btn-sm" type="submit">${escapeHtml(t("rcAddNoteBtn"))}</button>
            </div>
          </form>

          ${notes.length === 0 ? `
            <div class="empty-state"><p>${escapeHtml(t("rcNotesEmpty"))}</p></div>
          ` : `
            <div class="stack-md">
              ${notes.map((n) => {
                const ch = CHAPTERS.find((item) => item.id === n.chapterId);
                return `
                  <article class="entry-card">
                    <div class="entry-card-top">
                      <span class="pill pill-accent">${escapeHtml(ch ? (te ? ch.teTitle : ch.title) : n.chapterId)}</span>
                      <button class="btn btn-outline btn-sm" type="button" data-delete-rev-note="${n.id}">✕</button>
                    </div>
                    <p style="margin:0.3rem 0 0;font-size:0.9rem;">${escapeHtml(n.text)}</p>
                  </article>
                `;
              }).join("")}
            </div>
          `}
        </div>
      </section>
    </div>
  `;
}

function highlightSearchMatch(text, query) {
  const safeText = escapeHtml(text || "");
  const q = String(query || "").trim();
  if (!q) return safeText;
  const escapedRe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  try {
    return safeText.replace(new RegExp(`(${escapedRe})`, "gi"), `<mark class="search-hl">$1</mark>`);
  } catch (err) {
    return safeText;
  }
}

function buildSearchCorpus() {
  const te = isTe();
  const items = [];

  CHAPTERS.forEach((c, idx) => {
    const title = `${idx + 1}. ${te ? c.teTitle : c.title}`;
    const guides = getChapterTechniqueGuides(c.id);
    const techSearchParts = Array.isArray(guides)
      ? guides.map((g) => te
        ? `${g.titleTe} ${g.meaningTe} ${g.whyTe} ${g.exampleTe} ${g.practiceTe} ${g.takeawayTe}`
        : `${g.titleEn} ${g.meaningEn} ${g.whyEn} ${g.exampleEn} ${g.practiceEn} ${g.takeawayEn}`)
      : (te ? c.techniques.te : c.techniques.en);
    const body = [
      te ? (c.teShortDesc || c.shortDesc) : c.shortDesc,
      te ? c.intro.te : c.intro.en,
      te ? c.meaning.te : c.meaning.en,
      ...techSearchParts,
      te ? c.dailyActivity.te : c.dailyActivity.en,
      te ? c.takeaway.te : c.takeaway.en
    ].join(" • ");
    items.push({ group: "chapters", typeLabel: t("ssTypeChapter"), title, snippet: body, page: c.id });
  });

  SPEAKING_SUB_LESSONS.forEach((s, idx) => {
    const isEnPractice = s.id === "sp-3";
    const title = `${idx + 1}. ${te ? s.teTitle : s.title}`;
    const sentences = (s.practiceSentences || []).map((p) => (te ? (isEnPractice ? `${p.en} ${p.te}` : p.te) : p.en)).join(" ");
    const body = `${te ? s.teExplanation : s.enExplanation} ${sentences} ${te ? s.exercise.te : s.exercise.en}`;
    items.push({ group: "sublessons", typeLabel: t("ssTypeSubLesson"), title, snippet: body, page: "speaking-skills", speakingSubId: s.id });
  });

  COMM_SUB_LESSONS.forEach((s, idx) => {
    const title = `${idx + 1}. ${te ? s.teTitle : s.title}`;
    const dlg = (s.dialogue || []).map((d) => (te ? d.te : d.en)).join(" ");
    const body = `${te ? s.teExplanation : s.enExplanation} ${dlg} ${te ? s.exercise.te : s.exercise.en}`;
    items.push({ group: "sublessons", typeLabel: t("ssTypeSubLesson"), title, snippet: body, page: "communication-skills", commSubId: s.id });
  });

  DAILY_SCENARIOS.forEach((sc) => {
    const title = te ? sc.teTitle : sc.title;
    const body = sc.turns.map((d) => `${localizeSpeaker(d.speaker)}: ${te ? d.te : d.en}`).join(" ");
    items.push({ group: "conv_ex", typeLabel: t("ssTypeDialogue"), title, snippet: body, page: "communication-skills", scenarioId: sc.id });
  });

  DAILY_CHALLENGES.forEach((ch) => {
    const title = te ? ch.teTitle : ch.title;
    const body = `${te ? ch.situation.te : ch.situation.en} ${te ? ch.explanation.te : ch.explanation.en}`;
    items.push({ group: "conv_ex", typeLabel: t("ssTypeChallenge"), title, snippet: body, page: "daily-challenge" });
  });

  QUOTE_GALLERY.forEach((q) => {
    items.push({ group: "quotes", typeLabel: t("ssTypeQuote"), title: localizeCategory(q.category), snippet: te ? q.te : q.en, page: "quote-gallery" });
  });

  AFFIRMATIONS.forEach((a) => {
    items.push({ group: "quotes", typeLabel: t("ssTypeAffirmation"), title: t("dashAffirmationsTitle"), snippet: te ? a.te : a.en, page: "dashboard" });
  });

  (appState.journalEntries || []).forEach((j) => {
    items.push({ group: "notes", typeLabel: t("ssTypeJournal"), title: j.title, snippet: j.body, page: "journal" });
  });

  (appState.learningGoals || []).forEach((g) => {
    items.push({ group: "notes", typeLabel: t("ssTypeGoal"), title: t("navGoals"), snippet: getLocalizedDefaultText(g.id, g.text), page: "goals" });
  });

  (appState.revisionNotes || []).forEach((n) => {
    const ch = CHAPTERS.find((c) => c.id === n.chapterId);
    items.push({ group: "notes", typeLabel: t("ssTypeNote"), title: ch ? (te ? ch.teTitle : ch.title) : t("navRevisionCenter"), snippet: n.text, page: "revision-center" });
  });

  return items;
}

function renderSmartSearchView() {
  const q = String(currentSearchQuery || "").trim();
  const qLower = q.toLowerCase();
  const corpus = q ? buildSearchCorpus() : [];
  const filtered = corpus.filter((item) => {
    const matchGroup = selectedSearchType === "all" || item.group === selectedSearchType;
    const matchQuery = item.title.toLowerCase().includes(qLower) || item.snippet.toLowerCase().includes(qLower);
    return matchGroup && matchQuery;
  });

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("ssTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("ssSub"))}</p>
          </div>
        </div>

        <form id="smart-search-form" style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-bottom:0.85rem;">
          <input
            id="smart-search-input"
            class="input"
            type="search"
            style="flex:1;min-width:min(220px,100%);"
            placeholder="${escapeHtml(t("ssInputPh"))}"
            value="${escapeHtml(q)}"
          />
          <button class="btn btn-primary" type="submit">${escapeHtml(t("ssBtn"))}</button>
        </form>

        <div class="sublesson-tabs" style="margin-bottom:0;">
          ${[
            { id: "all", label: t("ssAllFilter") },
            { id: "chapters", label: t("ssChFilter") },
            { id: "sublessons", label: t("ssSubFilter") },
            { id: "conv_ex", label: t("ssConvExFilter") },
            { id: "quotes", label: t("ssQuotesFilter") },
            { id: "notes", label: t("ssNotesFilter") }
          ].map((tab) => `
            <button
              type="button"
              class="sublesson-tab ${selectedSearchType === tab.id ? "active" : ""}"
              data-search-filter="${tab.id}"
            >${escapeHtml(tab.label)}</button>
          `).join("")}
        </div>
      </section>

      ${!q ? `
        <div class="empty-state"><p>${escapeHtml(t("ssPromptEmpty"))}</p></div>
      ` : filtered.length === 0 ? `
        <div class="empty-state"><p>${escapeHtml(t("ssNoResults", { query: q }))}</p></div>
      ` : `
        <section class="card">
          <div class="card-header">
            <h3 class="card-title">${escapeHtml(t("ssResultCount", { count: filtered.length, query: q }))}</h3>
          </div>
          <div class="stack-md">
            ${filtered.slice(0, 35).map((item, idx) => {
              const snippetTrim = item.snippet.length > 220 ? item.snippet.slice(0, 220) + "..." : item.snippet;
              return `
                <article class="entry-card">
                  <div class="entry-card-top">
                    <div>
                      <span class="pill pill-accent" style="margin-bottom:0.25rem;">${escapeHtml(item.typeLabel)}</span>
                      <h4 style="margin:0;font-size:1rem;">${highlightSearchMatch(item.title, q)}</h4>
                    </div>
                    <button
                      type="button"
                      class="btn btn-primary btn-sm"
                      data-search-go="${idx}"
                      data-go-page="${escapeHtml(item.page)}"
                      data-go-sp="${escapeHtml(item.speakingSubId || "")}"
                      data-go-cm="${escapeHtml(item.commSubId || "")}"
                      data-go-sc="${escapeHtml(item.scenarioId || "")}"
                    >${escapeHtml(t("ssOpenBtn"))}</button>
                  </div>
                  <p style="margin:0.3rem 0 0;font-size:0.9rem;">${highlightSearchMatch(snippetTrim, q)}</p>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      `}
    </div>
  `;
}

function renderRelaxationCenterView() {
  const te = isTe();
  const script = GUIDED_MINDFULNESS_SCRIPTS[selectedGuidedIndex % GUIDED_MINDFULNESS_SCRIPTS.length];
  const steps = te ? script.teSteps : script.enSteps;
  const volPct = Math.round(activeAmbientVolume * 100);

  return `
    <div class="stack-lg view-animate">
      <section class="card" style="background:var(--gradient-card);">
        <div class="card-header" style="margin-bottom:0.35rem;">
          <div>
            <h3 class="card-title">${escapeHtml(t("rxTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("rxSub"))}</p>
          </div>
        </div>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">${escapeHtml(t("rxNotice"))}</p>
      </section>

      <!-- Reuse shared Breathing & Grounding widgets seamlessly -->
      ${renderMindfulnessTools()}

      <!-- Ambient Soundscapes & Quick Reset Activities -->
      <section class="grid-2 reveal-on-scroll">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("rxSoundTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("rxSoundSub"))}</p>
            </div>
            <button id="ambient-stop-btn" class="btn btn-outline btn-sm" type="button" ${!activeAmbientType ? "disabled" : ""}>${escapeHtml(t("rxSoundStopBtn"))}</button>
          </div>

          <div class="ambient-grid" style="margin-bottom:0.9rem;">
            <button type="button" class="ambient-card-btn ${activeAmbientType === "rain" ? "active" : ""}" data-ambient-sound="rain" aria-pressed="${activeAmbientType === "rain" ? "true" : "false"}">
              <span style="font-size:1.35rem;">🌧️</span>
              <strong>${escapeHtml(t("rxSoundRain"))}</strong>
              <small style="color:var(--text-muted);">${escapeHtml(t("rxSoundRainSub"))}</small>
            </button>
            <button type="button" class="ambient-card-btn ${activeAmbientType === "ocean" ? "active" : ""}" data-ambient-sound="ocean" aria-pressed="${activeAmbientType === "ocean" ? "true" : "false"}">
              <span style="font-size:1.35rem;">🌊</span>
              <strong>${escapeHtml(t("rxSoundOcean"))}</strong>
              <small style="color:var(--text-muted);">${escapeHtml(t("rxSoundOceanSub"))}</small>
            </button>
            <button type="button" class="ambient-card-btn ${activeAmbientType === "bowl" ? "active" : ""}" data-ambient-sound="bowl" aria-pressed="${activeAmbientType === "bowl" ? "true" : "false"}">
              <span style="font-size:1.35rem;">🔔</span>
              <strong>${escapeHtml(t("rxSoundBowl"))}</strong>
              <small style="color:var(--text-muted);">${escapeHtml(t("rxSoundBowlSub"))}</small>
            </button>
          </div>

          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <label for="ambient-vol-slider" style="font-size:0.86rem;font-weight:600;">${escapeHtml(t("rxSoundVolLabel"))}: <span id="ambient-vol-val">${volPct}%</span></label>
            <input id="ambient-vol-slider" type="range" min="5" max="80" step="5" value="${volPct}" style="flex:1;accent-color:var(--teal);" />
          </div>
          <p id="ambient-status-text" style="margin:0.55rem 0 0;font-size:0.85rem;color:var(--teal);font-weight:600;"></p>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${escapeHtml(t("rxActTitle"))}</h3>
              <p class="card-subtitle">${escapeHtml(t("rxActSub"))}</p>
            </div>
          </div>

          <div class="stack-md">
            <div class="entry-card">
              <div class="entry-card-top">
                <strong>👁️ ${escapeHtml(t("rxEyeTitle"))}</strong>
                <button id="eye-rest-start-btn" class="btn btn-teal btn-sm" type="button">${escapeHtml(t("rxEyeStartBtn"))}</button>
              </div>
              <p style="margin:0.25rem 0;font-size:0.86rem;">${escapeHtml(t("rxEyeDesc"))}</p>
              <span id="eye-rest-status" style="font-size:0.84rem;color:var(--accent);font-weight:600;">${escapeHtml(t("rxEyeReady"))}</span>
            </div>

            <div class="entry-card">
              <strong>🧘 ${escapeHtml(t("rxStretchTitle"))}</strong>
              <ul class="lesson-list" style="margin-top:0.35rem;font-size:0.86rem;">
                <li>${escapeHtml(t("rxStretch1"))}</li>
                <li>${escapeHtml(t("rxStretch2"))}</li>
                <li>${escapeHtml(t("rxStretch3"))}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <!-- Gentle Guided Mindfulness Script -->
      <section class="card reveal-on-scroll">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t("rxGuidedTitle"))}</h3>
            <p class="card-subtitle">${escapeHtml(t("rxGuidedSub"))}</p>
          </div>
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            ${GUIDED_MINDFULNESS_SCRIPTS.map((sc, i) => `
              <button type="button" class="btn btn-sm ${i === (selectedGuidedIndex % GUIDED_MINDFULNESS_SCRIPTS.length) ? "btn-primary" : "btn-outline"}" data-guided-idx="${i}">
                ${escapeHtml(te ? sc.teTitle : sc.enTitle)}
              </button>
            `).join("")}
            <button class="btn btn-soft btn-sm" type="button" id="guided-speak-btn">${escapeHtml(t("rxGuidedPlayBtn"))}</button>
          </div>
        </div>

        <ol class="challenge-steps">
          ${steps.map((line, i) => `
            <li class="challenge-step-item">
              <span class="challenge-step-num">${i + 1}</span>
              <p style="margin:0;color:var(--text-primary);">${escapeHtml(line)}</p>
            </li>
          `).join("")}
        </ol>
      </section>

      ${renderAngerPauseTool()}
    </div>
  `;
}

function openCertificateModal(scope = "full") {
  const modal = document.getElementById("certificate-modal");
  if (!modal) return;
  const te = isTe();
  const setText = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  setText("cert-eyebrow", t("certEyebrow"));
  setText("certificate-modal-heading", t("certTitle"));
  setText("cert-presented-to", t("certPresentedTo"));
  setText("cert-learner-name", appState.userName || DEFAULT_STATE.userName);
  setText("cert-date-label", t("certDateLabel"));
  setText("cert-date-value", new Date().toLocaleDateString(te ? "te-IN" : "en-US", { month: "short", day: "numeric", year: "numeric" }));
  setText("cert-progress-label", t("certProgressLabel"));
  setText("cert-disclaimer", t("certDisclaimer"));

  const stage = ROADMAP_STAGES.find((s) => s.id === scope);
  if (stage) {
    const done = stage.chapterIds.filter((id) => appState.completedChapters.includes(id)).length;
    setText("cert-achievement-desc", t("certDescStage", { stageTitle: t(stage.certTitleKey), done, total: stage.chapterIds.length }));
    setText("cert-progress-value", `${done} / ${stage.chapterIds.length}`);
  } else if (scope === "full" && appState.completedChapters.length >= CHAPTERS.length) {
    setText("cert-achievement-desc", t("certDescFull"));
    setText("cert-progress-value", `${CHAPTERS.length} / ${CHAPTERS.length}`);
  } else {
    setText("cert-achievement-desc", t("certDescProgress", { done: appState.completedChapters.length, total: CHAPTERS.length }));
    setText("cert-progress-value", `${appState.completedChapters.length} / ${CHAPTERS.length}`);
  }

  modal.classList.remove("hidden");
}

/* ---------- 7. Event Binders & Interactive Tools ---------- */

function bindDashboardEvents() {
  document.getElementById("dash-mindfulness-btn")?.addEventListener("click", () => {
    navigateTo("mindfulness", { scrollTo: "breathing-tool-section" });
  });

  document.getElementById("dash-journal-btn")?.addEventListener("click", () => {
    navigateTo("journal");
  });

  document.getElementById("dash-anger-pause-btn")?.addEventListener("click", () => {
    navigateTo("anger", { scrollTo: "anger-pause-section" });
  });

  document.getElementById("dash-print-summary-btn")?.addEventListener("click", () => {
    navigateTo("growth-journey");
    setTimeout(() => window.print(), 180);
  });

  document.getElementById("dismiss-reminder-btn")?.addEventListener("click", () => {
    appState.reminderPrefs.dismissedDate = new Date().toISOString().slice(0, 10);
    saveState();
    navigateTo("dashboard");
  });

  document.getElementById("next-quote-btn")?.addEventListener("click", () => {
    currentQuoteIndex = (currentQuoteIndex + 1) % QUOTES.length;
    navigateTo("dashboard");
  });

  document.getElementById("new-affirmation-btn")?.addEventListener("click", () => {
    currentAffirmationIndex = (currentAffirmationIndex + 1) % AFFIRMATIONS.length;
    navigateTo("dashboard");
  });

  // Jump buttons inside Dashboard
  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });

  // Daily Learning Goals
  document.getElementById("add-goal-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("new-goal-input");
    const text = input.value.trim();
    if (!text) return;
    appState.learningGoals.unshift(normalizeGoalItem({
      id: "goal-" + Date.now(),
      text,
      timeframe: "daily",
      progress: 0,
      done: false,
      createdAt: new Date().toISOString()
    }));
    saveState();
    navigateTo("dashboard");
    showToast(t("toastGoalAdded"));
  });

  document.querySelectorAll("[data-toggle-goal]").forEach((box) => {
    box.addEventListener("change", () => {
      const goal = appState.learningGoals.find((g) => g.id === box.dataset.toggleGoal);
      if (goal) {
        goal.done = box.checked;
        goal.progress = goal.done ? 100 : Math.min(goal.progress || 0, 80);
        goal.completedAt = goal.done ? new Date().toISOString() : "";
        saveState();
        navigateTo("dashboard");
      }
    });
  });

  document.querySelectorAll("[data-delete-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteGoal;
      openConfirmModal(t("confirmDelGoalTitle"), t("confirmDelGoalMsg"), () => {
        appState.learningGoals = appState.learningGoals.filter((g) => g.id !== id);
        saveState();
        navigateTo("dashboard");
        showToast(t("toastGoalDeleted"));
      });
    });
  });

  // Daily Tasks
  document.getElementById("add-task-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("new-task-input");
    const text = input.value.trim();
    if (!text) return;
    appState.dailyTasks.push({ id: "task-" + Date.now(), text, done: false });
    saveState();
    navigateTo("dashboard");
    showToast(t("toastTaskAdded"));
  });

  document.querySelectorAll("[data-toggle-task]").forEach((box) => {
    box.addEventListener("change", () => {
      const task = appState.dailyTasks.find((taskItem) => taskItem.id === box.dataset.toggleTask);
      if (task) {
        task.done = box.checked;
        saveState();
        navigateTo("dashboard");
      }
    });
  });

  document.querySelectorAll("[data-delete-task]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteTask;
      openConfirmModal(t("confirmDelTaskTitle"), t("confirmDelTaskMsg"), () => {
        appState.dailyTasks = appState.dailyTasks.filter((taskItem) => taskItem.id !== id);
        saveState();
        navigateTo("dashboard");
        showToast(t("toastTaskDeleted"));
      });
    });
  });

  document.getElementById("reset-daily-tasks-btn")?.addEventListener("click", () => {
    appState.dailyTasks.forEach((taskItem) => (taskItem.done = false));
    saveState();
    navigateTo("dashboard");
    showToast(t("toastResetTasksDone"));
  });
}

function bindChapterEvents(chapter) {
  const chTitle = isTe() ? chapter.teTitle : chapter.title;

  document.getElementById("toggle-favorite-chapter-btn")?.addEventListener("click", () => {
    const idx = appState.favoriteChapters.indexOf(chapter.id);
    if (idx === -1) {
      appState.favoriteChapters.push(chapter.id);
      showToast(t("chFavAddedTitle", { title: chTitle }));
    } else {
      appState.favoriteChapters.splice(idx, 1);
      showToast(t("chFavRemovedTitle", { title: chTitle }));
    }
    saveState();
    navigateTo(chapter.id);
  });

  document.getElementById("toggle-chapter-complete-btn")?.addEventListener("click", () => {
    const beforeBadges = getUnlockedAchievements().length;
    const idx = appState.completedChapters.indexOf(chapter.id);
    if (idx === -1) {
      appState.completedChapters.push(chapter.id);
      appState.completionDates[chapter.id] = new Date().toISOString();
      justCompletedChapterId = chapter.id;
      const afterBadges = getUnlockedAchievements().length;
      if (afterBadges > beforeBadges) {
        showToast(t("chDoneBadgeTitle", { title: chTitle }));
      } else {
        showToast(t("chDoneTitle", { title: chTitle }));
      }
    } else {
      appState.completedChapters.splice(idx, 1);
      delete appState.completionDates[chapter.id];
      showToast(t("chUndoneTitle", { title: chTitle }));
    }
    saveState();
    updateProgressUI();
    navigateTo(chapter.id);
  });

  const openReflectionInJournal = () => {
    const prompts = isTe() ? chapter.reflectionQuestions.te : chapter.reflectionQuestions.en;
    const prefill = t("chReflectPrefill", {
      title: chTitle,
      prompts: prompts.join("\n- ")
    });
    navigateTo("journal", { prefillPrompt: prefill });
  };

  document.getElementById("chapter-journal-btn")?.addEventListener("click", openReflectionInJournal);
  document.getElementById("chapter-reflection-save-btn")?.addEventListener("click", openReflectionInJournal);

  const bindTechSectionEvents = () => {
    document.getElementById("toggle-all-techs-btn")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const expand = btn.dataset.expanded !== "1";
      document.querySelectorAll("#chapter-tech-list .tech-card").forEach((det) => {
        if (expand) det.setAttribute("open", "");
        else det.removeAttribute("open");
      });
      btn.dataset.expanded = expand ? "1" : "0";
      btn.textContent = expand ? t("techCollapseAll") : t("techExpandAll");
    });

    document.querySelectorAll("[data-toggle-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.toggleTech;
        if (!Array.isArray(appState.completedTechniques)) appState.completedTechniques = [];
        const idx = appState.completedTechniques.indexOf(key);
        if (idx === -1) {
          appState.completedTechniques.push(key);
          showToast(t("toastTechDone"));
        } else {
          appState.completedTechniques.splice(idx, 1);
          showToast(t("toastTechUnmark"));
        }
        saveState();

        const techSec = document.getElementById("chapter-tech-section");
        if (techSec) {
          const openIndices = Array.from(document.querySelectorAll("#chapter-tech-list .tech-card[open]"))
            .map((el) => Number(el.dataset.techIdx))
            .filter((n) => !Number.isNaN(n));
          const allExpanded = document.getElementById("toggle-all-techs-btn")?.dataset.expanded === "1";
          techSec.innerHTML = renderPracticalTechniques(chapter, openIndices, allExpanded);
          bindTechSectionEvents();
        }
      });
    });
  };
  bindTechSectionEvents();

  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });

  if (chapter.interactiveTool === "mindfulness-tools") {
    bindBreathingTool();
    bindGroundingTool();
  } else if (chapter.interactiveTool === "anger-pause") {
    bindAngerPauseTool();
  } else if (chapter.interactiveTool === "transformation-plan") {
    bindTransformationPlanEvents();
  } else if (chapter.interactiveTool === "speaking-studio") {
    bindSpeakingStudioEvents();
  } else if (chapter.interactiveTool === "communication-studio") {
    bindCommunicationStudioEvents();
  } else {
    bindChapterExercise(chapter.id);
  }
}

function bindChapterExercise(chapterId) {
  const resultBox = document.getElementById("chapter-exercise-result");

  if (chapterId === "overthinking") {
    const labelKeys = {
      "over-1": "exOverC1Val",
      "over-2": "exOverC2Val",
      "over-3": "exOverC3Val",
      "over-4": "exOverC4Val"
    };
    const fbKeys = {
      "over-1": "exOverFb1",
      "over-2": "exOverFb2",
      "over-3": "exOverFb3",
      "over-4": "exOverFb4"
    };
    document.querySelectorAll("[data-exercise-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.exerciseChoice;
        resultBox.style.display = "block";
        resultBox.innerHTML = `<strong>${escapeHtml(t(labelKeys[key] || key))}</strong><p style="margin:0.3rem 0 0;font-size:0.9rem;">${escapeHtml(t(fbKeys[key] || ""))}</p>`;
      });
    });
  } else if (chapterId === "fear") {
    document.getElementById("fear-step-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const challenge = document.getElementById("fear-challenge-input").value.trim();
      const step = document.getElementById("fear-tiny-input").value.trim();
      if (!challenge || !step) return;
      appState.journalEntries.unshift({
        id: "j-" + Date.now(),
        category: "Learning Experience",
        title: `${t("exFearPrefix")} ${challenge}`,
        body: t("exFearBody", { challenge, step }),
        createdAt: new Date().toISOString()
      });
      saveState();
      e.target.reset();
      showToast(t("toastSavedToJournal"));
    });
  } else if (chapterId === "negative-thinking") {
    const reframeKeys = {
      mistake: "exNegReframe1",
      behind: "exNegReframe2",
      fail: "exNegReframe3"
    };
    document.querySelectorAll("[data-reframe-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resultBox.style.display = "block";
        resultBox.innerHTML = `<strong>${escapeHtml(t("exNegPerspective"))}</strong><p style="margin:0.3rem 0 0;font-size:0.9rem;">${escapeHtml(t(reframeKeys[btn.dataset.reframeKey] || ""))}</p>`;
      });
    });
  } else if (chapterId === "stress") {
    const checks = document.querySelectorAll(".stress-reset-check");
    const msg = document.getElementById("stress-reset-msg");
    checks.forEach((c) => {
      c.addEventListener("change", () => {
        c.closest(".check-row")?.classList.toggle("done", c.checked);
        const done = Array.from(checks).filter((x) => x.checked).length;
        msg.textContent = done === checks.length
          ? t("exStressDoneAll")
          : t("exStressProgress", { done, total: checks.length });
      });
    });
  } else if (chapterId === "confidence") {
    document.getElementById("confidence-win-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const win = document.getElementById("confidence-win-input").value.trim();
      if (!win) return;
      appState.journalEntries.unshift({
        id: "j-" + Date.now(),
        category: "Gratitude",
        title: t("exConfWinTitle"),
        body: win,
        createdAt: new Date().toISOString()
      });
      saveState();
      e.target.reset();
      showToast(t("toastSavedToJournal"));
    });
  } else if (chapterId === "emotional-intelligence") {
    const replyKeys = {
      fix: "exEqFix",
      empathy: "exEqEmpathy",
      compare: "exEqCompare"
    };
    document.querySelectorAll("[data-eq-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resultBox.style.display = "block";
        resultBox.innerHTML = `<p style="margin:0;font-size:0.9rem;">${escapeHtml(t(replyKeys[btn.dataset.eqChoice] || ""))}</p>`;
      });
    });
  } else if (chapterId === "discipline") {
    const select = document.getElementById("focus-duration-select");
    const display = document.getElementById("focus-timer-display");
    const status = document.getElementById("focus-timer-status");
    const startBtn = document.getElementById("focus-start-btn");
    const stopBtn = document.getElementById("focus-stop-btn");
    if (!select || !display || !startBtn || !stopBtn) return;

    let remaining = Number(select.value);
    const renderTime = () => {
      const m = String(Math.floor(remaining / 60)).padStart(2, "0");
      const s = String(remaining % 60).padStart(2, "0");
      display.textContent = `${m}:${s}`;
    };
    const reset = () => {
      clearInterval(focusTimerInterval);
      focusTimerInterval = null;
      remaining = Number(select.value);
      renderTime();
      status.textContent = t("exDiscReadyStatus");
      startBtn.disabled = false;
      stopBtn.disabled = true;
      select.disabled = false;
    };

    select.addEventListener("change", reset);
    startBtn.addEventListener("click", () => {
      if (focusTimerInterval) return;
      remaining = Number(select.value);
      renderTime();
      status.textContent = t("exDiscActive");
      startBtn.disabled = true;
      stopBtn.disabled = false;
      select.disabled = true;

      focusTimerInterval = setInterval(() => {
        remaining -= 1;
        renderTime();
        if (remaining <= 0) {
          clearInterval(focusTimerInterval);
          focusTimerInterval = null;
          status.textContent = t("exDiscDone");
          startBtn.disabled = false;
          stopBtn.disabled = true;
          select.disabled = false;
          showToast(t("exDiscToastDone"));
        }
      }, 1000);
    });
    stopBtn.addEventListener("click", reset);
  } else if (chapterId === "social-skills") {
    const choiceKeys = {
      share: "exSocialShare",
      boundary: "exSocialBoundary",
      rude: "exSocialRude"
    };
    document.querySelectorAll("[data-social-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resultBox.style.display = "block";
        resultBox.innerHTML = `<p style="margin:0;font-size:0.9rem;">${escapeHtml(t(choiceKeys[btn.dataset.socialChoice] || ""))}</p>`;
      });
    });
  } else if (chapterId === "listening-skills") {
    const switchKeys = {
      interrupt: "exListenInt",
      disagree: "exListenDis",
      unclear: "exListenUnc"
    };
    document.querySelectorAll("[data-listen-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        resultBox.style.display = "block";
        resultBox.innerHTML = `<p style="margin:0;font-size:0.9rem;">${escapeHtml(t(switchKeys[btn.dataset.listenKey] || ""))}</p>`;
      });
    });
  } else if (chapterId === "body-language") {
    const checks = document.querySelectorAll(".body-lang-check");
    const msg = document.getElementById("body-lang-msg");
    checks.forEach((c) => {
      c.addEventListener("change", () => {
        c.closest(".check-row")?.classList.toggle("done", c.checked);
        const done = Array.from(checks).filter((x) => x.checked).length;
        msg.textContent = done === checks.length
          ? t("exBodyDoneAll")
          : t("exBodyProgress", { done, total: checks.length });
      });
    });
  } else if (chapterId === "leadership-decision-making") {
    document.getElementById("leadership-decision-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const decision = document.getElementById("lead-decision-input").value.trim();
      const step = document.getElementById("lead-step-input").value.trim();
      if (!decision || !step) return;
      appState.journalEntries.unshift({
        id: "j-" + Date.now(),
        category: "Learning Experience",
        title: `${t("exLeadTitlePrefix")} ${decision}`,
        body: t("exLeadBody", { decision, step }),
        createdAt: new Date().toISOString()
      });
      saveState();
      e.target.reset();
      showToast(t("toastSavedToJournal"));
    });
  }
}

function bindQuoteGalleryEvents() {
  let currentCat = document.querySelector("[data-quote-cat].btn-primary")?.dataset.quoteCat || "All";
  let onlyFavs = document.getElementById("quote-only-favs-btn")?.dataset.onlyFavs === "1";

  document.querySelectorAll("[data-quote-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentCat = btn.dataset.quoteCat;
      navigateTo("quote-gallery", { category: currentCat, onlyFavs });
    });
  });

  document.getElementById("quote-only-favs-btn")?.addEventListener("click", () => {
    onlyFavs = !onlyFavs;
    navigateTo("quote-gallery", { category: currentCat, onlyFavs });
  });

  document.querySelectorAll("[data-toggle-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleQuote;
      const idx = appState.favoriteQuotes.indexOf(id);
      if (idx === -1) {
        appState.favoriteQuotes.push(id);
        showToast(t("toastQuoteFavAdded"));
      } else {
        appState.favoriteQuotes.splice(idx, 1);
        showToast(t("toastQuoteFavRemoved"));
      }
      saveState();
      navigateTo("quote-gallery", { category: currentCat, onlyFavs });
    });
  });
}

function bindDailyChallengeEvents() {
  document.getElementById("complete-challenge-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const todayKey = getTodayDateKey();
    if (isChallengeCompletedOnDate(todayKey)) {
      showToast(t("toastChallengeAlreadyDone"));
      return;
    }

    const challenge = getDailyChallengeForDate(todayKey);
    const note = (document.getElementById("challenge-note-input")?.value || "").trim();
    const beforeBadges = getUnlockedAchievements().length;

    appState.dailyChallenges.history.unshift({
      dateKey: todayKey,
      challengeId: challenge.id,
      category: challenge.category,
      title: challenge.title,
      note,
      completedAt: new Date().toISOString()
    });
    saveState();

    const afterBadges = getUnlockedAchievements().length;
    if (afterBadges > beforeBadges) {
      showToast(`${t("toastChallengeCompleteFallback")} ${t("toastBadgeUnlocked")}`);
    } else {
      showToast(t("toastChallengeCompleteFallback"));
    }
    navigateTo("daily-challenge");
  });
}

/**
 * Future recorded audio files map (ready for MP3/OGG paths per chapter & language).
 * Example: { overthinking: { te: "audio/overthinking-te.mp3", en: "audio/overthinking-en.mp3" } }
 */
const RECORDED_AUDIO_FILES = {};

function bindAudioLessonsEvents() {
  const langSelect = document.getElementById("audio-lang-select");
  const speedSelect = document.getElementById("audio-speed-select");
  const voiceStatusEl = document.getElementById("audio-voice-status");
  const statusLabelEl = document.getElementById("audio-status-label");
  const progressPctEl = document.getElementById("audio-progress-pct");
  const progressFillEl = document.getElementById("audio-progress-fill");
  const playBtn = document.getElementById("audio-play-btn");
  const pauseBtn = document.getElementById("audio-pause-btn");
  const resumeBtn = document.getElementById("audio-resume-btn");
  const stopBtn = document.getElementById("audio-stop-btn");
  const segmentEls = Array.from(document.querySelectorAll(".audio-segment"));

  const chapter = CHAPTERS.find((c) => c.id === selectedAudioChapterId) || CHAPTERS[0];
  const segments = buildAudioLessonSegments(chapter, selectedAudioLang, selectedAudioSubLessonId);
  const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";

  let currentSegmentIdx = 0;
  let isPlaying = false;
  let isPaused = false;
  let cancelledManually = false;
  let activeVoice = null;
  let activeHtmlAudio = null;

  const updateProgress = (pct, labelText) => {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    if (progressFillEl) progressFillEl.style.width = `${clamped}%`;
    if (progressPctEl) progressPctEl.textContent = `${clamped}%`;
    if (statusLabelEl && labelText) statusLabelEl.textContent = labelText;
  };

  const highlightSegment = (idx) => {
    segmentEls.forEach((el, i) => {
      const active = i === idx && (isPlaying || isPaused);
      el.classList.toggle("speaking", active);
      if (active) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  };

  const syncButtons = (canPlay) => {
    if (!playBtn || !pauseBtn || !resumeBtn || !stopBtn) return;
    playBtn.disabled = !canPlay || isPlaying || isPaused;
    pauseBtn.disabled = !isPlaying || isPaused;
    resumeBtn.disabled = !isPaused;
    stopBtn.disabled = !isPlaying && !isPaused;
  };

  const checkAvailableVoices = () => {
    const recordedSrc = RECORDED_AUDIO_FILES[chapter.id] && RECORDED_AUDIO_FILES[chapter.id][selectedAudioLang];
    if (recordedSrc) {
      activeVoice = { type: "recorded", src: recordedSrc };
      if (voiceStatusEl) {
        voiceStatusEl.className = "audio-voice-notice ok";
        voiceStatusEl.textContent = t("auReadyFallback", { lang: selectedAudioLang });
      }
      syncButtons(true);
      return true;
    }

    if (!speechSupported) {
      if (voiceStatusEl) {
        voiceStatusEl.className = "audio-voice-notice error";
        voiceStatusEl.textContent = t("auUnsupported");
      }
      syncButtons(false);
      return false;
    }

    const voices = window.speechSynthesis.getVoices() || [];
    const teVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("te"));
    const enVoice =
      voices.find((v) => v.lang && v.lang.toLowerCase() === "en-in") ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en"));

    if (selectedAudioLang === "te") {
      if (teVoice) {
        activeVoice = teVoice;
        if (voiceStatusEl) {
          voiceStatusEl.className = "audio-voice-notice ok";
          voiceStatusEl.textContent = t("auReadyTe", { name: `${teVoice.name} (${teVoice.lang})` });
        }
        syncButtons(true);
        return true;
      }
      activeVoice = null;
      if (voiceStatusEl) {
        voiceStatusEl.className = "audio-voice-notice warn";
        voiceStatusEl.textContent = t("auTeUnavailableNotice");
      }
      updateProgress(0, t("auTeUnavailableShort"));
      syncButtons(false);
      return false;
    }

    // English mode
    if (enVoice || voices.length > 0) {
      activeVoice = enVoice || voices[0];
      if (voiceStatusEl) {
        voiceStatusEl.className = "audio-voice-notice ok";
        voiceStatusEl.textContent = t("auReadyEn", { name: `${activeVoice.name} (${activeVoice.lang})` });
      }
      syncButtons(true);
      return true;
    }

    activeVoice = null;
    if (voiceStatusEl) {
      voiceStatusEl.className = "audio-voice-notice warn";
      voiceStatusEl.textContent = t("auNoVoicesNotice");
    }
    syncButtons(false);
    return false;
  };

  const stopPlayback = (silent = false) => {
    cancelledManually = true;
    isPlaying = false;
    isPaused = false;
    currentSegmentIdx = 0;

    if (activeHtmlAudio) {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
      activeHtmlAudio = null;
    }
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    highlightSegment(-1);
    if (!silent) {
      updateProgress(0, t("audioStoppedStatus"));
      checkAvailableVoices();
    }
  };

  const speakNextSegment = () => {
    if (!isPlaying || cancelledManually) return;
    if (currentSegmentIdx >= segments.length) {
      isPlaying = false;
      isPaused = false;
      highlightSegment(-1);
      updateProgress(100, t("audioCompletedStatus"));
      syncButtons(true);
      showToast(t("toastAudioAllDone"));
      return;
    }

    const seg = segments[currentSegmentIdx];
    const utterance = new SpeechSynthesisUtterance(seg.text);
    if (activeVoice && activeVoice.lang) {
      utterance.voice = activeVoice;
      utterance.lang = activeVoice.lang;
    } else {
      utterance.lang = selectedAudioLang === "te" ? "te-IN" : "en-US";
    }
    utterance.rate = selectedAudioRate;

    highlightSegment(currentSegmentIdx);
    const basePct = (currentSegmentIdx / segments.length) * 100;
    const playingLabel = t("audioPlayingStatus", { idx: currentSegmentIdx + 1, total: segments.length, label: seg.label });
    updateProgress(basePct, playingLabel);

    utterance.onboundary = (event) => {
      if (typeof event.charIndex === "number" && seg.text.length > 0) {
        const segFraction = event.charIndex / seg.text.length;
        const pct = ((currentSegmentIdx + segFraction) / segments.length) * 100;
        updateProgress(pct, playingLabel);
      }
    };

    utterance.onend = () => {
      if (cancelledManually || !isPlaying) return;
      currentSegmentIdx += 1;
      speakNextSegment();
    };

    utterance.onerror = (event) => {
      if (cancelledManually || event.error === "canceled" || event.error === "interrupted") return;
      isPlaying = false;
      isPaused = false;
      highlightSegment(-1);
      updateProgress(0, t("auFailedStatus"));
      syncButtons(checkAvailableVoices());
      if (voiceStatusEl) {
        voiceStatusEl.className = "audio-voice-notice error";
        voiceStatusEl.textContent = t("audioErrorNotice", { err: event.error || "speech error" });
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  // Cleanup hook when leaving Audio Lessons page
  const onVoicesChanged = () => checkAvailableVoices();
  if (speechSupported && typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", onVoicesChanged);
  }
  activeAudioCleanup = () => {
    stopPlayback(true);
    if (speechSupported && typeof window.speechSynthesis.removeEventListener === "function") {
      window.speechSynthesis.removeEventListener("voiceschanged", onVoicesChanged);
    }
  };

  checkAvailableVoices();
  setTimeout(checkAvailableVoices, 300);

  // Chapter & Sub-Lesson selection (sidebar list & dropdowns)
  document.querySelectorAll("[data-audio-chapter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedAudioChapterId = btn.dataset.audioChapter;
      selectedAudioSubLessonId = "full";
      navigateTo("audio-lessons");
    });
  });

  document.getElementById("audio-chapter-select")?.addEventListener("change", (e) => {
    selectedAudioChapterId = e.target.value;
    selectedAudioSubLessonId = "full";
    navigateTo("audio-lessons");
  });

  document.getElementById("audio-sublesson-select")?.addEventListener("change", (e) => {
    selectedAudioSubLessonId = e.target.value;
    navigateTo("audio-lessons");
  });

  // Language & speed selection
  langSelect?.addEventListener("change", () => {
    selectedAudioLang = langSelect.value;
    navigateTo("audio-lessons");
  });

  speedSelect?.addEventListener("change", () => {
    selectedAudioRate = Number(speedSelect.value) || 0.95;
    if (isPlaying || isPaused) {
      stopPlayback();
      showToast(t("auSpeedToast", { rate: selectedAudioRate }));
    }
  });

  // Play, Pause, Resume, Stop
  playBtn?.addEventListener("click", () => {
    const ok = checkAvailableVoices();
    if (!ok) {
      showToast(t("auNoCompatVoice"));
      return;
    }

    // Future recorded MP3/OGG playback path
    if (activeVoice && activeVoice.type === "recorded") {
      activeHtmlAudio = new Audio(activeVoice.src);
      activeHtmlAudio.playbackRate = selectedAudioRate;
      isPlaying = true;
      isPaused = false;
      syncButtons(true);
      activeHtmlAudio.ontimeupdate = () => {
        if (activeHtmlAudio && activeHtmlAudio.duration) {
          updateProgress((activeHtmlAudio.currentTime / activeHtmlAudio.duration) * 100, t("auPlayingRec"));
        }
      };
      activeHtmlAudio.onended = () => {
        isPlaying = false;
        isPaused = false;
        updateProgress(100, t("audioCompletedStatus"));
        syncButtons(true);
      };
      activeHtmlAudio.onerror = () => {
        stopPlayback();
        showToast(t("auRecordedErr"));
      };
      activeHtmlAudio.play().catch(() => {
        stopPlayback();
        showToast(t("auBlockedErr"));
      });
      return;
    }

    window.speechSynthesis.cancel();
    cancelledManually = false;
    isPlaying = true;
    isPaused = false;
    currentSegmentIdx = 0;
    syncButtons(true);
    speakNextSegment();
  });

  pauseBtn?.addEventListener("click", () => {
    if (!isPlaying || isPaused) return;
    if (activeHtmlAudio) {
      activeHtmlAudio.pause();
    } else if (speechSupported) {
      window.speechSynthesis.pause();
    }
    isPaused = true;
    isPlaying = false;
    updateProgress(Number(progressPctEl?.textContent?.replace("%", "") || 0), t("auPausedShort"));
    syncButtons(true);
  });

  resumeBtn?.addEventListener("click", () => {
    if (!isPaused) return;
    if (activeHtmlAudio) {
      activeHtmlAudio.play();
    } else if (speechSupported) {
      window.speechSynthesis.resume();
    }
    isPaused = false;
    isPlaying = true;
    updateProgress(Number(progressPctEl?.textContent?.replace("%", "") || 0), t("auResumedShort"));
    syncButtons(true);
  });

  stopBtn?.addEventListener("click", () => {
    stopPlayback();
    showToast(t("toastAudioStopped"));
  });
}

function bindGrowthJourneyEvents() {
  document.getElementById("print-summary-btn")?.addEventListener("click", () => {
    window.print();
  });

  document.getElementById("export-growth-summary-btn")?.addEventListener("click", () => {
    const te = isTe();
    const summaryPayload = {
      exportedAt: new Date().toISOString(),
      learner: appState.userName,
      firstUsedDate: appState.firstUsedDate,
      nextLearningGoal: appState.nextLearningGoal,
      completedChapters: appState.completedChapters,
      completedSubLessonsCount: (appState.completedSubLessons || []).length,
      daily5MinSpeakingDays: (appState.daily5MinSpeaking && appState.daily5MinSpeaking.completedDates ? appState.daily5MinSpeaking.completedDates.length : 0),
      unlockedBadges: getUnlockedAchievements().map((b) => (te ? b.teTitle : b.title)),
      dailyChallengesCompleted: (appState.dailyChallenges.history || []).length,
      journalEntriesCount: appState.journalEntries.length,
      moodEntriesCount: appState.moodEntries.length,
      weeklyReview: appState.transformationPlan.weeklyReview,
      personalReflectionNotes: appState.growthReflections
    };
    const blob = new Blob([JSON.stringify(summaryPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mind-mastery-growth-summary-${getTodayDateKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(t("toastBackupDone"));
  });

  document.getElementById("next-goal-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("next-goal-input").value.trim();
    if (!val) return;
    appState.nextLearningGoal = val;
    saveState();
    showToast(t("toastGoalUpdated"));
  });

  document.getElementById("growth-reflection-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("growth-reflection-input");
    const text = input.value.trim();
    if (!text) return;
    appState.growthReflections.unshift({
      id: "gr-" + Date.now(),
      text,
      createdAt: new Date().toISOString()
    });
    saveState();
    navigateTo("growth-journey");
    showToast(t("toastGrowthNoteSaved"));
  });

  document.querySelectorAll("[data-delete-growth-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteGrowthNote;
      openConfirmModal(t("confirmDelNoteTitle"), t("confirmDelNoteMsg"), () => {
        appState.growthReflections = appState.growthReflections.filter((r) => r.id !== id);
        saveState();
        navigateTo("growth-journey");
        showToast(t("toastGrowthNoteDeleted"));
      });
    });
  });

  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });

  document.querySelectorAll("[data-open-cert]").forEach((btn) => {
    btn.addEventListener("click", () => openCertificateModal(btn.dataset.openCert));
  });
}

function speakPracticeText(text, lang) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    showToast(t("toastSpeechUnsupported"));
    return;
  }
  const voices = window.speechSynthesis.getVoices() || [];
  if (lang === "te") {
    const teVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("te"));
    if (!teVoice) {
      showToast(t("auPracticeNoTeVoice"));
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = teVoice;
    u.lang = teVoice.lang;
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
    return;
  }
  const enVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("en")) || voices[0];
  if (!enVoice) {
    showToast(t("auPracticeNoEnVoice"));
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = enVoice;
  u.lang = enVoice.lang;
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

function bindSpeakingStudioEvents() {
  document.querySelectorAll("[data-speaking-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSpeakingSubId = btn.dataset.speakingSub;
      navigateTo("speaking-skills");
    });
  });

  document.getElementById("toggle-speaking-sub-done-btn")?.addEventListener("click", (e) => {
    const subId = e.currentTarget.dataset.subId;
    const beforeBadges = getUnlockedAchievements().length;
    const idx = appState.completedSubLessons.indexOf(subId);
    if (idx === -1) {
      appState.completedSubLessons.push(subId);
      const afterBadges = getUnlockedAchievements().length;
      showToast(afterBadges > beforeBadges ? `${t("toastSubDone")} ${t("toastBadgeUnlocked")}` : t("toastSubDone"));
    } else {
      appState.completedSubLessons.splice(idx, 1);
      showToast(t("toastSubUnmark"));
    }
    saveState();
    navigateTo("speaking-skills");
  });

  document.getElementById("speaking-open-audio-btn")?.addEventListener("click", () => {
    selectedAudioChapterId = "speaking-skills";
    selectedAudioSubLessonId = selectedSpeakingSubId;
    navigateTo("audio-lessons");
  });

  document.getElementById("speaking-sub-journal-btn")?.addEventListener("click", () => {
    const sub = SPEAKING_SUB_LESSONS.find((s) => s.id === selectedSpeakingSubId) || SPEAKING_SUB_LESSONS[0];
    const te = isTe();
    const prefill = t("subReflectPrefill", {
      title: te ? sub.teTitle : sub.title,
      prompts: (te ? sub.reflections.te : sub.reflections.en).join("\n- ")
    });
    navigateTo("journal", { prefillPrompt: prefill });
  });

  document.querySelectorAll("[data-speak-text]").forEach((btn) => {
    btn.addEventListener("click", () => speakPracticeText(btn.dataset.speakText, btn.dataset.speakLang));
  });

  // Self-Introduction Builder
  let generatedIntro = "";
  const saveIntroBtn = document.getElementById("intro-save-journal-btn");
  const resultBox = document.getElementById("chapter-exercise-result");
  document.getElementById("intro-builder-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("intro-name-input").value.trim();
    const role = document.getElementById("intro-role-input").value.trim();
    const interest = document.getElementById("intro-interest-input").value.trim();
    if (!name || !role || !interest) return;
    generatedIntro = t("spIntroTpl", { name, role, interest });
    resultBox.style.display = "block";
    resultBox.innerHTML = `<strong>${escapeHtml(t("spPracticeHeading"))}</strong><p style="margin:0.35rem 0 0;">${escapeHtml(generatedIntro)}</p>`;
    if (saveIntroBtn) saveIntroBtn.disabled = false;
  });

  saveIntroBtn?.addEventListener("click", () => {
    if (!generatedIntro) return;
    appState.journalEntries.unshift({
      id: "j-" + Date.now(),
      category: "Learning Experience",
      title: t("spIntroScriptTitle"),
      body: generatedIntro,
      createdAt: new Date().toISOString()
    });
    saveState();
    showToast(t("toastSavedToJournal"));
  });

  // Random Daily Speaking Topic Generator
  document.getElementById("new-speaking-topic-btn")?.addEventListener("click", () => {
    selectedDailyTopicIndex = (selectedDailyTopicIndex + 1) % SPEAKING_TOPICS.length;
    navigateTo("speaking-skills");
    showToast(t("toastTopicGenerated"));
  });

  // Daily 5-Minute Speaking Challenge Timer
  const displayEl = document.getElementById("speaking-5min-display");
  const statusEl = document.getElementById("speaking-5min-status");
  const startBtn = document.getElementById("speaking-5min-start-btn");
  const stopBtn = document.getElementById("speaking-5min-stop-btn");
  const completeBtn = document.getElementById("speaking-5min-complete-btn");

  let remainingSec = 300;
  const render5Min = () => {
    if (!displayEl) return;
    const m = String(Math.floor(remainingSec / 60)).padStart(2, "0");
    const s = String(remainingSec % 60).padStart(2, "0");
    displayEl.textContent = `${m}:${s}`;
  };

  startBtn?.addEventListener("click", () => {
    if (speakingChallengeInterval) return;
    remainingSec = 300;
    render5Min();
    startBtn.disabled = true;
    stopBtn.disabled = false;
    if (statusEl) statusEl.textContent = t("sp5MinRunning");

    speakingChallengeInterval = setInterval(() => {
      remainingSec -= 1;
      render5Min();
      if (remainingSec <= 0) {
        clearInterval(speakingChallengeInterval);
        speakingChallengeInterval = null;
        startBtn.disabled = false;
        stopBtn.disabled = true;
        if (statusEl) statusEl.textContent = t("sp5MinDoneMsg");
        showToast(t("sp5MinFinished"));
      }
    }, 1000);
  });

  stopBtn?.addEventListener("click", () => {
    clearInterval(speakingChallengeInterval);
    speakingChallengeInterval = null;
    remainingSec = 300;
    render5Min();
    startBtn.disabled = false;
    stopBtn.disabled = true;
    if (statusEl) statusEl.textContent = t("sp5MinStoppedMsg");
  });

  completeBtn?.addEventListener("click", () => {
    const todayKey = getTodayDateKey();
    if (!appState.daily5MinSpeaking) appState.daily5MinSpeaking = { completedDates: [], lastTopic: "" };
    if (!appState.daily5MinSpeaking.completedDates.includes(todayKey)) {
      appState.daily5MinSpeaking.completedDates.push(todayKey);
      const topicObj = SPEAKING_TOPICS[selectedDailyTopicIndex % SPEAKING_TOPICS.length];
      appState.daily5MinSpeaking.lastTopic = isTe() ? topicObj.te : topicObj.en;
      saveState();
      showToast(t("toast5MinDone"));
      navigateTo("speaking-skills");
    }
  });
}

function bindCommunicationStudioEvents() {
  document.querySelectorAll("[data-comm-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCommSubId = btn.dataset.commSub;
      navigateTo("communication-skills");
    });
  });

  document.getElementById("toggle-comm-sub-done-btn")?.addEventListener("click", (e) => {
    const subId = e.currentTarget.dataset.subId;
    const beforeBadges = getUnlockedAchievements().length;
    const idx = appState.completedSubLessons.indexOf(subId);
    if (idx === -1) {
      appState.completedSubLessons.push(subId);
      const afterBadges = getUnlockedAchievements().length;
      showToast(afterBadges > beforeBadges ? `${t("toastSubDone")} ${t("toastBadgeUnlocked")}` : t("toastSubDone"));
    } else {
      appState.completedSubLessons.splice(idx, 1);
      showToast(t("toastSubUnmark"));
    }
    saveState();
    navigateTo("communication-skills");
  });

  document.getElementById("comm-open-audio-btn")?.addEventListener("click", () => {
    selectedAudioChapterId = "communication-skills";
    selectedAudioSubLessonId = selectedCommSubId;
    navigateTo("audio-lessons");
  });

  document.getElementById("comm-sub-journal-btn")?.addEventListener("click", () => {
    const sub = COMM_SUB_LESSONS.find((s) => s.id === selectedCommSubId) || COMM_SUB_LESSONS[0];
    const te = isTe();
    const prefill = t("subReflectPrefill", {
      title: te ? sub.teTitle : sub.title,
      prompts: (te ? sub.reflections.te : sub.reflections.en).join("\n- ")
    });
    navigateTo("journal", { prefillPrompt: prefill });
  });

  document.querySelectorAll("[data-speak-text]").forEach((btn) => {
    btn.addEventListener("click", () => speakPracticeText(btn.dataset.speakText, btn.dataset.speakLang));
  });

  document.querySelectorAll("[data-daily-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedScenarioId = btn.dataset.dailyScenario;
      navigateTo("communication-skills");
    });
  });

  document.getElementById("interview-q-select")?.addEventListener("change", (e) => {
    selectedInterviewQId = e.target.value;
    navigateTo("communication-skills");
  });

  document.getElementById("interview-answer-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ans = document.getElementById("interview-user-answer").value.trim();
    if (!ans) return;
    const q = INTERVIEW_QUESTIONS.find((item) => item.id === selectedInterviewQId) || INTERVIEW_QUESTIONS[0];
    appState.journalEntries.unshift({
      id: "j-" + Date.now(),
      category: "Learning Experience",
      title: t("cmInterviewSavedTitle", { question: isTe() ? q.teQuestion : q.question }),
      body: ans,
      createdAt: new Date().toISOString()
    });
    saveState();
    e.target.reset();
    showToast(t("toastInterviewSaved"));
  });
}

function bindBreathingTool() {
  const startBtn = document.getElementById("breathing-start-btn");
  const stopBtn = document.getElementById("breathing-stop-btn");
  const paceSelect = document.getElementById("breathing-pace-select");
  const orb = document.getElementById("breathing-orb");
  const instr = document.getElementById("breathing-instruction");
  const cyclesEl = document.getElementById("breathing-cycles");

  if (!startBtn || !stopBtn || !orb || !instr) return;

  let cycles = 0;
  let phaseTimeout = null;
  let running = false;

  const stopBreathing = () => {
    running = false;
    clearTimeout(phaseTimeout);
    clearInterval(breathingInterval);
    breathingInterval = null;
    orb.classList.remove("inhale", "exhale");
    orb.textContent = t("toolBreatheReady");
    instr.textContent = t("brPaused");
    startBtn.disabled = false;
    stopBtn.disabled = true;
    paceSelect.disabled = false;
  };

  const runCycle = () => {
    if (!running) return;
    const [inMs, outMs] = paceSelect.value.split("-").map(Number);

    // Gentle Inhale
    orb.style.transitionDuration = `${inMs}ms`;
    orb.classList.remove("exhale");
    orb.classList.add("inhale");
    orb.textContent = t("brInhale");
    instr.textContent = t("brInhaleInstr");

    phaseTimeout = setTimeout(() => {
      if (!running) return;
      // Smooth Natural Exhale (no breath-holding)
      orb.style.transitionDuration = `${outMs}ms`;
      orb.classList.remove("inhale");
      orb.classList.add("exhale");
      orb.textContent = t("brExhale");
      instr.textContent = t("brExhaleInstr");

      phaseTimeout = setTimeout(() => {
        if (!running) return;
        cycles += 1;
        cyclesEl.textContent = String(cycles);
        runCycle();
      }, outMs);
    }, inMs);
  };

  startBtn.addEventListener("click", () => {
    running = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    paceSelect.disabled = true;
    runCycle();
  });

  stopBtn.addEventListener("click", stopBreathing);
}

function bindGroundingTool() {
  const checks = document.querySelectorAll(".grounding-check");
  const statusEl = document.getElementById("grounding-status");
  const resetBtn = document.getElementById("grounding-reset-btn");

  const updateGroundingStatus = () => {
    const checkedCount = Array.from(checks).filter((c) => c.checked).length;
    checks.forEach((c) => {
      c.closest(".check-row")?.classList.toggle("done", c.checked);
    });
    if (checkedCount === checks.length) {
      statusEl.textContent = t("grDoneAll");
    } else if (checkedCount > 0) {
      statusEl.textContent = t("grProgress", { done: checkedCount });
    } else {
      statusEl.textContent = "";
    }
  };

  checks.forEach((c) => c.addEventListener("change", updateGroundingStatus));
  resetBtn?.addEventListener("click", () => {
    checks.forEach((c) => (c.checked = false));
    updateGroundingStatus();
  });
}

function bindAngerPauseTool() {
  const durationSelect = document.getElementById("anger-duration-select");
  const startBtn = document.getElementById("anger-start-btn");
  const stopBtn = document.getElementById("anger-stop-btn");
  const displayEl = document.getElementById("anger-timer-display");
  const stateEl = document.getElementById("anger-timer-state");
  const circle = document.getElementById("anger-progress-circle");

  if (!durationSelect || !startBtn || !stopBtn || !circle) return;

  const CIRCUMFERENCE = 427.26;
  let totalSec = Number(durationSelect.value);
  let remainingSec = totalSec;

  const updateRing = () => {
    displayEl.textContent = `${remainingSec}s`;
    const progress = totalSec > 0 ? (totalSec - remainingSec) / totalSec : 0;
    circle.style.strokeDashoffset = String(progress * CIRCUMFERENCE);
  };

  const resetTimer = () => {
    clearInterval(angerTimerInterval);
    angerTimerInterval = null;
    totalSec = Number(durationSelect.value);
    remainingSec = totalSec;
    updateRing();
    stateEl.textContent = t("toolAngerReadyState");
    startBtn.disabled = false;
    stopBtn.disabled = true;
    durationSelect.disabled = false;
  };

  durationSelect.addEventListener("change", resetTimer);

  startBtn.addEventListener("click", () => {
    if (angerTimerInterval) return;
    totalSec = Number(durationSelect.value);
    remainingSec = totalSec;
    updateRing();
    stateEl.textContent = t("angActive");
    startBtn.disabled = true;
    stopBtn.disabled = false;
    durationSelect.disabled = true;

    angerTimerInterval = setInterval(() => {
      remainingSec -= 1;
      updateRing();
      if (remainingSec <= 0) {
        clearInterval(angerTimerInterval);
        angerTimerInterval = null;
        stateEl.textContent = t("angDone");
        startBtn.disabled = false;
        stopBtn.disabled = true;
        durationSelect.disabled = false;
        showToast(t("angDoneToast"));
      }
    }, 1000);
  });

  stopBtn.addEventListener("click", () => {
    resetTimer();
    showToast(t("angStoppedToast"));
  });
}

function bindTransformationPlanEvents() {
  document.getElementById("routine-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    appState.transformationPlan.morningRoutine = document.getElementById("morning-routine").value.trim();
    appState.transformationPlan.afternoonRoutine = document.getElementById("afternoon-routine").value.trim();
    appState.transformationPlan.eveningRoutine = document.getElementById("evening-routine").value.trim();
    saveState();
    showToast(t("toastRoutineSaved"));
  });

  document.getElementById("weekly-review-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    appState.transformationPlan.weeklyReview = {
      wins: document.getElementById("weekly-wins").value.trim(),
      challenges: document.getElementById("weekly-challenges").value.trim(),
      nextFocus: document.getElementById("weekly-next").value.trim()
    };
    saveState();
    showToast(t("toastWeeklySaved"));
  });

  document.getElementById("add-habit-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("new-habit-input");
    const name = input.value.trim();
    if (!name) return;
    appState.transformationPlan.habits.push({
      id: "hab-" + Date.now(),
      name,
      days: [false, false, false, false, false, false, false]
    });
    saveState();
    navigateTo("mind-transformation");
    showToast(t("toastHabitAdded"));
  });

  document.querySelectorAll("[data-habit-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const habit = appState.transformationPlan.habits.find((h) => h.id === btn.dataset.habitId);
      const dayIdx = Number(btn.dataset.dayIndex);
      if (habit && !Number.isNaN(dayIdx)) {
        habit.days[dayIdx] = !habit.days[dayIdx];
        saveState();
        navigateTo("mind-transformation");
      }
    });
  });

  document.querySelectorAll("[data-delete-habit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteHabit;
      openConfirmModal(t("confirmDelHabitTitle"), t("confirmDelHabitMsg"), () => {
        appState.transformationPlan.habits = appState.transformationPlan.habits.filter((h) => h.id !== id);
        saveState();
        navigateTo("mind-transformation");
        showToast(t("toastHabitDeleted"));
      });
    });
  });
}

function bindJournalEvents() {
  const form = document.getElementById("journal-form");
  const searchInput = document.getElementById("journal-search");
  const filterSelect = document.getElementById("journal-filter");
  const listEl = document.getElementById("journal-list");

  const bindJournalCardActions = () => {
    listEl?.querySelectorAll("[data-edit-journal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        editingJournalId = btn.dataset.editJournal;
        navigateTo("journal");
      });
    });

    listEl?.querySelectorAll("[data-delete-journal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteJournal;
        openConfirmModal(
          t("jDeleteTitle"),
          t("jDeleteMsg"),
          () => {
            if (editingJournalId === id) editingJournalId = "";
            appState.journalEntries = appState.journalEntries.filter((e) => e.id !== id);
            saveState();
            navigateTo("journal");
            showToast(t("toastJournalDeleted"));
          }
        );
      });
    });
  };

  const refreshList = () => {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const cat = filterSelect?.value || "all";
    const filtered = appState.journalEntries.filter((entry) => {
      const matchesCat = cat === "all" || entry.category === cat;
      const matchesText =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.body.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
    if (listEl) listEl.innerHTML = renderJournalListHTML(filtered);
    bindJournalCardActions();
  };

  document.getElementById("prompt-inspire-btn")?.addEventListener("click", () => {
    const promptObj = JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)];
    const bodyEl = document.getElementById("journal-body");
    if (!bodyEl) return;
    bodyEl.value = `${t("jPromptPrefix")} ${pick(promptObj)}\n\n`;
    bodyEl.focus();
  });

  document.getElementById("journal-cancel-edit-btn")?.addEventListener("click", () => {
    editingJournalId = "";
    navigateTo("journal");
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const category = document.getElementById("journal-category").value;
    const title = document.getElementById("journal-title").value.trim().slice(0, 120);
    const body = document.getElementById("journal-body").value.trim().slice(0, 4000);
    if (!title || !body) return;

    if (editingJournalId) {
      const targetEntry = appState.journalEntries.find((entry) => entry.id === editingJournalId);
      if (targetEntry) {
        targetEntry.category = category;
        targetEntry.title = title;
        targetEntry.body = body;
        targetEntry.updatedAt = new Date().toISOString();
      }
      editingJournalId = "";
      saveState();
      navigateTo("journal");
      showToast(t("toastJournalUpdated"));
      return;
    }

    appState.journalEntries.unshift({
      id: "j-" + Date.now(),
      category,
      title,
      body,
      createdAt: new Date().toISOString()
    });
    saveState();
    navigateTo("journal");
    showToast(t("toastJournalSaved"));
  });

  searchInput?.addEventListener("input", refreshList);
  filterSelect?.addEventListener("change", refreshList);
  bindJournalCardActions();
}

function bindMoodTrackerEvents() {
  let selectedMood = MOODS[0].id;

  document.querySelectorAll("[data-mood-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedMood = btn.dataset.moodChoice;
      document.querySelectorAll("[data-mood-choice]").forEach((b) => {
        b.classList.toggle("selected", b === btn);
      });
    });
  });

  document.getElementById("mood-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = document.getElementById("mood-note").value.trim();
    appState.moodEntries.unshift({
      id: "m-" + Date.now(),
      moodId: selectedMood,
      note,
      createdAt: new Date().toISOString()
    });
    saveState();
    navigateTo("mood-tracker");
    showToast(t("toastMoodSaved"));
  });

  document.querySelectorAll("[data-delete-mood]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteMood;
      openConfirmModal(t("confirmDelMoodTitle"), t("confirmDelMoodMsg"), () => {
        appState.moodEntries = appState.moodEntries.filter((m) => m.id !== id);
        saveState();
        navigateTo("mood-tracker");
        showToast(t("toastMoodDeleted"));
      });
    });
  });
}

function downloadJsonFile(payload, filenamePrefix) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filenamePrefix}-${getTodayDateKey()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function startAmbientSound(type) {
  stopAmbientSound(true);
  const AudioCtx = typeof window !== "undefined" ? (window.AudioContext || window.webkitAudioContext) : null;
  const statusEl = document.getElementById("ambient-status-text");
  if (!AudioCtx) {
    if (statusEl) statusEl.textContent = t("rxSoundUnsupported");
    showToast(t("rxSoundUnsupported"));
    return;
  }

  try {
    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = activeAmbientVolume * 0.35;
    masterGain.connect(ctx.destination);

    const nodesToStop = [];
    if (type === "rain" || type === "ocean") {
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + (0.04 * white)) / 1.04;
        data[i] = lastOut * 2.2;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = type === "rain" ? 1200 : 420;
      noise.connect(filter);

      if (type === "ocean") {
        const waveGain = ctx.createGain();
        waveGain.gain.value = 0.55;
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = 0.35;
        lfo.connect(lfoGain);
        lfoGain.connect(waveGain.gain);
        filter.connect(waveGain);
        waveGain.connect(masterGain);
        lfo.start();
        nodesToStop.push(lfo);
      } else {
        filter.connect(masterGain);
      }
      noise.start();
      nodesToStop.push(noise);
    } else {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = "sine";
      osc2.type = "sine";
      osc1.frequency.value = 174;
      osc2.frequency.value = 348;
      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.28;
      osc1.connect(masterGain);
      osc2.connect(osc2Gain);
      osc2Gain.connect(masterGain);
      osc1.start();
      osc2.start();
      nodesToStop.push(osc1, osc2);
    }

    activeAmbientType = type;
    activeAmbientStop = () => {
      nodesToStop.forEach((n) => { try { n.stop(); } catch (e) {} });
      try { ctx.close(); } catch (e) {}
    };

    const nameKey = type === "rain" ? "rxSoundRain" : type === "ocean" ? "rxSoundOcean" : "rxSoundBowl";
    document.querySelectorAll("[data-ambient-sound]").forEach((btn) => {
      const active = btn.dataset.ambientSound === type;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    const stopBtn = document.getElementById("ambient-stop-btn");
    if (stopBtn) stopBtn.disabled = false;
    if (statusEl) statusEl.textContent = t("rxSoundPlaying", { name: t(nameKey) });
  } catch (err) {
    if (statusEl) statusEl.textContent = t("rxSoundUnsupported");
  }
}

function bindLearningRoadmapEvents() {
  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });
  document.querySelectorAll("[data-open-cert]").forEach((btn) => {
    btn.addEventListener("click", () => openCertificateModal(btn.dataset.openCert));
  });
}

function bindGoalsEvents() {
  document.getElementById("goals-create-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = document.getElementById("goal-text-input").value.trim();
    const timeframe = document.getElementById("goal-timeframe-select").value || "daily";
    if (!text) return;
    appState.learningGoals.unshift(normalizeGoalItem({
      id: "goal-" + Date.now(),
      text,
      timeframe,
      progress: 0,
      done: false,
      createdAt: new Date().toISOString()
    }));
    saveState();
    navigateTo("goals");
    showToast(t("toastGoalAdded"));
  });

  document.querySelectorAll("[data-goal-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedGoalsFilter = btn.dataset.goalFilter;
      editingGoalId = "";
      navigateTo("goals");
    });
  });

  document.querySelectorAll("[data-goal-progress]").forEach((slider) => {
    slider.addEventListener("change", () => {
      const g = appState.learningGoals.find((item) => item.id === slider.dataset.goalProgress);
      if (!g) return;
      g.progress = Number(slider.value);
      if (g.progress >= 100) {
        g.done = true;
        g.completedAt = new Date().toISOString();
        showToast(t("toastGoalCompleted"));
      }
      saveState();
      navigateTo("goals");
    });
  });

  document.querySelectorAll("[data-complete-goal-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = appState.learningGoals.find((item) => item.id === btn.dataset.completeGoalBtn);
      if (!g) return;
      g.done = true;
      g.progress = 100;
      g.completedAt = new Date().toISOString();
      saveState();
      navigateTo("goals");
      showToast(t("toastGoalCompleted"));
    });
  });

  document.querySelectorAll("[data-reopen-goal-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = appState.learningGoals.find((item) => item.id === btn.dataset.reopenGoalBtn);
      if (!g) return;
      g.done = false;
      g.progress = Math.min(g.progress || 0, 80);
      g.completedAt = "";
      saveState();
      navigateTo("goals");
      showToast(t("toastGoalReopened"));
    });
  });

  document.querySelectorAll("[data-edit-goal-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      editingGoalId = btn.dataset.editGoalBtn;
      navigateTo("goals");
    });
  });

  document.getElementById("cancel-edit-goal-btn")?.addEventListener("click", () => {
    editingGoalId = "";
    navigateTo("goals");
  });

  document.querySelectorAll("[data-save-edit-goal]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = form.querySelector("input")?.value.trim();
      const g = appState.learningGoals.find((item) => item.id === form.dataset.saveEditGoal);
      if (g && val) {
        g.text = val;
        editingGoalId = "";
        saveState();
        navigateTo("goals");
        showToast(t("toastGoalUpdatedItem"));
      }
    });
  });

  document.querySelectorAll("[data-remove-goal-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.removeGoalBtn;
      openConfirmModal(t("confirmDelGoalTitle"), t("confirmDelGoalMsg"), () => {
        appState.learningGoals = appState.learningGoals.filter((g) => g.id !== id);
        saveState();
        navigateTo("goals");
        showToast(t("toastGoalDeleted"));
      });
    });
  });
}

function bindWeeklyReviewEvents() {
  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });

  document.getElementById("weekly-review-archive-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const wins = document.getElementById("wr-wins-input").value.trim().slice(0, 400);
    const challenges = document.getElementById("wr-challenges-input").value.trim().slice(0, 400);
    const nextFocus = document.getElementById("wr-next-input").value.trim().slice(0, 200);
    if (!wins || !nextFocus) return;

    appState.transformationPlan.weeklyReview = { wins, challenges, nextFocus };
    appState.weeklySnapshots.unshift({
      id: "ws-" + Date.now(),
      weekDate: getTodayDateKey(),
      wins,
      challenges,
      nextFocus,
      savedAt: new Date().toISOString()
    });
    saveState();
    navigateTo("weekly-review");
    showToast(t("toastWeeklySnapshotSaved"));
  });

  document.querySelectorAll("[data-delete-snapshot]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteSnapshot;
      openConfirmModal(t("confirmDelSnapTitle"), t("confirmDelSnapMsg"), () => {
        appState.weeklySnapshots = appState.weeklySnapshots.filter((s) => s.id !== id);
        saveState();
        navigateTo("weekly-review");
        showToast(t("toastSnapDeleted"));
      });
    });
  });
}

function bindRevisionCenterEvents() {
  document.querySelectorAll("[data-jump-page]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.jumpPage));
  });

  document.querySelectorAll("[data-revision-audio]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedAudioChapterId = btn.dataset.revisionAudio;
      selectedAudioSubLessonId = "full";
      navigateTo("audio-lessons");
    });
  });

  document.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRevisionQuizOption = Number(btn.dataset.quizOpt);
      revisionQuizRevealed = true;
      const currentQuiz = REVISION_QUIZ_ITEMS[selectedRevisionQuizIdx % REVISION_QUIZ_ITEMS.length];
      if (currentQuiz) reviewedQuizChapters.add(currentQuiz.chapterId);
      navigateTo("revision-center");
    });
  });

  document.getElementById("rc-quiz-reveal-btn")?.addEventListener("click", () => {
    revisionQuizRevealed = true;
    const currentQuiz = REVISION_QUIZ_ITEMS[selectedRevisionQuizIdx % REVISION_QUIZ_ITEMS.length];
    if (currentQuiz) reviewedQuizChapters.add(currentQuiz.chapterId);
    navigateTo("revision-center");
  });

  document.getElementById("rc-quiz-next-btn")?.addEventListener("click", () => {
    selectedRevisionQuizIdx = (selectedRevisionQuizIdx + 1) % REVISION_QUIZ_ITEMS.length;
    revisionQuizRevealed = false;
    selectedRevisionQuizOption = -1;
    navigateTo("revision-center");
  });

  document.querySelectorAll("[data-rev-conv]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRevisionConvId = btn.dataset.revConv;
      navigateTo("revision-center");
    });
  });

  document.getElementById("revision-note-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const chapterId = document.getElementById("rev-note-chapter").value;
    const text = document.getElementById("rev-note-text").value.trim().slice(0, 260);
    if (!text) return;
    appState.revisionNotes.unshift({
      id: "rn-" + Date.now(),
      chapterId,
      text,
      createdAt: new Date().toISOString()
    });
    saveState();
    navigateTo("revision-center");
    showToast(t("toastRevisionNoteSaved"));
  });

  document.querySelectorAll("[data-delete-rev-note]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.deleteRevNote;
      openConfirmModal(t("confirmDelNoteTitle"), t("confirmDelNoteMsg"), () => {
        appState.revisionNotes = appState.revisionNotes.filter((n) => n.id !== id);
        saveState();
        navigateTo("revision-center");
        showToast(t("toastRevisionNoteDeleted"));
      });
    });
  });
}

function bindSmartSearchEvents() {
  const input = document.getElementById("smart-search-input");
  document.getElementById("smart-search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    currentSearchQuery = (input?.value || "").trim();
    navigateTo("smart-search");
  });

  document.querySelectorAll("[data-search-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSearchType = btn.dataset.searchFilter;
      currentSearchQuery = (input?.value || currentSearchQuery || "").trim();
      navigateTo("smart-search");
    });
  });

  document.querySelectorAll("[data-search-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.goSp) selectedSpeakingSubId = btn.dataset.goSp;
      if (btn.dataset.goCm) selectedCommSubId = btn.dataset.goCm;
      if (btn.dataset.goSc) selectedScenarioId = btn.dataset.goSc;
      navigateTo(btn.dataset.goPage);
    });
  });
}

function bindRelaxationCenterEvents() {
  bindBreathingTool();
  bindGroundingTool();
  bindAngerPauseTool();

  document.querySelectorAll("[data-ambient-sound]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.ambientSound;
      if (activeAmbientType === chosen) {
        stopAmbientSound();
      } else {
        startAmbientSound(chosen);
      }
    });
  });

  document.getElementById("ambient-stop-btn")?.addEventListener("click", () => {
    stopAmbientSound();
  });

  document.getElementById("ambient-vol-slider")?.addEventListener("input", (e) => {
    const val = Number(e.target.value) || 25;
    activeAmbientVolume = val / 100;
    const lbl = document.getElementById("ambient-vol-val");
    if (lbl) lbl.textContent = `${val}%`;
    if (activeAmbientType) startAmbientSound(activeAmbientType);
  });

  // 20s Eye Rest Timer
  const eyeBtn = document.getElementById("eye-rest-start-btn");
  const eyeStatus = document.getElementById("eye-rest-status");
  eyeBtn?.addEventListener("click", () => {
    clearInterval(eyeRestInterval);
    let sec = 20;
    eyeBtn.disabled = true;
    if (eyeStatus) eyeStatus.textContent = t("rxEyeActive", { sec });
    eyeRestInterval = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        clearInterval(eyeRestInterval);
        eyeRestInterval = null;
        eyeBtn.disabled = false;
        if (eyeStatus) eyeStatus.textContent = t("rxEyeDone");
      } else if (eyeStatus) {
        eyeStatus.textContent = t("rxEyeActive", { sec });
      }
    }, 1000);
  });

  document.querySelectorAll("[data-guided-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedGuidedIndex = Number(btn.dataset.guidedIdx) || 0;
      navigateTo("relaxation-center");
    });
  });

  document.getElementById("guided-speak-btn")?.addEventListener("click", () => {
    const sc = GUIDED_MINDFULNESS_SCRIPTS[selectedGuidedIndex % GUIDED_MINDFULNESS_SCRIPTS.length];
    const te = isTe();
    const fullText = (te ? sc.teSteps : sc.enSteps).join(" ");
    speakPracticeText(fullText, te ? "te" : "en");
  });
}

function bindSettingsEvents() {
  document.getElementById("settings-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("settings-name").value.trim() || DEFAULT_STATE.userName;
    const theme = document.getElementById("settings-theme").value;
    const lang = document.getElementById("settings-lang").value;
    const reminderEnabled = Boolean(document.getElementById("settings-reminder-enabled")?.checked);
    const reminderTime = document.getElementById("settings-reminder-time")?.value || "08:30";
    const browserNotify = Boolean(document.getElementById("settings-browser-notify")?.checked);

    appState.userName = name;
    appState.reminderPrefs = {
      ...appState.reminderPrefs,
      enabled: reminderEnabled,
      time: reminderTime,
      browserNotify
    };
    applyTheme(theme);
    applyLanguage(lang);
    updateProgressUI();
    checkAndFireBrowserNotification();
    navigateTo("settings");
    showToast(t("toastPrefsSaved"));
  });

  document.getElementById("request-browser-notify-btn")?.addEventListener("click", () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast(t("setNotifUnsupported"));
      return;
    }
    window.Notification.requestPermission().then((perm) => {
      if (perm === "granted") {
        appState.reminderPrefs.browserNotify = true;
        appState.reminderPrefs.enabled = true;
        saveState();
        showToast(t("toastNotifGranted"));
      } else {
        appState.reminderPrefs.browserNotify = false;
        saveState();
        showToast(t("toastNotifDenied"));
      }
      navigateTo("settings");
    });
  });

  document.getElementById("test-browser-notify-btn")?.addEventListener("click", () => {
    if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
      new window.Notification(t("notifTitle"), { body: t("notifBody") });
    } else {
      showToast(t("toastNotifDenied"));
    }
  });

  const syncA11yFromForm = () => {
    appState.accessibility = {
      fontScale: document.getElementById("a11y-font-scale")?.value || "normal",
      readingMode: Boolean(document.getElementById("a11y-reading-mode")?.checked),
      reducedMotion: Boolean(document.getElementById("a11y-reduced-motion")?.checked),
      highContrast: Boolean(document.getElementById("a11y-high-contrast")?.checked)
    };
    applyAccessibilitySettings();
    saveState();
  };

  document.getElementById("a11y-font-scale")?.addEventListener("change", syncA11yFromForm);
  document.getElementById("a11y-reading-mode")?.addEventListener("change", syncA11yFromForm);
  document.getElementById("a11y-reduced-motion")?.addEventListener("change", syncA11yFromForm);
  document.getElementById("a11y-high-contrast")?.addEventListener("change", syncA11yFromForm);

  document.getElementById("settings-print-btn")?.addEventListener("click", () => {
    navigateTo("growth-journey");
    setTimeout(() => window.print(), 180);
  });

  document.getElementById("export-data-btn")?.addEventListener("click", () => {
    downloadJsonFile(appState, "mind-mastery-backup");
    showToast(t("toastBackupDone"));
  });

  document.getElementById("export-journal-btn")?.addEventListener("click", () => {
    downloadJsonFile({ exportedAt: new Date().toISOString(), journalEntries: appState.journalEntries }, "mind-mastery-journal");
    showToast(t("toastExportSpecific"));
  });

  document.getElementById("export-progress-btn")?.addEventListener("click", () => {
    downloadJsonFile({
      exportedAt: new Date().toISOString(),
      learner: appState.userName,
      completedChapters: appState.completedChapters,
      completedSubLessons: appState.completedSubLessons,
      completionDates: appState.completionDates,
      achievementDates: appState.achievementDates,
      dailyChallenges: appState.dailyChallenges
    }, "mind-mastery-progress");
    showToast(t("toastExportSpecific"));
  });

  document.getElementById("export-goals-btn")?.addEventListener("click", () => {
    downloadJsonFile({
      exportedAt: new Date().toISOString(),
      nextLearningGoal: appState.nextLearningGoal,
      learningGoals: appState.learningGoals,
      revisionNotes: appState.revisionNotes,
      weeklySnapshots: appState.weeklySnapshots,
      growthReflections: appState.growthReflections
    }, "mind-mastery-goals-notes");
    showToast(t("toastExportSpecific"));
  });

  document.getElementById("restore-backup-input")?.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      e.target.value = "";
      showToast(t("toastRestoreTooLarge"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const sanitized = sanitizeImportedBackup(parsed);
        if (!sanitized) {
          showToast(t("toastRestoreInvalid"));
          return;
        }
        openConfirmModal(t("toastRestoreTitle"), t("toastRestoreMsg"), () => {
          appState = sanitized;
          if (!saveState()) return;
          applyTheme(appState.theme);
          applyLanguage(appState.lang);
          applyAccessibilitySettings();
          updateProgressUI();
          navigateTo("settings");
          showToast(t("toastRestoreSuccess"));
        });
      } catch (err) {
        showToast(t("toastRestoreInvalid"));
      } finally {
        e.target.value = "";
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-progress-btn")?.addEventListener("click", () => {
    openConfirmModal(
      t("toastResetProgressTitle"),
      t("toastResetProgressMsg"),
      () => {
        appState.completedChapters = [];
        appState.completionDates = {};
        saveState();
        updateProgressUI();
        showToast(t("toastResetProgressDone"));
      }
    );
  });

  document.getElementById("clear-all-data-btn")?.addEventListener("click", () => {
    openConfirmModal(
      t("toastClearAllTitle"),
      t("toastClearAllMsg"),
      () => {
        appState = structuredClone(DEFAULT_STATE);
        saveState();
        applyTheme(appState.theme);
        applyLanguage(appState.lang);
        applyAccessibilitySettings();
        updateProgressUI();
        navigateTo("settings");
        showToast(t("toastClearAllDone"));
      }
    );
  });
}

/* ---------- 8. App Initialization ---------- */
function initApp() {
  applyTheme(appState.theme);
  applyLanguage(appState.lang);
  applyAccessibilitySettings();
  updateProgressUI();

  // Sidebar navigation clicks
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.page));
  });

  // Brand click goes to Dashboard
  document.getElementById("brand-home-btn")?.addEventListener("click", () => navigateTo("dashboard"));

  // Topbar Smart Search
  document.getElementById("topbar-search-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const topInput = document.getElementById("topbar-search-input");
    navigateTo("smart-search", { query: (topInput?.value || "").trim() });
  });

  // Topbar quick actions
  document.getElementById("theme-toggle-btn")?.addEventListener("click", () => {
    applyTheme(appState.theme === "light" ? "dark" : "light");
  });

  document.getElementById("quick-reading-btn")?.addEventListener("click", () => {
    if (!appState.accessibility) appState.accessibility = structuredClone(DEFAULT_STATE.accessibility);
    appState.accessibility.readingMode = !appState.accessibility.readingMode;
    applyAccessibilitySettings();
    saveState();
    showToast(appState.accessibility.readingMode ? t("toastReadingOn") : t("toastReadingOff"));
    if (currentPage === "settings") navigateTo("settings");
  });

  document.getElementById("quick-breathe-btn")?.addEventListener("click", () => {
    navigateTo("relaxation-center");
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.dataset.lang);
      updateProgressUI();
      navigateTo(currentPage);
      showToast(normalizeLang(btn.dataset.lang) === "te" ? t("langSwitchedTe") : t("langSwitchedEn"));
    });
  });

  // Certificate modal controls
  const certModal = document.getElementById("certificate-modal");
  const closeCertModal = () => certModal?.classList.add("hidden");
  document.getElementById("cert-close-btn")?.addEventListener("click", closeCertModal);
  certModal?.addEventListener("click", (e) => {
    if (e.target === certModal) closeCertModal();
  });
  document.getElementById("cert-print-btn")?.addEventListener("click", () => {
    document.body?.classList?.add("printing-certificate");
    window.print();
    setTimeout(() => document.body?.classList?.remove("printing-certificate"), 300);
  });

  // Global keyboard shortcuts ('/' searches, 'Escape' closes modals/sidebar)
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName || "").toUpperCase();
    const isInputFocused = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "/" && !isInputFocused) {
      e.preventDefault();
      const topSearch = document.getElementById("topbar-search-input");
      if (topSearch) topSearch.focus();
      else navigateTo("smart-search");
    } else if (e.key === "Escape") {
      document.getElementById("confirm-modal")?.classList.add("hidden");
      closeCertModal();
      closeMobileSidebar();
    }
  });

  // Mobile sidebar open/close
  document.getElementById("sidebar-open-btn")?.addEventListener("click", openMobileSidebar);
  document.getElementById("sidebar-close-btn")?.addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebar-overlay")?.addEventListener("click", closeMobileSidebar);

  // Check optional reminder notification & schedule gentle 60s check
  checkAndFireBrowserNotification();
  if (!reminderCheckInterval) {
    reminderCheckInterval = setInterval(checkAndFireBrowserNotification, 60000);
  }

  // Initial page render
  navigateTo("dashboard");
}

document.addEventListener("DOMContentLoaded", initApp);
