import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetExamByIdQuery, useSolveExamMutation, flattenExamQuestions } from '../store/api/examsApi';
import { CheckCircle2, XCircle, Clock, Award } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SolveExam() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: exam, isLoading, error } = useGetExamByIdQuery(id!);
  const [solveExam, { isLoading: isSubmitting }] = useSolveExamMutation();

  const flatQuestions = useMemo(() => (exam ? flattenExamQuestions(exam.questions) : []), [exam]);

  const [answers, setAnswers] = useState<number[]>([]);
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (exam) {
      setAnswers(new Array(flatQuestions.length).fill(-1));
      setTimeRemaining(exam.duration * 60);
    }
  }, [exam, flatQuestions.length]);

  // Countdown timer
  useEffect(() => {
    if (timeRemaining > 0 && !isSubmitted) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmit(); // Auto-submit when time runs out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeRemaining, isSubmitted]);

  const handleAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (isSubmitted) return;

    try {
      const response = await solveExam({ id: id!, data: { answers } }).unwrap();
      setResult(response.result);
      setIsSubmitted(true);
    } catch (err: any) {
      console.error('Failed to submit exam:', err);
      toast.error(err?.data?.error?.message || t('exams.failedToSubmit'));
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{t('exams.errorLoading')}</p>
        </div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="p-6">
        <p>{t('exams.examNotFound')}</p>
      </div>
    );
  }

  // Show results if submitted
  if (isSubmitted && result) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center mb-6">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
              result.percentage >= 70 ? 'bg-green-100' : result.percentage >= 50 ? 'bg-yellow-100' : 'bg-red-100'
            }`}>
              <Award className={`w-10 h-10 ${
                result.percentage >= 70 ? 'text-green-600' : result.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
              }`} />
            </div>
            <h1 className="text-3xl font-bold mb-2">{t('exams.examResults')}</h1>
            <p className="text-gray-600">{exam.title}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">{t('exams.totalScore')}</p>
              <p className="text-2xl font-bold text-blue-600">{result.totalScore} / {result.totalPoints}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">{t('exams.percentage')}</p>
              <p className="text-2xl font-bold text-green-600">{result.percentage.toFixed(2)}%</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">{t('exams.correctAnswers')}</p>
              <p className="text-2xl font-bold text-purple-600">
                {result.answers.filter((a: any) => a.isCorrect).length} / {result.answers.length}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold mb-4">{t('exams.questionResults')}</h2>
            {result.answers.map((answer: any, index: number) => (
              <div
                key={index}
                className={`border rounded-lg p-4 ${
                  answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {answer.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <h3 className="font-semibold">{t('exams.question')} {index + 1}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    answer.isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                  }`}>
                    {answer.pointsEarned} / {flatQuestions[index]?.points ?? 0} {t('exams.points')}
                  </span>
                </div>
                <p className="text-gray-700 mb-3">{answer.question}</p>
                <div className="space-y-2">
                  {answer.options.map((option: string, optIndex: number) => (
                    <div
                      key={optIndex}
                      className={`p-2 rounded ${
                        optIndex === answer.correctAnswer
                          ? 'bg-green-200 border-2 border-green-400 font-semibold'
                          : optIndex === answer.selectedAnswer && !answer.isCorrect
                          ? 'bg-red-200 border-2 border-red-400'
                          : 'bg-gray-100'
                      }`}
                    >
                      {option}
                      {optIndex === answer.correctAnswer && (
                        <span className="ml-2 text-green-700">✓ {t('exams.correct')}</span>
                      )}
                      {optIndex === answer.selectedAnswer && optIndex !== answer.correctAnswer && (
                        <span className="ml-2 text-red-700">✗ {t('exams.yourAnswer')}</span>
                      )}
                    </div>
                  ))}
                </div>
                {!answer.isCorrect && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm">
                    <p className="font-medium text-amber-900">{t('exams.wrongAnswerExplanation')}</p>
                    <p className="text-gray-700 mt-1">
                      {t('exams.correctAnswerIs')}: <strong>{answer.options[answer.correctAnswer]}</strong>
                      {answer.correctAnswerReason?.trim() ? (
                        <> {t('exams.because')} {answer.correctAnswerReason}</>
                      ) : null}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => navigate('/exams')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {t('exams.backToExams')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show exam form
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{exam.title}</h1>
            {exam.description && (
              <p className="text-gray-600">{exam.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg">
            <Clock className="w-5 h-5 text-red-600" />
            <span className="text-red-600 font-semibold">{formatTime(timeRemaining)}</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-2">{t('exams.instructions')}</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
            <li>{t('exams.instruction1')}</li>
            <li>{t('exams.instruction2')}</li>
            <li>{t('exams.instruction3')}</li>
          </ul>
        </div>

        {/* Questions: show passage then sub-questions for partial items */}
        <div className="space-y-6">
          {(() => {
            let answerIndex = 0;
            let displayNumber = 0;
            return exam.questions.map((item, itemIdx) => {
              const type = item.type || 'individual';
              if (type === 'individual') {
                const question = flatQuestions[answerIndex];
                if (!question) return null;
                displayNumber++;
                const qi = answerIndex++;
                return (
                  <div key={itemIdx} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold">
                        {t('exams.question')} {displayNumber}: {question.question}
                      </h3>
                      <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {question.points} {t('exams.points')}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {question.options.map((option, optionIndex) => (
                        <label
                          key={optionIndex}
                          className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                            answers[qi] === optionIndex ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50 border-gray-200'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`question-${qi}`}
                            value={optionIndex}
                            checked={answers[qi] === optionIndex}
                            onChange={() => handleAnswerChange(qi, optionIndex)}
                            className="mr-3"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              }
              const part = item as { type: 'partial'; passage: string; subQuestions: Array<{ question: string; options: string[]; correctAnswer: number; points: number }> };
              return (
                <div key={itemIdx} className="border-2 border-amber-200 rounded-lg p-4 bg-amber-50/30">
                  <div className="mb-4 p-3 bg-white rounded border border-amber-200">
                    <p className="text-sm font-medium text-amber-800 mb-1">{t('questions.typePartial')}</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{part.passage}</p>
                  </div>
                  {(part.subQuestions || []).map((_sq, sIdx) => {
                    const question = flatQuestions[answerIndex];
                    if (!question) return null;
                    displayNumber++;
                    const qi = answerIndex++;
                    return (
                      <div key={`${itemIdx}-${sIdx}`} className="border rounded-lg p-4 bg-white mt-3">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-lg font-semibold">
                            {t('exams.question')} {displayNumber}: {question.question}
                          </h3>
                          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
                            {question.points} {t('exams.points')}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => (
                            <label
                              key={optionIndex}
                              className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                                answers[qi] === optionIndex ? 'bg-blue-50 border-blue-500' : 'hover:bg-gray-50 border-gray-200'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`question-${qi}`}
                                value={optionIndex}
                                checked={answers[qi] === optionIndex}
                                onChange={() => handleAnswerChange(qi, optionIndex)}
                                className="mr-3"
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            });
          })()}
        </div>

        {/* Submit Button */}
        <div className="mt-6 flex justify-between items-center">
          <p className="text-sm text-gray-600">
            {t('exams.answeredQuestions')}: {answers.filter(a => a !== -1).length} / {flatQuestions.length}
          </p>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || timeRemaining === 0}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? t('common.loading') : t('exams.submitExam')}
          </button>
        </div>
      </div>
    </div>
  );
}
