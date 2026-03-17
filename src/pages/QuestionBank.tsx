import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { BookOpen } from 'lucide-react';

export default function QuestionBank() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: materials, isLoading, error } = useGetAllEducationalMaterialsQuery();

  const handleMaterialClick = (materialId: string) => {
    navigate(`/questions?educationalMaterialId=${materialId}`);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('questionBank.title')}</h1>
        <p className="text-gray-600">{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('questionBank.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{t('common.error')}</p>
        </div>
      </div>
    );
  }

  const list = materials ?? [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">{t('questionBank.title')}</h1>
        <p className="text-gray-600 mt-2">{t('questionBank.selectMaterial')}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white rounded-lg shadow text-gray-500">
            {t('questionBank.noMaterials')}
          </div>
        ) : (
          list.map((material) => (
            <button
              key={material.id}
              type="button"
              onClick={() => handleMaterialClick(material.id)}
              className="flex items-center gap-4 p-6 bg-white rounded-lg shadow hover:shadow-md hover:bg-gray-50 transition-all text-left border border-gray-200"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-gray-900 truncate">
                  {material.nameAr || material.nameEn}
                </div>
                {material.nameAr && material.nameEn && (
                  <div className="text-sm text-gray-500 truncate mt-0.5">
                    {material.nameEn}
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
