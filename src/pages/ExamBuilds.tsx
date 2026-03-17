import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  useGetAllExamBuildsQuery,
  useDeleteExamBuildMutation,
  useGenerateExamFromBuildMutation,
} from '../store/api/examBuildsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { Plus, Edit, Trash2, Zap, Filter, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ExamBuild } from '../store/api/examBuildsApi';

export default function ExamBuilds() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: builds, isLoading, error } = useGetAllExamBuildsQuery();
  const [deleteBuild, { isLoading: isDeleting }] = useDeleteExamBuildMutation();
  const [generateExam, { isLoading: isGenerating }] = useGenerateExamFromBuildMutation();

  const [filterEducationalMaterialId, setFilterEducationalMaterialId] = useState<string>('');
  const [filterSubMaterialId, setFilterSubMaterialId] = useState<string>('');

  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    filterEducationalMaterialId || '',
    { skip: !filterEducationalMaterialId }
  );

  const filteredBuilds = builds?.filter((b) => {
    const matchMat = !filterEducationalMaterialId || b.educationalMaterialId === filterEducationalMaterialId;
    const matchSub = !filterSubMaterialId || (b.subMaterialIds && b.subMaterialIds.includes(filterSubMaterialId));
    return matchMat && matchSub;
  }) ?? [];

  const [buildToDelete, setBuildToDelete] = useState<ExamBuild | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const handleAdd = () => navigate('/exam-builds/new');
  const handleEdit = (b: ExamBuild) => navigate(`/exam-builds/${b.id}/edit`);
  const handleDeleteClick = (b: ExamBuild) => setBuildToDelete(b);
  const handleCancelDelete = () => setBuildToDelete(null);

  const handleConfirmDelete = async () => {
    if (!buildToDelete) return;
    try {
      await deleteBuild(buildToDelete.id).unwrap();
      setBuildToDelete(null);
    } catch (e) {
      console.error(e);
      toast.error(t('examBuilds.failedToDelete'));
    }
  };

  const handleGenerate = async (b: ExamBuild) => {
    try {
      setGeneratingId(b.id);
      const res = await generateExam(b.id).unwrap();
      navigate(`/exams/${res.id}/edit`);
    } catch (e: any) {
      console.error(e);
      const msg = e?.data?.error?.message || e?.message || t('examBuilds.failedToGenerate');
      toast.error(msg);
    } finally {
      setGeneratingId(null);
    }
  };

  const handleClearFilters = () => {
    setFilterEducationalMaterialId('');
    setFilterSubMaterialId('');
  };
  const hasActiveFilters = !!filterEducationalMaterialId || !!filterSubMaterialId;

  const getMaterialName = (b: ExamBuild) => b.educationalMaterial ? `${b.educationalMaterial.nameEn} / ${b.educationalMaterial.nameAr}` : b.educationalMaterialId;
  const getSubMaterialsLabel = (b: ExamBuild) =>
    b.subMaterials?.length
      ? b.subMaterials.map((s) => `${s.nameEn} / ${s.nameAr}`).join(', ')
      : (b.subMaterialIds?.length ? b.subMaterialIds.join(', ') : '—');

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('examBuilds.title')}</h1>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errMsg = 'status' in error && error.status === 401
      ? t('errors.authenticationRequired')
      : t('examBuilds.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('examBuilds.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errMsg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('examBuilds.title')}</h1>
          <p className="text-gray-600 mt-2">{t('examBuilds.subtitle')}</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={20} />
          {t('examBuilds.addBuild')}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{t('common.filter')}:</span>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-gray-700 mb-1">{t('examBuilds.educationalMaterial')}</label>
            <select
              value={filterEducationalMaterialId}
              onChange={(e) => {
                setFilterEducationalMaterialId(e.target.value);
                setFilterSubMaterialId('');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">{t('examBuilds.allMaterials')}</option>
              {educationalMaterials?.map((m) => (
                <option key={m.id} value={m.id}>{m.nameEn} / {m.nameAr}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-gray-700 mb-1">{t('examBuilds.subMaterial')}</label>
            <select
              value={filterSubMaterialId}
              onChange={(e) => setFilterSubMaterialId(e.target.value)}
              disabled={!filterEducationalMaterialId}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:bg-gray-100"
            >
              <option value="">{filterEducationalMaterialId ? t('examBuilds.allSubMaterials') : t('examBuilds.selectMaterialFirst')}</option>
              {subMaterials?.map((s) => (
                <option key={s.id} value={s.id}>{s.nameEn} / {s.nameAr}</option>
              ))}
            </select>
          </div>
          {hasActiveFilters && (
            <button onClick={handleClearFilters} className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 text-sm">
              <X size={16} />
              {t('common.clearFilters')}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.buildTitle')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.duration')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.material')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.subMaterials')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.numberOfQuestions')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.type')}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredBuilds.length > 0 ? (
              filteredBuilds.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{b.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{b.duration} {t('exams.minutes')}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{getMaterialName(b)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={getSubMaterialsLabel(b)}>{getSubMaterialsLabel(b)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{b.numberOfQuestions}</td>
                  <td className="px-6 py-4">
                    {b.isPaid ? (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">{t('exams.paid')} {b.price}</span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">{t('exams.free')}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleGenerate(b)}
                        disabled={isGenerating || generatingId === b.id}
                        className="text-amber-600 hover:text-amber-800 p-2 hover:bg-amber-50 rounded"
                        title={t('examBuilds.generateExam')}
                      >
                        <Zap size={18} />
                      </button>
                      <button onClick={() => handleEdit(b)} className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded" title={t('common.edit')}>
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDeleteClick(b)} className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded" title={t('common.delete')} disabled={isDeleting}>
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                  {hasActiveFilters ? t('examBuilds.noBuildsMatchFilters') : t('examBuilds.noBuilds')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {buildToDelete && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
            <p className="text-gray-600 mb-6">{t('examBuilds.confirmDelete', { title: buildToDelete.title })} {t('errors.actionCannotBeUndone')}</p>
            <div className="flex justify-end gap-3">
              <button onClick={handleCancelDelete} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">{t('common.cancel')}</button>
              <button onClick={handleConfirmDelete} disabled={isDeleting} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50">
                {isDeleting ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
