"use client";

import {
  Brain,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Save,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { formatNumber } from "@/lib/uiHelpers";

function bandLabel(band) {
  if (!band) return "No frequency band";
  const min = formatNumber(band.min_frequency_rank);
  const max = formatNumber(band.max_frequency_rank);
  return `${min}-${max}`;
}

function levelLabel(level) {
  if (!level) return "Not set";
  return `${level.level_code} (${level.source})`;
}

export function SkillsPanel({
  skills,
  levels,
  selectedLanguage,
  selectedSkill,
  quiz,
  answers,
  result,
  answeredCount,
  quizComplete,
  loading,
  quizLoading,
  savingLevel,
  generating,
  scoring,
  error,
  quizError,
  onSelectLanguage,
  onSaveLevel,
  onGenerateQuiz,
  onAnswer,
  onSubmitQuiz,
}) {
  const resultByQuestion = new Map(
    (result?.answers || []).map((answer) => [Number(answer.question_id), answer])
  );
  const activeLevel = selectedSkill?.level?.level_code || "";

  return (
    <section className="skills-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Skills</p>
          <h2>Language Levels</h2>
        </div>
        <GraduationCap size={24} />
      </div>

      {error ? (
        <div className="timeline-empty is-error compact-empty">
          <TriangleAlert size={20} />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="skill-tabs" role="tablist" aria-label="Skill languages">
        {loading && !skills.length ? (
          <div className="timeline-empty compact-empty">
            <Loader2 className="animate-spin" size={20} />
            <span>Loading skills</span>
          </div>
        ) : skills.length ? (
          skills.map((skill) => {
            const language = skill.language || {};
            const active = language.code === selectedLanguage;
            return (
              <button
                type="button"
                role="tab"
                aria-selected={active}
                className={`skill-tab${active ? " is-active" : ""}`}
                key={language.code}
                onClick={() => onSelectLanguage(language.code)}
              >
                <strong>{language.code}</strong>
                <span>{language.name}</span>
              </button>
            );
          })
        ) : (
          <div className="timeline-empty compact-empty">
            <Sparkles size={20} />
            <span>No languages available.</span>
          </div>
        )}
      </div>

      {selectedSkill ? (
        <div className="skill-body">
          <div className="skill-summary">
            <article>
              <span>Current level</span>
              <strong>{levelLabel(selectedSkill.level)}</strong>
            </article>
            <article>
              <span>Word frequency ranks</span>
              <strong>{bandLabel(selectedSkill.frequency_band)}</strong>
            </article>
            <article>
              <span>Quiz</span>
              <strong>{selectedSkill.quiz_available ? selectedSkill.quiz_source : "None"}</strong>
            </article>
          </div>

          <div className="level-picker" aria-label="Set language level">
            {levels.map((level) => {
              const active = activeLevel === level.code;
              const saving = savingLevel === level.code;
              return (
                <button
                  type="button"
                  className={`level-button${active ? " is-active" : ""}`}
                  key={level.code}
                  onClick={() => onSaveLevel(level.code)}
                  disabled={Boolean(savingLevel)}
                  title={level.description}
                >
                  {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                  <span>{level.code}</span>
                </button>
              );
            })}
          </div>

          <div className="quiz-heading">
            <div>
              <p className="eyebrow">Placement</p>
              <h3>{quiz?.title || "Quiz"}</h3>
            </div>
            <button
              type="button"
              className="primary-button compact-button"
              onClick={onGenerateQuiz}
              disabled={generating}
            >
              {generating ? <Loader2 className="animate-spin" size={17} /> : <Brain size={17} />}
              <span>Generate Quiz</span>
            </button>
          </div>

          {quizError ? (
            <div className="timeline-empty is-error compact-empty">
              <TriangleAlert size={20} />
              <span>{quizError}</span>
            </div>
          ) : null}

          {quizLoading ? (
            <div className="timeline-empty compact-empty">
              <Loader2 className="animate-spin" size={20} />
              <span>Loading quiz</span>
            </div>
          ) : quiz?.questions?.length ? (
            <form className="quiz-form" onSubmit={onSubmitQuiz}>
              <div className="quiz-progress">
                <span>
                  {answeredCount}/{quiz.questions.length} answered
                </span>
                {result ? (
                  <strong>
                    {result.level_code} from {result.score}/{result.total}
                  </strong>
                ) : null}
              </div>

              <div className="quiz-question-list">
                {quiz.questions.map((question) => {
                  const questionResult = resultByQuestion.get(Number(question.id));
                  return (
                    <fieldset className="quiz-question" key={question.id}>
                      <legend>
                        <span>{question.position}</span>
                        {question.question_text}
                      </legend>
                      <div className="quiz-options">
                        {question.options.map((option, optionIndex) => {
                          const selected = Number(answers[question.id]) === optionIndex;
                          const correct =
                            questionResult && questionResult.correct_option_index === optionIndex;
                          const wrong = questionResult && selected && !questionResult.correct;
                          return (
                            <label
                              className={`quiz-option${selected ? " is-selected" : ""}${
                                correct ? " is-correct" : ""
                              }${wrong ? " is-wrong" : ""}`}
                              key={`${question.id}-${option}`}
                            >
                              <input
                                type="radio"
                                name={`question-${question.id}`}
                                checked={selected}
                                onChange={() => onAnswer(question.id, optionIndex)}
                              />
                              <span>{option}</span>
                              {correct ? <CheckCircle2 size={16} /> : null}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </div>

              <button
                type="submit"
                className="primary-button compact-button"
                disabled={!quizComplete || scoring}
              >
                {scoring ? <Loader2 className="animate-spin" size={17} /> : <CheckCircle2 size={17} />}
                <span>{scoring ? "Scoring" : "Score Quiz"}</span>
              </button>
            </form>
          ) : (
            <div className="timeline-empty compact-empty">
              <Brain size={20} />
              <span>No quiz saved for this language.</span>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
