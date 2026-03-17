import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useGetMyBuiltExamsQuery } from '../store/api/examBuildRequestsApi';
import { FileQuestion, ArrowLeft } from 'lucide-react';

export default function MyBuiltExams() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: exams, isLoading, error } = useGetMyBuiltExamsQuery();

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('myBuiltExams.title')}</h1>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    const msg = 'status' in error && error.status === 401 ? t('errors.authenticationRequired') : t('myBuiltExams.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('myBuiltExams.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{msg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold">{t('myBuiltExams.title')}</h1>
          <p className="text-gray-600 mt-2">{t('myBuiltExams.subtitle')}</p>
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={() => navigate('/request-build-exam')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('myBuiltExams.newRequest')}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {exams && exams.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {exams.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FileQuestion className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{ex.title}</p>
                    <p className="text-sm text-gray-500">
                      {ex.duration} {t('exams.minutes')} · {ex.totalPoints} {t('exams.totalPoints').toLowerCase()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/exams/${ex.id}/solve`)}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  {t('myBuiltExams.solveExam')}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-6 py-12 text-center text-gray-500">
            <FileQuestion className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="font-medium">{t('myBuiltExams.noExams')}</p>
            <p className="text-sm mt-1">{t('myBuiltExams.noExamsHelp')}</p>
            <button
              onClick={() => navigate('/request-build-exam')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {t('myBuiltExams.newRequest')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
