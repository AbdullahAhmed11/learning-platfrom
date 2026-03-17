import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetStudentMistakesQuery, useGetStudentByIdQuery } from '../store/api/studentsApi';
import { ArrowLeft, XCircle, CheckCircle2 } from 'lucide-react';

export default function StudentMistakes() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: student } = useGetStudentByIdQuery(id!);
  const { data: mistakes, isLoading, error } = useGetStudentMistakesQuery(id!);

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
          <p className="text-red-800 font-medium">{t('students.errorLoadingMistakes')}</p>
        </div>
      </div>
    );
  }

  // Group mistakes by exam
  const mistakesByExam = mistakes?.reduce((acc, mistake) => {
    const examId = mistake.examId;
    if (!acc[examId]) {
      acc[examId] = {
        examTitle: mistake.examTitle,
        mistakes: [] as typeof mistakes,
      };
    }
    acc[examId].mistakes.push(mistake);
    return acc;
  }, {} as Record<string, { examTitle: string; mistakes: Array<typeof mistakes[number]> }>);

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/students')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={20} />
          {t('common.back')}
        </button>
        <h1 className="text-3xl font-bold">
          {t('students.studentMistakes')} - {student?.username || id}
        </h1>
        <p className="text-gray-600 mt-2">{t('students.studentMistakesDescription')}</p>
      </div>

      {mistakes && mistakes.length > 0 ? (
        <div className="space-y-6">
          {Object.entries(mistakesByExam || {}).map(([examId, examData]) => (
            <div key={examId} className="bg-white rounded-lg shadow border border-gray-200">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xl font-semibold">{examData.examTitle}</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {t('students.totalMistakes')}: {examData.mistakes.length}
                </p>
              </div>
              <div className="p-4 space-y-4">
                {examData.mistakes.map((mistake) => (
                  <div
                    key={mistake.id}
                    className="border border-red-200 rounded-lg p-4 bg-red-50"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h3 className="font-semibold">
                          {t('students.question')} {mistake.questionIndex + 1}
                        </h3>
                      </div>
                      <span className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-sm font-medium">
                        {mistake.points} {t('students.points')}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-4 font-medium">{mistake.question}</p>
                    <div className="space-y-2">
                      {mistake.options.map((option, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded ${
                            index === mistake.correctAnswer
                              ? 'bg-green-200 border-2 border-green-400 font-semibold'
                              : index === mistake.selectedAnswer
                              ? 'bg-red-200 border-2 border-red-400'
                              : 'bg-gray-100'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{option}</span>
                            <div className="flex items-center gap-2">
                              {index === mistake.correctAnswer && (
                                <span className="text-green-700 flex items-center gap-1">
                                  <CheckCircle2 size={16} />
                                  {t('students.correct')}
                                </span>
                              )}
                              {index === mistake.selectedAnswer && index !== mistake.correctAnswer && (
                                <span className="text-red-700 flex items-center gap-1">
                                  <XCircle size={16} />
                                  {t('students.yourAnswer')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 text-sm text-gray-500">
                      {t('students.submittedAt')}: {new Date(mistake.submittedAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg">{t('students.noMistakesFound')}</p>
        </div>
      )}
    </div>
  );
}
