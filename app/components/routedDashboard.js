"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  BellRing,
  BookMarked,
  BookOpen,
  GraduationCap,
  History,
  Home as HomeIcon,
  LogOut,
  Percent,
  Search,
  Settings,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { useMemo } from "react";
import { AddBookModal, BookLibrary, WordsModal } from "@/app/components/bookPanels";
import {
  DictionaryImportsPanel,
  LanguagesPanel,
  ReminderSlotsPanel,
  WordCatalogPanel,
} from "@/app/components/catalogPanels";
import {
  DashboardNav,
  LoginScreen,
  NotificationHistoryPanel,
  ReminderList,
  Stat,
  StatusPill,
  TodayWordHero,
} from "@/app/components/dashboardPrimitives";
import { LearntWordsPanel, LearningPlanPanel, ProgressPanel } from "@/app/components/learningPanels";
import { IdentityPanel, SettingsPanel } from "@/app/components/settingsPanels";
import { SkillsPanel } from "@/app/components/skillsPanels";
import { useVocabuildaryDashboard } from "@/app/hooks/useVocabuildaryDashboard";
import { displayName } from "@/lib/uiHelpers";

const NAV_ITEMS = [
  { href: "/today", label: "Today", icon: HomeIcon },
  { href: "/library", label: "Library", icon: BookMarked },
  { href: "/learnt", label: "Learnt", icon: GraduationCap },
  { href: "/past", label: "Past", icon: History },
  { href: "/plan", label: "Plan", icon: Target },
  { href: "/catalog", label: "Catalog", icon: Search },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function RoutedDashboard({ page }) {
  const dashboard = useVocabuildaryDashboard();

  const {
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
    updateNotificationDays,
    loadNotificationHistory,
    addReminderSlot,
    removeReminderSlot,
    saveReminderSlots,
    toggleBookLearning,
    refreshDashboard,
    updateSettingsForm,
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
  } = dashboard;

  const stats = useMemo(
    () => [
      {
        icon: BellRing,
        label: "Delivery",
        value: configured
          ? `${profile?.notifications?.provider === "apprise" ? "Apprise" : "Telegram"} ready`
          : "Needs setup",
        tone: "leaf",
      },
      {
        icon: Target,
        label: "Today's word",
        value: learningPlan?.new_word?.word || "Waiting",
        tone: "brass",
      },
      {
        icon: Sparkles,
        label: "Latest sent",
        value: latest?.word || "Waiting",
        tone: "wine",
      },
      {
        icon: Percent,
        label: "Tracked words",
        value: progressItems.length ? progressItems.length.toLocaleString() : "None",
        tone: "ink",
      },
    ],
    [configured, latest, learningPlan, profile, progressItems.length]
  );

  if (authLoading || !authUser) {
    return <LoginScreen loading={authLoading} onLogin={startLogin} status={status} />;
  }

  const common = {
    addReminderSlot,
    addLanguage,
    appriseHint,
    bookFile,
    bookForm,
    books,
    booksError,
    booksLoading,
    catalogError,
    catalogLanguage,
    catalogLoading,
    catalogQuery,
    catalogTotal,
    catalogWords,
    closeBookModal,
    configured,
    createBookUpload,
    error,
    form,
    generateSkillQuiz,
    generatingQuiz,
    historyError,
    historyLoading,
    identityHeaders,
    importRuns,
    importStats,
    importsError,
    importsLoading,
    kaikkiInsertMissing,
    languageForm,
    languageSkills,
    languages,
    languagesError,
    languagesLoading,
    latest,
    learntError,
    learntItems,
    learntLoading,
    learningPlan,
    loadImports,
    loadMoreCatalogWords,
    loadNotificationHistory,
    loading,
    notificationDays,
    notificationHistory,
    openBookModal,
    planEditor,
    planError,
    planLoading,
    processUploadedBook,
    processingBookId,
    profile,
    progressError,
    progressItems,
    progressLoading,
    quizAnsweredCount,
    quizComplete,
    quizError,
    quizLoading,
    rebuildingPlan,
    rebuildLearningPlan,
    refreshDashboard,
    refreshing,
    reminderSlots,
    removeReminderSlot,
    reminders,
    resetProgress,
    resettingWordId,
    savedHint,
    saveLearningPlan,
    saveReminderSlots,
    saveSettings,
    saveSkillLevel,
    saving,
    savingLanguage,
    savingPlan,
    savingSkill,
    savingSlots,
    scoringQuiz,
    searchCatalog,
    selectSkillLanguage,
    selectedSkill,
    selectedSkillLanguage,
    sendTestNotification,
    sending,
    skillLevels,
    skillQuiz,
    skillQuizAnswers,
    skillQuizResult,
    skillsError,
    skillsLoading,
    slotsError,
    slotsLoading,
    startFrequencyImport,
    startKaikkiChunk,
    startingImport,
    status,
    stats,
    submitSkillQuiz,
    toggleBookLearning,
    togglePlanContextWord,
    togglingBookId,
    updateBookFile,
    updateBookForm,
    updateCatalogLanguage,
    updateCatalogQuery,
    updateKaikkiInsertMissing,
    updateLanguageForm,
    updateNotificationDays,
    updatePlanCloze,
    updateReminderSlot,
    updateSettingsForm,
    updateSkillQuizAnswer,
    viewingBookId,
    viewProcessedWords,
  };

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="library-backdrop" />
      <div className="paper-grain" />
      <section className="app-shell">
        <header className="app-header">
          <Link className="brand-lockup" href="/today" aria-label="Vocabuildary today">
            <p className="eyebrow">Vocabulary relay</p>
            <h1>Vocabuildary</h1>
          </Link>
          <div className="header-actions">
            <div className="user-chip">
              <UserRound size={16} />
              <span>{displayName(authUser)}</span>
            </div>
            <StatusPill status={status} />
            <button type="button" className="icon-button" onClick={signOut} title="Sign out">
              <LogOut size={19} />
            </button>
          </div>
        </header>

        <DashboardNav items={NAV_ITEMS} activeHref={`/${page}`} />

        <motion.div
          key={page}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="page-stage"
        >
          <PageContent page={page} data={common} />
        </motion.div>

        <AnimatePresence>
          {bookModalOpen ? (
            <AddBookModal
              open={bookModalOpen}
              form={bookForm}
              file={bookFile}
              submitting={creatingBook}
              onClose={closeBookModal}
              onFileChange={(event) => updateBookFile(event.target.files?.[0] || null)}
              onFormChange={updateBookForm}
              onSubmit={createBookUpload}
            />
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {wordViewer.open ? (
            <WordsModal
              viewer={wordViewer}
              rows={visibleWordRows}
              totalRows={sortedWordRows.length}
              onClose={closeWordViewer}
              onQueryChange={updateWordQuery}
              onSort={updateWordSort}
              onLoadMore={loadMoreWords}
            />
          ) : null}
        </AnimatePresence>
      </section>
    </main>
  );
}

function PageContent({ page, data }) {
  switch (page) {
    case "library":
      return <LibraryPage data={data} />;
    case "learnt":
      return <LearntPage data={data} />;
    case "past":
      return <PastPage data={data} />;
    case "plan":
      return <PlanPage data={data} />;
    case "catalog":
      return <CatalogPage data={data} />;
    case "settings":
      return <SettingsPage data={data} />;
    case "today":
    default:
      return <TodayPage data={data} />;
  }
}

function TodayPage({ data }) {
  return (
    <>
      <TodayWordHero
        plan={data.learningPlan}
        loading={data.planLoading}
        error={data.planError}
        configured={data.configured}
        sending={data.sending}
        refreshing={data.refreshing || data.loading || data.planLoading || data.progressLoading}
        onSendTest={data.sendTestNotification}
        onRefresh={data.refreshDashboard}
      />
      <section className="stats-grid" aria-label="Reminder summary">
        {data.stats.map((item) => (
          <Stat key={item.label} {...item} />
        ))}
      </section>
      <section className="two-column-grid">
        <section className="timeline-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Newest first</p>
              <h2>Last 5 Reminded Words</h2>
            </div>
            <AnimatePresence mode="wait">
              <motion.span
                key={data.status.text}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="panel-note"
              >
                {data.status.text}
              </motion.span>
            </AnimatePresence>
          </div>
          <ReminderList items={data.reminders} loading={data.loading} error={data.error} />
        </section>
        <ProgressPanel
          items={data.progressItems}
          loading={data.progressLoading}
          error={data.progressError}
          onReset={data.resetProgress}
          resettingWordId={data.resettingWordId}
        />
      </section>
    </>
  );
}

function LibraryPage({ data }) {
  return (
    <BookLibrary
      books={data.books}
      loading={data.booksLoading}
      error={data.booksError}
      onAdd={data.openBookModal}
      onProcess={data.processUploadedBook}
      onView={data.viewProcessedWords}
      onToggleLearning={data.toggleBookLearning}
      processingBookId={data.processingBookId}
      viewingBookId={data.viewingBookId}
      togglingBookId={data.togglingBookId}
    />
  );
}

function LearntPage({ data }) {
  return (
    <section className="two-column-grid">
      <LearntWordsPanel
        items={data.learntItems}
        loading={data.learntLoading}
        error={data.learntError}
        onReset={data.resetProgress}
        resettingWordId={data.resettingWordId}
      />
      <ProgressPanel
        items={data.progressItems}
        loading={data.progressLoading}
        error={data.progressError}
        onReset={data.resetProgress}
        resettingWordId={data.resettingWordId}
      />
    </section>
  );
}

function PastPage({ data }) {
  return (
    <section className="two-column-grid wide-left">
      <NotificationHistoryPanel
        items={data.notificationHistory}
        days={data.notificationDays}
        loading={data.historyLoading}
        error={data.historyError}
        onDaysChange={data.updateNotificationDays}
        onRefresh={(event) => {
          event.preventDefault();
          data.loadNotificationHistory({ days: data.notificationDays });
        }}
      />
      <section className="timeline-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Recent</p>
            <h2>Latest Delivery</h2>
          </div>
          <History size={22} />
        </div>
        <ReminderList items={data.reminders} loading={data.loading} error={data.error} />
      </section>
    </section>
  );
}

function PlanPage({ data }) {
  return (
    <>
      <section className="learning-grid">
        <LearningPlanPanel
          plan={data.learningPlan}
          loading={data.planLoading}
          error={data.planError}
          progressItems={data.progressItems}
          editor={data.planEditor}
          saving={data.savingPlan}
          rebuilding={data.rebuildingPlan}
          onClozeChange={data.updatePlanCloze}
          onContextToggle={data.togglePlanContextWord}
          onSave={data.saveLearningPlan}
          onRebuild={data.rebuildLearningPlan}
        />
        <ReminderSlotsPanel
          slots={data.reminderSlots}
          loading={data.slotsLoading}
          saving={data.savingSlots}
          error={data.slotsError}
          onAdd={data.addReminderSlot}
          onRemove={data.removeReminderSlot}
          onChange={data.updateReminderSlot}
          onSave={data.saveReminderSlots}
        />
      </section>
      <SkillsPanel
        skills={data.languageSkills}
        levels={data.skillLevels}
        selectedLanguage={data.selectedSkillLanguage}
        selectedSkill={data.selectedSkill}
        quiz={data.skillQuiz}
        answers={data.skillQuizAnswers}
        result={data.skillQuizResult}
        answeredCount={data.quizAnsweredCount}
        quizComplete={data.quizComplete}
        loading={data.skillsLoading}
        quizLoading={data.quizLoading}
        savingLevel={data.savingSkill}
        generating={data.generatingQuiz}
        scoring={data.scoringQuiz}
        error={data.skillsError}
        quizError={data.quizError}
        onSelectLanguage={data.selectSkillLanguage}
        onSaveLevel={data.saveSkillLevel}
        onGenerateQuiz={data.generateSkillQuiz}
        onAnswer={data.updateSkillQuizAnswer}
        onSubmitQuiz={data.submitSkillQuiz}
      />
    </>
  );
}

function CatalogPage({ data }) {
  return (
    <>
      <section className="catalog-grid">
        <LanguagesPanel
          languages={data.languages}
          loading={data.languagesLoading}
          error={data.languagesError}
          form={data.languageForm}
          saving={data.savingLanguage}
          onFormChange={data.updateLanguageForm}
          onSubmit={data.addLanguage}
        />
        <DictionaryImportsPanel
          stats={data.importStats}
          runs={data.importRuns}
          loading={data.importsLoading}
          error={data.importsError}
          starting={data.startingImport}
          insertMissing={data.kaikkiInsertMissing}
          onInsertMissingChange={data.updateKaikkiInsertMissing}
          onRefresh={() => data.loadImports()}
          onStartFrequency={data.startFrequencyImport}
          onStartKaikkiChunk={data.startKaikkiChunk}
        />
      </section>
      <WordCatalogPanel
        languages={data.languages}
        words={data.catalogWords}
        total={data.catalogTotal}
        query={data.catalogQuery}
        language={data.catalogLanguage}
        loading={data.catalogLoading}
        error={data.catalogError}
        onQueryChange={data.updateCatalogQuery}
        onLanguageChange={data.updateCatalogLanguage}
        onSearch={data.searchCatalog}
        onLoadMore={data.loadMoreCatalogWords}
      />
    </>
  );
}

function SettingsPage({ data }) {
  return (
    <>
      <section className="workspace-grid">
        <SettingsPanel
          form={data.form}
          languages={data.languages}
          skills={data.languageSkills}
          levels={data.skillLevels}
          saving={data.saving}
          configured={data.configured}
          savedHint={data.savedHint}
          appriseHint={data.appriseHint}
          onSubmit={data.saveSettings}
          onFormChange={data.updateSettingsForm}
        />
        <IdentityPanel profile={data.profile} identityHeaders={data.identityHeaders} />
      </section>
      <section className="timeline-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Session</p>
            <h2>Status</h2>
          </div>
          <StatusPill status={data.status} />
        </div>
        <ReminderList items={data.reminders} loading={data.loading} error={data.error} />
      </section>
    </>
  );
}
