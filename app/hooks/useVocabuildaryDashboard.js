"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { filterWordEntries, inferBookContentType, sortWordEntries } from "@/lib/bookWords";
import {
  defaultSettingsForm,
  emptyBookForm,
  emptyLanguageForm,
  emptyPlanEditor,
  languageLevelsFromSkills,
  newReminderSlot,
  planEditorFromPlan,
  profileFromGatewayUser,
  settingsFormFromUser,
} from "@/lib/uiHelpers";
import * as api from "@/lib/vocabuildaryClient";
import {
  LOCAL_DEV_AUTH_ENABLED,
  LOCAL_DEV_USER,
  buildLoginUrl,
  fetchGatewayUser,
  logoutGatewayUser,
} from "@/lib/vocabuildaryApi";

const authSessionCache = {
  authUser: LOCAL_DEV_AUTH_ENABLED ? LOCAL_DEV_USER : null,
  profile: null,
};

function clearAuthSessionCache() {
  authSessionCache.authUser = null;
  authSessionCache.profile = null;
}

export function useVocabuildaryDashboard() {
  const [authUser, setAuthUser] = useState(() => authSessionCache.authUser);
  const [profile, setProfile] = useState(() => authSessionCache.profile);
  const [reminders, setReminders] = useState([]);
  const [notificationHistory, setNotificationHistory] = useState([]);
  const [learntItems, setLearntItems] = useState([]);
  const [books, setBooks] = useState([]);
  const [importRuns, setImportRuns] = useState([]);
  const [importStats, setImportStats] = useState(null);
  const [languages, setLanguages] = useState([]);
  const [languageSkills, setLanguageSkills] = useState([]);
  const [skillLevels, setSkillLevels] = useState([]);
  const [selectedSkillLanguage, setSelectedSkillLanguage] = useState("en");
  const [skillQuiz, setSkillQuiz] = useState(null);
  const [skillQuizAnswers, setSkillQuizAnswers] = useState({});
  const [skillQuizResult, setSkillQuizResult] = useState(null);
  const [catalogWords, setCatalogWords] = useState([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [reminderSlots, setReminderSlots] = useState([]);
  const [learningPlan, setLearningPlan] = useState(null);
  const [progressItems, setProgressItems] = useState([]);
  const [notificationDays, setNotificationDays] = useState("7");
  const [authLoading, setAuthLoading] = useState(() => !authSessionCache.authUser);
  const [loading, setLoading] = useState(true);
  const [booksLoading, setBooksLoading] = useState(false);
  const [importsLoading, setImportsLoading] = useState(false);
  const [languagesLoading, setLanguagesLoading] = useState(false);
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [progressLoading, setProgressLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [learntLoading, setLearntLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [rebuildingPlan, setRebuildingPlan] = useState(false);
  const [creatingBook, setCreatingBook] = useState(false);
  const [savingLanguage, setSavingLanguage] = useState(false);
  const [savingSkill, setSavingSkill] = useState("");
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [scoringQuiz, setScoringQuiz] = useState(false);
  const [savingSlots, setSavingSlots] = useState(false);
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [bookForm, setBookForm] = useState(emptyBookForm);
  const [languageForm, setLanguageForm] = useState(emptyLanguageForm);
  const [catalogQuery, setCatalogQuery] = useState("");
  const [catalogLanguage, setCatalogLanguage] = useState("en");
  const [bookFile, setBookFile] = useState(null);
  const [processingBookId, setProcessingBookId] = useState(null);
  const [viewingBookId, setViewingBookId] = useState(null);
  const [resettingWordId, setResettingWordId] = useState(null);
  const [togglingBookId, setTogglingBookId] = useState(null);
  const [startingImport, setStartingImport] = useState("");
  const [kaikkiInsertMissing, setKaikkiInsertMissing] = useState(false);
  const [error, setError] = useState("");
  const [booksError, setBooksError] = useState("");
  const [importsError, setImportsError] = useState("");
  const [languagesError, setLanguagesError] = useState("");
  const [skillsError, setSkillsError] = useState("");
  const [quizError, setQuizError] = useState("");
  const [catalogError, setCatalogError] = useState("");
  const [slotsError, setSlotsError] = useState("");
  const [planError, setPlanError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [learntError, setLearntError] = useState("");
  const [status, setStatus] = useState(() =>
    authSessionCache.authUser
      ? { kind: "success", text: "Signed in" }
      : { kind: "idle", text: "Checking session" }
  );
  const [form, setForm] = useState(defaultSettingsForm);
  const [planEditor, setPlanEditor] = useState(emptyPlanEditor);
  const [wordViewer, setWordViewer] = useState({
    open: false,
    book: null,
    entries: [],
    loading: false,
    error: "",
    query: "",
    sortKey: "count",
    sortDirection: "desc",
    visibleCount: 500,
  });

  const startLogin = useCallback(() => {
    const nextPath = `${window.location.pathname}${window.location.search || ""}` || "/";
    window.location.href = buildLoginUrl(window.location.origin, nextPath);
  }, []);

  const handleUnauthorized = useCallback((apiError) => {
    if (apiError?.status === 401) {
      clearAuthSessionCache();
      setAuthUser(null);
      setProfile(null);
      setLearningPlan(null);
      setProgressItems([]);
      setLearntItems([]);
      setNotificationHistory([]);
      setImportRuns([]);
      setImportStats(null);
      setLanguages([]);
      setLanguageSkills([]);
      setSkillLevels([]);
      setSkillQuiz(null);
      setSkillQuizAnswers({});
      setSkillQuizResult(null);
      setCatalogWords([]);
      setReminderSlots([]);
      setStatus({ kind: "error", text: "Sign in required" });
      return true;
    }
    return false;
  }, []);

  const loadProfile = useCallback(async () => {
    const data = await api.getProfile();
    authSessionCache.profile = data.user;
    setProfile(data.user);
    setForm((current) => settingsFormFromUser(data.user, current));
    return data.user;
  }, []);

  const loadRecent = useCallback(async ({ quiet = false } = {}) => {
    if (quiet) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError("");

    try {
      const data = await api.getRecentReminders({ limit: 5 });
      setReminders(data.items || []);
      setStatus({ kind: "success", text: "Connected" });
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setError(loadError.message);
        setStatus({ kind: "error", text: "API unavailable" });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [handleUnauthorized]);

  const loadNotificationHistory = useCallback(async ({ quiet = false, days = 7 } = {}) => {
    if (!quiet) setHistoryLoading(true);
    setHistoryError("");

    const parsedDays = Math.max(1, Math.min(365, Number(days) || 7));
    try {
      const data = await api.getRecentReminders({ limit: 500, days: parsedDays });
      setNotificationHistory(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setHistoryError(loadError.message);
      }
    } finally {
      setHistoryLoading(false);
    }
  }, [handleUnauthorized]);

  const loadBooks = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setBooksLoading(true);
    setBooksError("");

    try {
      const data = await api.getBooks();
      setBooks(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setBooksError(loadError.message);
      }
    } finally {
      setBooksLoading(false);
    }
  }, [handleUnauthorized]);

  const loadImports = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setImportsLoading(true);
    setImportsError("");

    try {
      const data = await api.getImports({ limit: 20, languageCode: "en" });
      setImportRuns(data.items || []);
      setImportStats(data.stats || null);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setImportsError(loadError.message);
      }
    } finally {
      setImportsLoading(false);
    }
  }, [handleUnauthorized]);

  const loadLanguages = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLanguagesLoading(true);
    setLanguagesError("");

    try {
      const data = await api.getLanguages();
      setLanguages(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setLanguagesError(loadError.message);
      }
    } finally {
      setLanguagesLoading(false);
    }
  }, [handleUnauthorized]);

  const loadLanguageSkills = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setSkillsLoading(true);
    setSkillsError("");

    try {
      const data = await api.getLanguageSkills();
      const items = data.items || [];
      const savedLevels = languageLevelsFromSkills(items);
      setLanguageSkills(items);
      setSkillLevels(data.levels || []);
      setForm((current) => ({
        ...current,
        language_levels: {
          ...savedLevels,
          ...current.language_levels,
        },
      }));
      setSelectedSkillLanguage((current) => {
        if (current && items.some((item) => item.language?.code === current)) return current;
        return items[0]?.language?.code || "en";
      });
      return items;
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setSkillsError(loadError.message);
      }
      return [];
    } finally {
      setSkillsLoading(false);
    }
  }, [handleUnauthorized]);

  const loadSkillQuiz = useCallback(async (languageCode, { quiet = false } = {}) => {
    if (!languageCode) return null;
    if (!quiet) setQuizLoading(true);
    setQuizError("");
    setSkillQuizResult(null);

    try {
      const data = await api.getLanguageQuiz(languageCode);
      setSkillQuiz(data.quiz || null);
      setSkillQuizAnswers({});
      return data.quiz || null;
    } catch (loadError) {
      setSkillQuiz(null);
      setSkillQuizAnswers({});
      if (loadError?.status === 404) {
        setQuizError("No quiz saved for this language yet.");
      } else if (!handleUnauthorized(loadError)) {
        setQuizError(loadError.message);
      }
      return null;
    } finally {
      setQuizLoading(false);
    }
  }, [handleUnauthorized]);

  const fetchCatalogWords = useCallback(async ({
    append = false,
    offset = 0,
    query = "",
    languageCode = "en",
  } = {}) => {
    setCatalogLoading(true);
    setCatalogError("");

    try {
      const data = await api.searchWords({
        query,
        languageCode,
        limit: 30,
        offset,
      });
      setCatalogWords((current) => (append ? [...current, ...(data.items || [])] : data.items || []));
      setCatalogTotal(Number(data.total || 0));
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setCatalogError(loadError.message);
      }
    } finally {
      setCatalogLoading(false);
    }
  }, [handleUnauthorized]);

  const loadCatalogWords = useCallback(async ({ append = false, offset = 0 } = {}) => {
    await fetchCatalogWords({
      append,
      offset,
      query: catalogQuery,
      languageCode: catalogLanguage,
    });
  }, [catalogLanguage, catalogQuery, fetchCatalogWords]);

  const loadReminderSlots = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setSlotsLoading(true);
    setSlotsError("");

    try {
      const data = await api.getReminderSlots();
      setReminderSlots(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setSlotsError(loadError.message);
      }
    } finally {
      setSlotsLoading(false);
    }
  }, [handleUnauthorized]);

  const loadLearningPlan = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setPlanLoading(true);
    setPlanError("");

    try {
      const data = await api.getLearningPlan();
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setLearningPlan(null);
        setPlanEditor(emptyPlanEditor);
        setPlanError(loadError.message);
      }
    } finally {
      setPlanLoading(false);
    }
  }, [handleUnauthorized]);

  const loadProgress = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setProgressLoading(true);
    setProgressError("");

    try {
      const data = await api.getWordProgress({ limit: 100 });
      setProgressItems(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setProgressError(loadError.message);
      }
    } finally {
      setProgressLoading(false);
    }
  }, [handleUnauthorized]);

  const loadLearntWords = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLearntLoading(true);
    setLearntError("");

    try {
      const data = await api.getLearntWords({ limit: 200 });
      setLearntItems(data.items || []);
    } catch (loadError) {
      if (!handleUnauthorized(loadError)) {
        setLearntError(loadError.message);
      }
    } finally {
      setLearntLoading(false);
    }
  }, [handleUnauthorized]);

  const checkAuth = useCallback(async () => {
    setAuthLoading(!authSessionCache.authUser);
    try {
      const user =
        authSessionCache.authUser ||
        (LOCAL_DEV_AUTH_ENABLED ? LOCAL_DEV_USER : await fetchGatewayUser());
      authSessionCache.authUser = user;
      setAuthUser(user);
      setStatus({ kind: "success", text: "Signed in" });
      let signedInProfile = null;
      try {
        signedInProfile = await loadProfile();
      } catch (profileError) {
        if (handleUnauthorized(profileError)) {
          return;
        }
        const fallbackProfile = profileFromGatewayUser(user);
        signedInProfile = fallbackProfile;
        authSessionCache.profile = fallbackProfile;
        setProfile(fallbackProfile);
        setForm((current) => settingsFormFromUser(fallbackProfile, current));
        setStatus({ kind: "error", text: profileError.message || "Vocabuildary API unavailable" });
      }
      await loadLearningPlan();
      const skills = await loadLanguageSkills();
      const preferredSkillLanguage =
        signedInProfile?.learning?.target_language_codes?.[0] ||
        signedInProfile?.learning?.target_language_code ||
        skills[0]?.language?.code ||
        "en";
      const availableSkillLanguage = skills.some(
        (item) => item.language?.code === preferredSkillLanguage
      )
        ? preferredSkillLanguage
        : skills[0]?.language?.code || preferredSkillLanguage;
      setSelectedSkillLanguage(availableSkillLanguage);
      await loadSkillQuiz(availableSkillLanguage, { quiet: true });
      await Promise.all([
        loadRecent(),
        loadBooks(),
        loadImports(),
        loadLanguages(),
        fetchCatalogWords({ query: "", languageCode: "en" }),
        loadReminderSlots(),
        loadProgress(),
        loadLearntWords(),
        loadNotificationHistory(),
      ]);
    } catch (authError) {
      clearAuthSessionCache();
      setAuthUser(null);
      setProfile(null);
      setLearningPlan(null);
      setProgressItems([]);
      setLearntItems([]);
      setNotificationHistory([]);
      setImportRuns([]);
      setImportStats(null);
      setLanguages([]);
      setLanguageSkills([]);
      setSkillLevels([]);
      setSkillQuiz(null);
      setSkillQuizAnswers({});
      setSkillQuizResult(null);
      setCatalogWords([]);
      setReminderSlots([]);
      setStatus({
        kind: authError.status === 401 ? "idle" : "error",
        text: authError.status === 401 ? "Sign in required" : authError.message,
      });
    } finally {
      setAuthLoading(false);
      setLoading(false);
    }
  }, [
    handleUnauthorized,
    loadBooks,
    fetchCatalogWords,
    loadImports,
    loadLanguages,
    loadLanguageSkills,
    loadLearningPlan,
    loadLearntWords,
    loadNotificationHistory,
    loadProfile,
    loadProgress,
    loadRecent,
    loadReminderSlots,
    loadSkillQuiz,
  ]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!authUser) return undefined;
    const hasActiveImport = importRuns.some((run) => ["queued", "running"].includes(run.status));
    if (!hasActiveImport) return undefined;

    const timer = window.setInterval(() => {
      loadImports({ quiet: true }).catch(() => {});
    }, 4000);
    return () => window.clearInterval(timer);
  }, [authUser, importRuns, loadImports]);

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus({ kind: "idle", text: "Saving settings" });

    const payload = {
      notification_provider: form.notification_provider || "telegram",
      telegram_chat_id: form.telegram_chat_id.trim(),
      learning: {
        enabled: Boolean(form.learning_enabled),
        target_language_code: (form.target_language_codes?.[0] || form.target_language_code || "en")
          .trim()
          .toLowerCase(),
        target_language_codes: form.target_language_codes,
        language_levels: form.language_levels,
        daily_review_words: form.daily_review_words.trim(),
        daily_cloze_words: form.daily_cloze_words.trim(),
        mastery_encounters: form.mastery_encounters.trim(),
        review_intervals: form.review_intervals.trim(),
      },
    };
    if (form.telegram_bot_token.trim()) {
      payload.telegram_bot_token = form.telegram_bot_token.trim();
    }
    if (form.apprise_urls.trim()) {
      payload.apprise_urls = form.apprise_urls.trim();
    }

    try {
      const data = await api.updateSettings(payload);
      authSessionCache.profile = data.user;
      setProfile(data.user);
      setForm((current) => settingsFormFromUser(data.user, current));
      setStatus({ kind: "success", text: "Settings saved" });
      await Promise.all([
        loadLanguageSkills({ quiet: true }),
        loadLearningPlan({ quiet: true }),
        loadProgress({ quiet: true }),
        loadLearntWords({ quiet: true }),
      ]);
    } catch (saveError) {
      if (!handleUnauthorized(saveError)) {
        setStatus({ kind: "error", text: saveError.message });
      }
    } finally {
      setSaving(false);
    }
  };

  const sendTestNotification = async () => {
    setSending(true);
    setStatus({ kind: "idle", text: "Sending test notification" });

    try {
      const data = await api.sendTestReminder();
      setStatus({
        kind: "success",
        text: data.message || "Test notification sent",
      });
    } catch (sendError) {
      if (!handleUnauthorized(sendError)) {
        setStatus({ kind: "error", text: sendError.message });
      }
    } finally {
      setSending(false);
      loadProfile().catch(() => {});
    }
  };

  const updatePlanCloze = (wordId) => {
    setPlanEditor((current) => ({
      ...current,
      cloze_word_id: wordId,
      context_word_ids: current.context_word_ids.filter((id) => String(id) !== String(wordId)),
    }));
  };

  const togglePlanContextWord = (wordId, checked) => {
    setPlanEditor((current) => {
      const withoutWord = current.context_word_ids.filter((id) => id !== wordId);
      return {
        ...current,
        context_word_ids: checked ? [...withoutWord, wordId].slice(0, 12) : withoutWord,
      };
    });
  };

  const saveLearningPlan = async (event) => {
    event.preventDefault();
    setSavingPlan(true);
    setStatus({ kind: "idle", text: "Saving learning plan" });

    try {
      const data = await api.updateLearningPlan({
        cloze_word_id: planEditor.cloze_word_id ? Number(planEditor.cloze_word_id) : null,
        context_word_ids: planEditor.context_word_ids,
      });
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
      setStatus({ kind: "success", text: "Learning plan saved" });
      await loadProgress({ quiet: true });
    } catch (planError) {
      if (!handleUnauthorized(planError)) {
        setStatus({ kind: "error", text: planError.message });
      }
    } finally {
      setSavingPlan(false);
    }
  };

  const rebuildLearningPlan = async () => {
    setRebuildingPlan(true);
    setStatus({ kind: "idle", text: "Rebuilding plan" });

    try {
      const data = await api.rebuildLearningPlan();
      setLearningPlan(data.plan || null);
      setPlanEditor(planEditorFromPlan(data.plan));
      setStatus({ kind: "success", text: "Plan rebuilt" });
      await loadProgress({ quiet: true });
    } catch (planError) {
      if (!handleUnauthorized(planError)) {
        setStatus({ kind: "error", text: planError.message });
      }
    } finally {
      setRebuildingPlan(false);
    }
  };

  const resetProgress = async (wordId) => {
    setResettingWordId(wordId);
    setStatus({ kind: "idle", text: "Resetting word progress" });

    try {
      await api.resetWordProgress(wordId);
      setStatus({ kind: "success", text: "Progress reset" });
      await Promise.all([
        loadProgress({ quiet: true }),
        loadLearntWords({ quiet: true }),
        loadLearningPlan({ quiet: true }),
      ]);
    } catch (resetError) {
      if (!handleUnauthorized(resetError)) {
        setStatus({ kind: "error", text: resetError.message });
      }
    } finally {
      setResettingWordId(null);
    }
  };

  const startFrequencyImport = async () => {
    setStartingImport("wordfreq");
    setStatus({ kind: "idle", text: "Starting frequency import" });

    try {
      const data = await api.startFrequencyImport({ language_code: "en" });
      setStatus({
        kind: data.started ? "success" : "idle",
        text: data.message || "Frequency import queued",
      });
      await loadImports({ quiet: true });
    } catch (importError) {
      if (!handleUnauthorized(importError)) {
        setStatus({ kind: "error", text: importError.message });
      }
    } finally {
      setStartingImport("");
    }
  };

  const startKaikkiChunk = async (chunkIndex) => {
    setStartingImport(`kaikki-${chunkIndex}`);
    setStatus({ kind: "idle", text: `Starting Kaikki chunk ${chunkIndex}` });

    try {
      const data = await api.startKaikkiImport({
        language_code: "en",
        chunk_index: chunkIndex,
        chunk_count: 10,
        insert_missing: kaikkiInsertMissing,
      });
      setStatus({
        kind: data.started ? "success" : "idle",
        text: data.message || "Kaikki import queued",
      });
      await loadImports({ quiet: true });
    } catch (importError) {
      if (!handleUnauthorized(importError)) {
        setStatus({ kind: "error", text: importError.message });
      }
    } finally {
      setStartingImport("");
    }
  };

  const addLanguage = async (event) => {
    event.preventDefault();
    setSavingLanguage(true);
    setStatus({ kind: "idle", text: "Adding language" });

    try {
      await api.createLanguage(languageForm);
      setLanguageForm(emptyLanguageForm);
      setStatus({ kind: "success", text: "Language added" });
      await Promise.all([loadLanguages({ quiet: true }), loadLanguageSkills({ quiet: true })]);
    } catch (languageError) {
      if (!handleUnauthorized(languageError)) {
        setStatus({ kind: "error", text: languageError.message });
      }
    } finally {
      setSavingLanguage(false);
    }
  };

  const selectSkillLanguage = async (languageCode) => {
    setSelectedSkillLanguage(languageCode);
    await loadSkillQuiz(languageCode);
  };

  const mergeLanguageSkill = useCallback((skill) => {
    if (!skill?.language?.code) return;
    setLanguageSkills((current) =>
      current.map((item) =>
        item.language?.code === skill.language.code
          ? { ...item, ...skill, language: { ...item.language, ...skill.language } }
          : item
      )
    );
  }, []);

  const saveSkillLevel = async (levelCode) => {
    if (!selectedSkillLanguage) return;
    setSavingSkill(levelCode);
    setStatus({ kind: "idle", text: "Saving language level" });

    try {
      const data = await api.updateLanguageSkill(selectedSkillLanguage, { level_code: levelCode });
      mergeLanguageSkill(data.skill);
      setStatus({ kind: "success", text: `${selectedSkillLanguage.toUpperCase()} level saved` });
      await loadLearningPlan({ quiet: true });
    } catch (skillError) {
      if (!handleUnauthorized(skillError)) {
        setStatus({ kind: "error", text: skillError.message });
      }
    } finally {
      setSavingSkill("");
    }
  };

  const generateSkillQuiz = async () => {
    if (!selectedSkillLanguage) return;
    setGeneratingQuiz(true);
    setQuizError("");
    setStatus({ kind: "idle", text: "Generating quiz" });

    try {
      const data = await api.generateLanguageQuiz(selectedSkillLanguage);
      setSkillQuiz(data.quiz || null);
      setSkillQuizAnswers({});
      setSkillQuizResult(null);
      setStatus({
        kind: data.generated ? "success" : "idle",
        text: data.message || "Quiz ready",
      });
      await loadLanguageSkills({ quiet: true });
    } catch (quizGenerateError) {
      if (!handleUnauthorized(quizGenerateError)) {
        setQuizError(quizGenerateError.message);
        setStatus({ kind: "error", text: quizGenerateError.message });
      }
    } finally {
      setGeneratingQuiz(false);
    }
  };

  const updateSkillQuizAnswer = (questionId, selectedOptionIndex) => {
    setSkillQuizAnswers((current) => ({
      ...current,
      [questionId]: selectedOptionIndex,
    }));
    setSkillQuizResult(null);
  };

  const submitSkillQuiz = async (event) => {
    event.preventDefault();
    if (!selectedSkillLanguage || !skillQuiz?.questions?.length) return;
    setScoringQuiz(true);
    setQuizError("");
    setStatus({ kind: "idle", text: "Scoring quiz" });

    try {
      const answers = skillQuiz.questions.map((question) => ({
        question_id: question.id,
        selected_option_index: Number(skillQuizAnswers[question.id]),
      }));
      const data = await api.scoreLanguageQuiz(selectedSkillLanguage, { answers });
      setSkillQuizResult(data.result || null);
      mergeLanguageSkill(data.skill);
      setStatus({
        kind: "success",
        text: `Scored ${data.result?.score || 0}/${data.result?.total || 0}: ${data.result?.level_code || ""}`,
      });
      await loadLearningPlan({ quiet: true });
    } catch (scoreError) {
      if (!handleUnauthorized(scoreError)) {
        setQuizError(scoreError.message);
        setStatus({ kind: "error", text: scoreError.message });
      }
    } finally {
      setScoringQuiz(false);
    }
  };

  const searchCatalog = async (event) => {
    event?.preventDefault();
    await loadCatalogWords({ append: false, offset: 0 });
  };

  const loadMoreCatalogWords = async () => {
    await loadCatalogWords({ append: true, offset: catalogWords.length });
  };

  const updateLanguageForm = (field, value) => {
    setLanguageForm((current) => ({ ...current, [field]: value }));
  };

  const updateCatalogQuery = (query) => {
    setCatalogQuery(query);
  };

  const updateCatalogLanguage = (languageCode) => {
    setCatalogLanguage(languageCode);
  };

  const updateKaikkiInsertMissing = (checked) => {
    setKaikkiInsertMissing(checked);
  };

  const updateReminderSlot = (index, field, value) => {
    setReminderSlots((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index ? { ...slot, [field]: value } : slot
      )
    );
  };

  const addReminderSlot = () => {
    setReminderSlots((current) => [...current, newReminderSlot()]);
  };

  const removeReminderSlot = (index) => {
    setReminderSlots((current) => current.filter((_slot, slotIndex) => slotIndex !== index));
  };

  const saveReminderSlots = async (event) => {
    event.preventDefault();
    setSavingSlots(true);
    setStatus({ kind: "idle", text: "Saving reminder times" });

    try {
      const data = await api.updateReminderSlots({ slots: reminderSlots });
      setReminderSlots(data.items || []);
      setStatus({ kind: "success", text: "Reminder times saved" });
    } catch (slotError) {
      if (!handleUnauthorized(slotError)) {
        setStatus({ kind: "error", text: slotError.message });
      }
    } finally {
      setSavingSlots(false);
    }
  };

  const toggleBookLearning = async (book, enabled) => {
    setTogglingBookId(book.id);
    setStatus({ kind: "idle", text: "Updating book learning" });

    try {
      const data = await api.updateBook(book.id, { learning_enabled: enabled });
      setBooks((current) =>
        current.map((item) => (item.id === data.book.id ? data.book : item))
      );
      setStatus({
        kind: "success",
        text: enabled ? "Book added to learning" : "Book removed from learning",
      });
      await loadLearningPlan({ quiet: true });
    } catch (bookError) {
      if (!handleUnauthorized(bookError)) {
        setStatus({ kind: "error", text: bookError.message });
      }
    } finally {
      setTogglingBookId(null);
    }
  };

  const refreshDashboard = async () => {
    await Promise.all([
      loadProfile(),
      loadRecent({ quiet: true }),
      loadBooks({ quiet: true }),
      loadImports({ quiet: true }),
      loadLanguages({ quiet: true }),
      loadLanguageSkills({ quiet: true }),
      loadReminderSlots({ quiet: true }),
      loadLearningPlan({ quiet: true }),
      loadNotificationHistory({ quiet: true, days: notificationDays }),
    ]);
    await loadSkillQuiz(selectedSkillLanguage, { quiet: true });
    await loadCatalogWords({ append: false, offset: 0 });
    await loadProgress({ quiet: true });
    await loadLearntWords({ quiet: true });
  };

  const updateSettingsForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateNotificationDays = (value) => {
    setNotificationDays(value);
  };

  const updateBookForm = (field, value) => {
    setBookForm((current) => ({ ...current, [field]: value }));
  };

  const openBookModal = () => {
    setBookModalOpen(true);
  };

  const updateBookFile = (file) => {
    setBookFile(file);
  };

  const closeBookModal = () => {
    if (creatingBook) return;
    setBookModalOpen(false);
    setBookForm(emptyBookForm);
    setBookFile(null);
  };

  const createBookUpload = async (event) => {
    event.preventDefault();
    if (!bookFile) return;

    setCreatingBook(true);
    setStatus({ kind: "idle", text: "Creating upload" });

    try {
      const payload = {
        ...bookForm,
        filename: bookFile.name,
        content_type: inferBookContentType(bookFile.name, bookFile.type),
        file_size: bookFile.size,
      };
      const created = await api.createBookUpload(payload);

      setStatus({ kind: "idle", text: "Uploading book" });
      await api.uploadBookFile(created.upload, bookFile);

      const completed = await api.markBookUploadComplete(created.book.id, {
        file_size: bookFile.size,
      });
      setBooks((current) => [
        completed.book,
        ...current.filter((item) => item.id !== completed.book.id),
      ]);
      setStatus({ kind: "success", text: "Book uploaded" });
      setBookModalOpen(false);
      setBookForm(emptyBookForm);
      setBookFile(null);
      loadBooks({ quiet: true }).catch(() => {});
    } catch (uploadError) {
      if (!handleUnauthorized(uploadError)) {
        setStatus({ kind: "error", text: uploadError.message });
      }
    } finally {
      setCreatingBook(false);
    }
  };

  const processUploadedBook = async (book) => {
    setProcessingBookId(book.id);
    setStatus({ kind: "idle", text: "Processing book" });
    try {
      const data = await api.processBook(book.id);
      setBooks((current) =>
        current.map((item) => (item.id === data.book.id ? data.book : item))
      );
      setStatus({ kind: "success", text: "Book processed" });
    } catch (processError) {
      if (!handleUnauthorized(processError)) {
        setStatus({ kind: "error", text: processError.message });
        loadBooks({ quiet: true }).catch(() => {});
      }
    } finally {
      setProcessingBookId(null);
    }
  };

  const viewProcessedWords = async (book) => {
    setViewingBookId(book.id);
    setWordViewer({
      open: true,
      book,
      entries: [],
      loading: true,
      error: "",
      query: "",
      sortKey: "count",
      sortDirection: "desc",
      visibleCount: 500,
    });

    try {
      const data = await api.getBookWords(book.id, { limit: 500 });
      const entries = (data.items || []).map((item) => ({
        word: item.word,
        count: Number(item.occurrence_count || 0),
        rank: item.rank_in_book,
        meaning: item.meaning,
      }));
      setWordViewer((current) => ({
        ...current,
        book: data.book || book,
        entries,
        loading: false,
      }));
    } catch (viewError) {
      if (!handleUnauthorized(viewError)) {
        setWordViewer((current) => ({
          ...current,
          loading: false,
          error: viewError.message,
        }));
      }
    } finally {
      setViewingBookId(null);
    }
  };

  const closeWordViewer = () => {
    setWordViewer((current) => ({ ...current, open: false }));
  };

  const updateWordQuery = (query) => {
    setWordViewer((current) => ({ ...current, query, visibleCount: 500 }));
  };

  const updateWordSort = (sortKey) => {
    setWordViewer((current) => ({
      ...current,
      sortKey,
      sortDirection:
        current.sortKey === sortKey && current.sortDirection === "desc" ? "asc" : "desc",
      visibleCount: 500,
    }));
  };

  const loadMoreWords = () => {
    setWordViewer((current) => ({
      ...current,
      visibleCount: current.visibleCount + 500,
    }));
  };

  const signOut = async () => {
    setStatus({ kind: "idle", text: "Signing out" });
    await logoutGatewayUser().catch(() => {});
    clearAuthSessionCache();
    setAuthUser(null);
    setProfile(null);
    setReminders([]);
    setNotificationHistory([]);
    setLearntItems([]);
    setBooks([]);
    setImportRuns([]);
    setImportStats(null);
    setLanguages([]);
    setLanguageSkills([]);
    setSkillLevels([]);
    setSelectedSkillLanguage("en");
    setSkillQuiz(null);
    setSkillQuizAnswers({});
    setSkillQuizResult(null);
    setCatalogWords([]);
    setCatalogTotal(0);
    setReminderSlots([]);
    setLearningPlan(null);
    setProgressItems([]);
    setPlanEditor(emptyPlanEditor);
    setWordViewer((current) => ({ ...current, open: false, entries: [] }));
    setStatus({ kind: "idle", text: "Signed out" });
  };



  const sortedWordRows = useMemo(() => {
    const filtered = filterWordEntries(wordViewer.entries, wordViewer.query);
    return sortWordEntries(filtered, wordViewer.sortKey, wordViewer.sortDirection);
  }, [wordViewer.entries, wordViewer.query, wordViewer.sortDirection, wordViewer.sortKey]);

  const visibleWordRows = sortedWordRows.slice(0, wordViewer.visibleCount);
  const latest = reminders[0];
  const selectedSkill = languageSkills.find(
    (item) => item.language?.code === selectedSkillLanguage
  );
  const quizAnsweredCount = skillQuiz?.questions
    ? skillQuiz.questions.filter((question) => skillQuizAnswers[question.id] !== undefined).length
    : 0;
  const quizComplete = Boolean(
    skillQuiz?.questions?.length && quizAnsweredCount === skillQuiz.questions.length
  );
  const configured = Boolean(profile?.notifications?.configured ?? profile?.telegram?.configured);
  const savedHint = profile?.telegram?.bot_token_hint
    ? `Saved token ${profile.telegram.bot_token_hint}`
    : "Paste your Telegram bot token";
  const appriseHint = profile?.apprise?.urls_hint
    ? `Saved URL ${profile.apprise.urls_hint}`
    : "One Apprise URL per line";
  const identityHeaders = Object.entries(profile?.raw_identity_headers || {});

  return {
    authUser,
    profile,
    reminders,
    notificationHistory,
    learntItems,
    books,
    importRuns,
    importStats,
    languages,
    languageSkills,
    skillLevels,
    selectedSkillLanguage,
    selectedSkill,
    skillQuiz,
    skillQuizAnswers,
    skillQuizResult,
    quizAnsweredCount,
    quizComplete,
    catalogWords,
    catalogTotal,
    reminderSlots,
    learningPlan,
    progressItems,
    notificationDays,
    authLoading,
    loading,
    booksLoading,
    importsLoading,
    languagesLoading,
    skillsLoading,
    quizLoading,
    catalogLoading,
    slotsLoading,
    planLoading,
    progressLoading,
    historyLoading,
    learntLoading,
    refreshing,
    sending,
    saving,
    savingPlan,
    rebuildingPlan,
    creatingBook,
    savingLanguage,
    savingSkill,
    generatingQuiz,
    scoringQuiz,
    savingSlots,
    bookModalOpen,
    bookForm,
    languageForm,
    catalogQuery,
    catalogLanguage,
    bookFile,
    processingBookId,
    viewingBookId,
    resettingWordId,
    togglingBookId,
    startingImport,
    kaikkiInsertMissing,
    error,
    booksError,
    importsError,
    languagesError,
    skillsError,
    quizError,
    catalogError,
    slotsError,
    planError,
    progressError,
    historyError,
    learntError,
    status,
    form,
    planEditor,
    wordViewer,
    latest,
    configured,
    savedHint,
    appriseHint,
    identityHeaders,
    visibleWordRows,
    sortedWordRows,
    startLogin,
    loadImports,
    saveSettings,
    sendTestNotification,
    updatePlanCloze,
    togglePlanContextWord,
    saveLearningPlan,
    rebuildLearningPlan,
    resetProgress,
    startFrequencyImport,
    startKaikkiChunk,
    addLanguage,
    updateLanguageForm,
    selectSkillLanguage,
    saveSkillLevel,
    generateSkillQuiz,
    updateSkillQuizAnswer,
    submitSkillQuiz,
    searchCatalog,
    loadMoreCatalogWords,
    updateCatalogQuery,
    updateCatalogLanguage,
    updateKaikkiInsertMissing,
    updateReminderSlot,
    addReminderSlot,
    removeReminderSlot,
    saveReminderSlots,
    toggleBookLearning,
    refreshDashboard,
    updateSettingsForm,
    updateNotificationDays,
    loadNotificationHistory,
    openBookModal,
    updateBookForm,
    updateBookFile,
    closeBookModal,
    createBookUpload,
    processUploadedBook,
    viewProcessedWords,
    closeWordViewer,
    updateWordQuery,
    updateWordSort,
    loadMoreWords,
    signOut,
  };
}
