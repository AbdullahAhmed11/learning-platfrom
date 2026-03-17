import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetStudentPointsHistoryQuery, useGetStudentByIdQuery } from '../store/api/studentsApi';
import { ArrowLeft, TrendingUp, Award } from 'lucide-react';

export default function StudentPointsHistory() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: student } = useGetStudentByIdQuery(id!);
  const { data: history, isLoading, error } = useGetStudentPointsHistoryQuery(id!);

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
          <p className="text-red-800 font-medium">{t('students.errorLoadingPointsHistory')}</p>
        </div>
      </div>
    );
  }

  const totalPointsEarned = history?.reduce((sum, entry) => sum + entry.points, 0) ?? 0;
  const levelUps = history?.filter(entry => entry.leveledUp).length ?? 0;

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
          {t('students.pointsHistory')} - {student?.username || id}
        </h1>
        <p className="text-gray-600 mt-2">{t('students.pointsHistoryDescription')}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('students.totalPointsEarned')}</p>
              <p className="text-2xl font-bold text-gray-900">{totalPointsEarned}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('students.currentLevel')}</p>
              <p className="text-2xl font-bold text-purple-600">{student?.level ?? 10}</p>
            </div>
            <Award className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">{t('students.levelUps')}</p>
              <p className="text-2xl font-bold text-blue-600">{levelUps}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {history && history.length > 0 ? (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('common.date')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('students.source')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('students.pointsEarned')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('students.levelBefore')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('students.levelAfter')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('students.levelUp')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {history.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(entry.earnedAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          entry.sourceType === 'exam' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-orange-100 text-orange-800'
                        }`}>
                          {entry.sourceType === 'exam' ? t('students.exam') : t('students.challenge')}
                        </span>
                        {entry.sourceTitle && (
                          <span className="text-gray-700">{entry.sourceTitle}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                      +{entry.points}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {t('students.level')} {entry.levelBefore}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {t('students.level')} {entry.levelAfter}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {entry.leveledUp ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                          {t('students.yes')}
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">
                          {t('students.no')}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-500 text-lg">{t('students.noPointsHistory')}</p>
        </div>
      )}
    </div>
  );
}
