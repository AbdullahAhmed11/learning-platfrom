import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useGetChallengeByIdQuery,
  useGetChallengeQuestionsQuery,
  useSubmitChallengeMutation,
} from '../store/api/challengesApi';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ChallengeQuestion } from '../store/api/challengesApi';

/** Flatten challenge questions into a list of { question, options, points } for answer indexing */
function flattenChallengeQuestions(questions: ChallengeQuestion[]): { question: string; options: string[]; points: number }[] {
  const out: { question: string; options: string[]; points: number }[] = [];
  for (const q of questions) {
    if (q.type === 'individual' && q.question && q.options) {
      out.push({ question: q.question, options: q.options, points: q.points ?? 10 });
    } else if (q.type === 'partial' && q.subQuestions) {
      for (const sq of q.subQuestions) {
        out.push({ question: sq.question, options: sq.options, points: sq.points });
      }
    }
  }
  return out;
}

export default function ChallengePlay() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: challenge, isLoading: loadingChallenge, error: errorChallenge } = useGetChallengeByIdQuery(id!, { skip: !id });
  const { data: questions = [], isLoading: loadingQuestions } = useGetChallengeQuestionsQuery(id!, { skip: !id });
  const [submitChallenge, { isLoading: isSubmitting }] = useSubmitChallengeMutation();

  const flatQuestions = useMemo(() => flattenChallengeQuestions(questions), [questions]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (flatQuestions.length > 0) setAnswers(new Array(flatQuestions.length).fill(-1));
  }, [flatQuestions.length]);

  const handleAnswerChange = (index: number, value: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      if (next.length !== flatQuestions.length) next.length = flatQuestions.length;
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!id || isSubmitted) return;
    const filled = answers.length >= flatQuestions.length ? answers : new Array(flatQuestions.length).fill(-1);
    const toSend = filled.map((a) => (a < 0 ? 0 : a));
    try {
      const res = await submitChallenge({ challengeId: id, answers: toSend }).unwrap();
      setResult(res);
      setIsSubmitted(true);
    } catch (err: any) {
      toast.error(err?.data?.error?.message || t('challenges.failedToSubmit'));
    }
  };

  if (!id) {
    return (
      <div className="p-6">
        <p>{t('challenges.invalidChallenge')}</p>
      </div>
    );
  }

  if (loadingChallenge || loadingQuestions) {
    return (
      <div className="p-6">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (errorChallenge || !challenge) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{t('challenges.challengeNotFound')}</p>
        </div>
        <button onClick={() => navigate('/challenges')} className="mt-4 text-blue-600 hover:underline">
          {t('challenges.backToChallenges')}
        </button>
      </div>
    );
  }

  if (flatQuestions.length === 0 && !isSubmitted) {
    return (
      <div className="p-6">
        <p>{t('challenges.noQuestions')}</p>
        <button onClick={() => navigate('/challenges')} className="mt-4 text-blue-600 hover:underline">
          {t('challenges.backToChallenges')}
        </button>
      </div>
    );
  }

  // Results screen
  if (isSubmitted && result) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="text-center mb-6">
            <div
              className={`inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 ${
                result.percentage >= 70 ? 'bg-green-100' : result.percentage >= 50 ? 'bg-yellow-100' : 'bg-red-100'
              }`}
            >
              <Award
                className={`w-10 h-10 ${
                  result.percentage >= 70 ? 'text-green-600' : result.percentage >= 50 ? 'text-yellow-600' : 'text-red-600'
                }`}
              />
            </div>
            <h1 className="text-2xl font-bold mb-2">{t('challenges.results')}</h1>
            <p className="text-gray-600">
              {challenge.challengerName} vs {challenge.challengedName}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600 mb-1">{t('challenges.yourScore')}</p>
              <p className="text-2xl font-bold text-blue-600">
                {result.score} / {result.totalPoints}
              </p>
              <p className="text-lg font-semibold text-gray-700">{result.percentage}%</p>
            </div>
            {result.opponentResult && (
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600 mb-1">{t('challenges.opponentScore')}</p>
                <p className="text-2xl font-bold text-gray-700">
                  {result.opponentResult.score} / {result.opponentResult.totalPoints}
                </p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => navigate('/challenges')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {t('challenges.backToChallenges')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Ensure answers array length
  const answerList = answers.length === flatQuestions.length ? answers : new Array(flatQuestions.length).fill(-1);

  // Play screen: one question per "slot" (individual or sub-question)
  let slotIndex = 0;
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">{t('challenges.challenge')}</h1>
          <p className="text-gray-600">
            {challenge.challengerName} vs {challenge.challengedName}
          </p>
        </div>

        <div className="space-y-6">
          {questions.map((q, qIdx) => {
            if (q.type === 'individual' && q.question && q.options) {
              const idx = slotIndex++;
              const pts = q.points ?? 10;
              return (
                <div key={q.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold">
                      {t('exams.question')} {idx + 1}: {q.question}
                    </h3>
                    <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">{pts} pts</span>
                  </div>
                  <div className="space-y-2">
                    {q.options.map((opt, oi) => (
                      <label
                        key={oi}
                        className={`flex items-center p-3 border rounded-lg cursor-pointer ${
                          answerList[idx] === oi ? 'bg-blue-50 border-blue-500' : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`q-${idx}`}
                          checked={answerList[idx] === oi}
                          onChange={() => handleAnswerChange(idx, oi)}
                          className="mr-3"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              );
            }
            if (q.type === 'partial' && q.passage && q.subQuestions) {
              return (
                <div key={q.id} className="border-2 border-amber-200 rounded-lg p-4 bg-amber-50/30">
                  <div className="mb-4 p-3 bg-white rounded border">
                    <p className="text-sm text-amber-800 font-medium mb-1">{t('questions.passage')}</p>
                    <p className="text-gray-700 whitespace-pre-wrap">{q.passage}</p>
                  </div>
                  {q.subQuestions.map((sq, sqi) => {
                    const idx = slotIndex++;
                    return (
                      <div key={sqi} className="border rounded-lg p-4 bg-white mt-3">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-lg font-semibold">
                            {t('exams.question')} {idx + 1}: {sq.question}
                          </h3>
                          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">{sq.points} pts</span>
                        </div>
                        <div className="space-y-2">
                          {sq.options.map((opt, oi) => (
                            <label
                              key={oi}
                              className={`flex items-center p-3 border rounded-lg cursor-pointer ${
                                answerList[idx] === oi ? 'bg-blue-50 border-blue-500' : 'border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${idx}`}
                                checked={answerList[idx] === oi}
                                onChange={() => handleAnswerChange(idx, oi)}
                                className="mr-3"
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            }
            return null;
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
          >
            {isSubmitting ? t('common.loading') : t('challenges.submit')}
          </button>
        </div>
      </div>
    </div>
  );
}
