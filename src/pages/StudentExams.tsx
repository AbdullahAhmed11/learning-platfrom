import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetStudentExamsQuery, useGetStudentByIdQuery } from '../store/api/studentsApi';
import {
  useGetStudentFreeExamsQuery,
  useGetStudentPaidExamsQuery,
  useGetStudentPlanExamsQuery,
  useGetStudentBuiltExamsQuery,
} from '../store/api/examsApi';
import { ArrowLeft, Award, Clock, Play, FileText } from 'lucide-react';

type AvailableTab = 'free' | 'paid' | 'plan' | 'built';

export default function StudentExams() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const studentId = id?.trim() ?? '';
  const [availableTab, setAvailableTab] = useState<AvailableTab>('free');

  const { data: student } = useGetStudentByIdQuery(id!);
  const { data: exams, isLoading, error } = useGetStudentExamsQuery(id!);

  const { data: freeExams = [], isLoading: loadingFree } = useGetStudentFreeExamsQuery(studentId, { skip: !studentId });
  const { data: paidExams = [], isLoading: loadingPaid } = useGetStudentPaidExamsQuery(studentId, { skip: !studentId });
  const { data: planExams = [], isLoading: loadingPlan } = useGetStudentPlanExamsQuery(studentId, { skip: !studentId });
  const { data: builtExams = [], isLoading: loadingBuilt } = useGetStudentBuiltExamsQuery(studentId, { skip: !studentId });

  const availableExams = availableTab === 'free' ? freeExams : availableTab === 'paid' ? paidExams : availableTab === 'plan' ? planExams : builtExams;
  const loadingAvailable = availableTab === 'free' ? loadingFree : availableTab === 'paid' ? loadingPaid : availableTab === 'plan' ? loadingPlan : loadingBuilt;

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
          <p className="text-red-800 font-medium">{t('students.errorLoadingExams')}</p>
        </div>
      </div>
    );
  }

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
          {t('students.studentExams')} - {student?.username || id}
        </h1>
        <p className="text-gray-600 mt-2">{t('students.studentExamsDescription')}</p>
        
        {/* Student Level and Points Summary */}
        {student && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">{t('students.currentLevel')}</p>
                  <p className="text-2xl font-bold text-purple-800">{t('students.level')} {student.level ?? 10}</p>
                </div>
                <Award className="w-8 h-8 text-purple-600" />
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">{t('students.totalPoints')}</p>
                  <p className="text-2xl font-bold text-green-800">{student.totalPoints ?? 0} {t('students.points')}</p>
                  <p className="text-xs text-green-600 mt-1">
                    {100 - ((student.totalPoints ?? 0) % 100)} {t('students.pointsToNextLevel')} {t('students.toLevel')} {Math.max(0, (student.level ?? 10) - 1)}
                  </p>
                </div>
                <div className="w-16 h-16 bg-green-200 rounded-full flex items-center justify-center">
                  <span className="text-green-800 font-bold text-lg">
                    {((student.totalPoints ?? 0) % 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {exams && exams.length > 0 ? (
        <div className="grid gap-4">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="bg-white rounded-lg shadow p-6 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">{exam.examTitle}</h3>
                  {exam.examDescription && (
                    <p className="text-gray-600 text-sm mb-3">{exam.examDescription}</p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock size={16} />
                      <span>{new Date(exam.submittedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg ${
                  exam.percentage >= 70 ? 'bg-green-100 text-green-800' :
                  exam.percentage >= 50 ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  <div className="flex items-center gap-2">
                    <Award size={20} />
                    <span className="font-bold">{exam.percentage.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200">
                <div>
                  <p className="text-sm text-gray-600">{t('students.totalScore')}</p>
                  <p className="text-lg font-semibold">{exam.totalScore} / {exam.totalPoints}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t('students.percentage')}</p>
                  <p className="text-lg font-semibold">{exam.percentage.toFixed(2)}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">{t('students.submittedAt')}</p>
                  <p className="text-lg font-semibold">{new Date(exam.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg">{t('students.noExamsFound')}</p>
        </div>
      )}

      {/* Available exams by type */}
      {studentId && (
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4">{t('students.availableByType')}</h2>
          <div className="flex gap-2 mb-4 border-b border-gray-200">
            {(['free', 'paid', 'plan', 'built'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setAvailableTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-t-md transition-colors ${
                  availableTab === tab
                    ? 'bg-white border border-b-0 border-gray-200 text-blue-600 -mb-px'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab === 'free' ? t('exams.free') : tab === 'paid' ? t('exams.paid') : tab === 'plan' ? t('exams.plan') : t('exams.built')}
              </button>
            ))}
          </div>
          {availableTab === 'plan' && (
            <p className="text-sm text-gray-600 mb-3">{t('students.planExamsIncludedInSubscription')}</p>
          )}
          {loadingAvailable ? (
            <p className="text-gray-500 py-4">{t('common.loading')}</p>
          ) : availableExams.length > 0 ? (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('exams.examTitle')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('exams.duration')}</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('exams.totalPoints')}</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {availableExams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{exam.title}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{exam.duration} {t('exams.minutes')}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">{exam.totalPoints}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => navigate(`/exams/${exam.id}/solve`)}
                          className="inline-flex items-center gap-1 text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                          title={t('exams.solveExam')}
                        >
                          <Play size={18} />
                          <span className="text-sm">{t('exams.solveExam')}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <FileText className="mx-auto text-gray-400 mb-2" size={32} />
              <p className="text-gray-500">{t('students.noExamsInCategory')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
