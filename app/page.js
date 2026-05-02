"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BellRing,
  BookOpen,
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

export default function Home() {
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
  } = useVocabuildaryDashboard();

  const navItems = useMemo(
    () => [
      { href: "#today", label: "Today", icon: HomeIcon },
      { href: "#learnt", label: "Learnt", icon: BookOpen },
      { href: "#notifications", label: "Past", icon: History },
      { href: "#plan", label: "Plan", icon: Target },
      { href: "#catalog", label: "Catalog", icon: Search },
      { href: "#settings", label: "Settings", icon: Settings },
    ],
    []
  );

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
        tone: "maize",
      },
      {
        icon: Sparkles,
        label: "Latest sent",
        value: latest?.word || "Waiting",
        tone: "clay",
      },
      {
        icon: Percent,
        label: "Tracked words",
        value: progressItems.length ? progressItems.length.toLocaleString() : "None",
        tone: "leaf",
      },
    ],
    [configured, latest, learningPlan, profile, progressItems.length]
  );

  if (authLoading || !authUser) {
    return <LoginScreen loading={authLoading} onLogin={startLogin} status={status} />;
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="paper-grain" />
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10">
        <header className="app-header">
          <div>
            <p className="eyebrow">Vocabulary relay</p>
            <h1>Vocabuildary</h1>
          </div>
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

        <DashboardNav items={navItems} />

        <TodayWordHero
          plan={learningPlan}
          loading={planLoading}
          error={planError}
          configured={configured}
          sending={sending}
          refreshing={refreshing || loading || planLoading || progressLoading}
          onSendTest={sendTestNotification}
          onRefresh={refreshDashboard}
        />

        <section className="stats-grid" aria-label="Reminder summary">
          {stats.map((item) => (
            <Stat key={item.label} {...item} />
          ))}
        </section>

        <section className="tab-grid">
          <LearntWordsPanel
            items={learntItems}
            loading={learntLoading}
            error={learntError}
            onReset={resetProgress}
            resettingWordId={resettingWordId}
          />
          <NotificationHistoryPanel
            items={notificationHistory}
            days={notificationDays}
            loading={historyLoading}
            error={historyError}
            onDaysChange={updateNotificationDays}
            onRefresh={(event) => {
              event.preventDefault();
              loadNotificationHistory({ days: notificationDays });
            }}
          />
        </section>

        <div id="imports">
          <DictionaryImportsPanel
            stats={importStats}
            runs={importRuns}
            loading={importsLoading}
            error={importsError}
            starting={startingImport}
            insertMissing={kaikkiInsertMissing}
            onInsertMissingChange={updateKaikkiInsertMissing}
            onRefresh={() => loadImports()}
            onStartFrequency={startFrequencyImport}
            onStartKaikkiChunk={startKaikkiChunk}
          />
        </div>

        <section className="catalog-grid">
          <LanguagesPanel
            languages={languages}
            loading={languagesLoading}
            error={languagesError}
            form={languageForm}
            saving={savingLanguage}
            onFormChange={updateLanguageForm}
            onSubmit={addLanguage}
          />
          <ReminderSlotsPanel
            slots={reminderSlots}
            loading={slotsLoading}
            saving={savingSlots}
            error={slotsError}
            onAdd={addReminderSlot}
            onRemove={removeReminderSlot}
            onChange={updateReminderSlot}
            onSave={saveReminderSlots}
          />
        </section>

        <div id="catalog">
          <WordCatalogPanel
            languages={languages}
            words={catalogWords}
            total={catalogTotal}
            query={catalogQuery}
            language={catalogLanguage}
            loading={catalogLoading}
            error={catalogError}
            onQueryChange={updateCatalogQuery}
            onLanguageChange={updateCatalogLanguage}
            onSearch={searchCatalog}
            onLoadMore={loadMoreCatalogWords}
          />
        </div>

        <SkillsPanel
          skills={languageSkills}
          levels={skillLevels}
          selectedLanguage={selectedSkillLanguage}
          selectedSkill={selectedSkill}
          quiz={skillQuiz}
          answers={skillQuizAnswers}
          result={skillQuizResult}
          answeredCount={quizAnsweredCount}
          quizComplete={quizComplete}
          loading={skillsLoading}
          quizLoading={quizLoading}
          savingLevel={savingSkill}
          generating={generatingQuiz}
          scoring={scoringQuiz}
          error={skillsError}
          quizError={quizError}
          onSelectLanguage={selectSkillLanguage}
          onSaveLevel={saveSkillLevel}
          onGenerateQuiz={generateSkillQuiz}
          onAnswer={updateSkillQuizAnswer}
          onSubmitQuiz={submitSkillQuiz}
        />

        <section className="learning-grid" id="plan">
          <LearningPlanPanel
            plan={learningPlan}
            loading={planLoading}
            error={planError}
            progressItems={progressItems}
            editor={planEditor}
            saving={savingPlan}
            rebuilding={rebuildingPlan}
            onClozeChange={updatePlanCloze}
            onContextToggle={togglePlanContextWord}
            onSave={saveLearningPlan}
            onRebuild={rebuildLearningPlan}
          />
          <ProgressPanel
            items={progressItems}
            loading={progressLoading}
            error={progressError}
            onReset={resetProgress}
            resettingWordId={resettingWordId}
          />
        </section>

        <BookLibrary
          books={books}
          loading={booksLoading}
          error={booksError}
          onAdd={openBookModal}
          onProcess={processUploadedBook}
          onView={viewProcessedWords}
          onToggleLearning={toggleBookLearning}
          processingBookId={processingBookId}
          viewingBookId={viewingBookId}
          togglingBookId={togglingBookId}
        />

        <section className="workspace-grid" id="settings">
          <SettingsPanel
            form={form}
            saving={saving}
            configured={configured}
            savedHint={savedHint}
            appriseHint={appriseHint}
            onSubmit={saveSettings}
            onFormChange={updateSettingsForm}
          />

          <section className="timeline-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Newest first</p>
                <h2>Last 5 Reminded Words</h2>
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={status.text}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="panel-note"
                >
                  {status.text}
                </motion.span>
              </AnimatePresence>
            </div>
            <ReminderList items={reminders} loading={loading} error={error} />
          </section>
        </section>

        <IdentityPanel profile={profile} identityHeaders={identityHeaders} />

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
