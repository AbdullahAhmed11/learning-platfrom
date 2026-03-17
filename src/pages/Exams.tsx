import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  useGetAllExamsQuery,
  useGetFreeExamsQuery,
  useGetPaidExamsQuery,
  useGetBuiltExamsQuery,
  useGetPlanExamsQuery,
  useDeleteExamMutation,
  useDeleteExamsBulkMutation,
} from '../store/api/examsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllPlansQuery } from '../store/api/plansApi';
import { Plus, Edit, Trash2, Play, ShoppingCart, Filter, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Exam } from '../store/api/examsApi';

export default function Exams() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const planIdFromUrl = searchParams.get('planId') ?? '';

  type CatalogTab = 'all' | 'free' | 'paid' | 'built' | 'plan';
  const [catalogTab, setCatalogTab] = useState<CatalogTab>('all');

  const { data: examsAll, isLoading: loadingAll, error: errorAll } = useGetAllExamsQuery(undefined, { skip: catalogTab !== 'all' });
  const { data: examsFree, isLoading: loadingFree, error: errorFree } = useGetFreeExamsQuery(undefined, { skip: catalogTab !== 'free' });
  const { data: examsPaid, isLoading: loadingPaid, error: errorPaid } = useGetPaidExamsQuery(undefined, { skip: catalogTab !== 'paid' });
  const { data: examsBuilt, isLoading: loadingBuilt, error: errorBuilt } = useGetBuiltExamsQuery(undefined, { skip: catalogTab !== 'built' });
  const { data: examsPlan, isLoading: loadingPlan, error: errorPlan } = useGetPlanExamsQuery(undefined, { skip: catalogTab !== 'plan' });

  const exams = catalogTab === 'all' ? examsAll : catalogTab === 'free' ? examsFree : catalogTab === 'paid' ? examsPaid : catalogTab === 'built' ? examsBuilt : examsPlan;
  const isLoading = catalogTab === 'all' ? loadingAll : catalogTab === 'free' ? loadingFree : catalogTab === 'paid' ? loadingPaid : catalogTab === 'built' ? loadingBuilt : loadingPlan;
  const error = catalogTab === 'all' ? errorAll : catalogTab === 'free' ? errorFree : catalogTab === 'paid' ? errorPaid : catalogTab === 'built' ? errorBuilt : errorPlan;

  const [deleteExam, { isLoading: isDeleting }] = useDeleteExamMutation();
  const [deleteExamsBulk, { isLoading: isBulkDeleting }] = useDeleteExamsBulkMutation();
  const [selectedExamIds, setSelectedExamIds] = useState<Set<string>>(new Set());

  // Filter states (initialize plan filter from URL when coming from Plans page)
  const [filterEducationalMaterialId, setFilterEducationalMaterialId] = useState<string>('');
  const [filterSubMaterialId, setFilterSubMaterialId] = useState<string>('');
  const [filterPlanId, setFilterPlanId] = useState<string>(planIdFromUrl);

  useEffect(() => {
    if (planIdFromUrl) setFilterPlanId(planIdFromUrl);
  }, [planIdFromUrl]);

  // Fetch educational materials, sub materials, and plans for filters
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    filterEducationalMaterialId || '',
    { skip: !filterEducationalMaterialId }
  );
  const { data: plans } = useGetAllPlansQuery();
  const plansById = useMemo(() => {
    const map: Record<string, { name: string }> = {};
    plans?.forEach((p) => { map[p.id] = { name: p.name }; });
    return map;
  }, [plans]);

  // Filter exams based on selected filters
  const filteredExams = useMemo(() => {
    if (!exams) return [];
    
    return exams.filter((exam) => {
      const matchesEducationalMaterial = !filterEducationalMaterialId || exam.educationalMaterialId === filterEducationalMaterialId;
      const matchesSubMaterial = !filterSubMaterialId || exam.subMaterialId === filterSubMaterialId;
      const matchesPlan = !filterPlanId || exam.planId === filterPlanId;
      
      return matchesEducationalMaterial && matchesSubMaterial && matchesPlan;
    });
  }, [exams, filterEducationalMaterialId, filterSubMaterialId, filterPlanId]);

  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);

  const toggleSelectExam = (id: string) => {
    setSelectedExamIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!filteredExams.length) return;
    const allSelected = filteredExams.every((e) => selectedExamIds.has(e.id));
    if (allSelected) {
      setSelectedExamIds((prev) => {
        const next = new Set(prev);
        filteredExams.forEach((e) => next.delete(e.id));
        return next;
      });
    } else {
      setSelectedExamIds((prev) => {
        const next = new Set(prev);
        filteredExams.forEach((e) => next.add(e.id));
        return next;
      });
    }
  };

  const handleBulkDeleteClick = () => setBulkDeleteConfirmOpen(true);
  const handleBulkDeleteCancel = () => setBulkDeleteConfirmOpen(false);
  const handleConfirmBulkDelete = async () => {
    if (selectedExamIds.size === 0) return;
    try {
      const ids = Array.from(selectedExamIds);
      const result = await deleteExamsBulk({ ids }).unwrap();
      setSelectedExamIds(new Set());
      setBulkDeleteConfirmOpen(false);
      toast.success(t('exams.bulkDeleted', { count: result.deletedCount }));
    } catch (err) {
      console.error('Failed to delete exams:', err);
      toast.error(t('exams.failedToDelete'));
    }
  };

  const handleAddClick = () => {
    navigate('/exams/new');
  };

  const handleEditClick = (exam: Exam) => {
    navigate(`/exams/${exam.id}/edit`);
  };

  const handleDeleteClick = (exam: Exam) => {
    setExamToDelete(exam);
  };

  const handleConfirmDelete = async () => {
    if (!examToDelete) return;

    try {
      await deleteExam(examToDelete.id).unwrap();
      setExamToDelete(null);
    } catch (err) {
      console.error('Failed to delete exam:', err);
      toast.error(t('exams.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setExamToDelete(null);
  };

  const handleClearFilters = () => {
    setFilterEducationalMaterialId('');
    setFilterSubMaterialId('');
    setFilterPlanId('');
  };

  const hasActiveFilters = filterEducationalMaterialId || filterSubMaterialId || filterPlanId;


  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('exams.title')}</h1>
        <p>{t('exams.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage = 'status' in error 
      ? error.status === 401 
        ? t('errors.authenticationRequired')
        : error.status === 500
        ? t('errors.serverError')
        : `${t('common.error')}: ${error.status}`
      : t('exams.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('exams.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
          {'data' in error && typeof error.data === 'object' && error.data && 'error' in error.data && (
            <p className="text-red-600 text-sm mt-2">
              {typeof error.data.error === 'object' && error.data.error && 'message' in error.data.error
                ? String(error.data.error.message)
                : t('errors.unknownError')}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('exams.title')}</h1>
          <p className="text-gray-600 mt-2">{t('exams.subtitle')}</p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('exams.addExam')}
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-4 border-b border-gray-200">
        {(['all', 'free', 'paid', 'built', 'plan'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setCatalogTab(tab)}
            className={`px-4 py-2 text-sm font-medium rounded-t-md transition-colors ${
              catalogTab === tab
                ? 'bg-white border border-b-0 border-gray-200 text-blue-600 -mb-px'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            {tab === 'all' ? t('exams.all') : tab === 'free' ? t('exams.free') : tab === 'paid' ? t('exams.paid') : tab === 'built' ? t('exams.built') : t('exams.plan')}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{t('common.filter')}:</span>
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="filterEducationalMaterial" className="block text-xs font-medium text-gray-700 mb-1">
              {t('exams.educationalMaterial')}
            </label>
            <select
              id="filterEducationalMaterial"
              value={filterEducationalMaterialId}
              onChange={(e) => {
                setFilterEducationalMaterialId(e.target.value);
                setFilterSubMaterialId(''); // Reset sub material when educational material changes
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">{t('exams.allEducationalMaterials')}</option>
              {educationalMaterials?.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.nameEn} / {material.nameAr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label htmlFor="filterSubMaterial" className="block text-xs font-medium text-gray-700 mb-1">
              {t('exams.subMaterial')}
            </label>
            <select
              id="filterSubMaterial"
              value={filterSubMaterialId}
              onChange={(e) => setFilterSubMaterialId(e.target.value)}
              disabled={!filterEducationalMaterialId}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">{filterEducationalMaterialId ? t('exams.allSubMaterials') : t('exams.selectEducationalMaterialFirst')}</option>
              {subMaterials?.map((subMaterial) => (
                <option key={subMaterial.id} value={subMaterial.id}>
                  {subMaterial.nameEn} / {subMaterial.nameAr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label htmlFor="filterPlan" className="block text-xs font-medium text-gray-700 mb-1">
              {t('exams.plan')}
            </label>
            <select
              id="filterPlan"
              value={filterPlanId}
              onChange={(e) => setFilterPlanId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">{t('exams.allPlans')}</option>
              {plans?.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <div className="flex items-end">
              <button
                onClick={handleClearFilters}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors text-sm"
              >
                <X size={16} />
                {t('common.clearFilters')}
              </button>
            </div>
          )}
        </div>
      </div>

      {selectedExamIds.size > 0 && (
        <div className="flex items-center gap-3 mb-4 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-sm font-medium text-blue-900">
            {t('exams.selectedCount', { count: selectedExamIds.size })}
          </span>
          <button
            onClick={handleBulkDeleteClick}
            disabled={isBulkDeleting}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <Trash2 size={18} />
            {isBulkDeleting ? t('common.loading') : t('exams.deleteSelected')}
          </button>
          <button
            onClick={() => setSelectedExamIds(new Set())}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
          >
            {t('exams.clearSelection')}
          </button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={filteredExams.length > 0 && filteredExams.every((e) => selectedExamIds.has(e.id))}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  aria-label={t('exams.selectAll')}
                />
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.title')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.description')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.duration')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.totalPoints')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.totalQuestions')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.plan')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('exams.type')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.createdAt')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredExams && filteredExams.length > 0 ? (
              filteredExams.map((exam) => (
                <tr key={exam.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedExamIds.has(exam.id)}
                      onChange={() => toggleSelectExam(exam.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      aria-label={t('exams.selectExam')}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {exam.title}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {exam.description || t('exams.noDescription')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {exam.duration} {t('exams.minutes')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {exam.totalPoints}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {exam.questions.length}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {exam.planId ? (plansById[exam.planId]?.name ?? exam.planId) : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {exam.isPaid ? (
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                          {t('exams.paid')}
                        </span>
                        {exam.price && (
                          <span className="text-gray-700 font-medium">
                            {exam.price} {t('exams.currency')}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        {t('exams.free')}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(exam.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      {exam.isPaid ? (
                        <button
                          onClick={() => navigate(`/exams/${exam.id}/buy`)}
                          className="text-purple-600 hover:text-purple-900 p-2 hover:bg-purple-50 rounded transition-colors"
                          title={t('exams.buyExam')}
                        >
                          <ShoppingCart size={18} />
                        </button>
                      ) : (
                        <button
                          onClick={() => navigate(`/exams/${exam.id}/solve`)}
                          className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                          title={t('exams.solveExam')}
                        >
                          <Play size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleEditClick(exam)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('exams.editExamTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(exam)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('exams.deleteExamTitle')}
                        disabled={isDeleting}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-6 py-4 text-center text-sm text-gray-500">
                  {hasActiveFilters ? t('exams.noExamsMatchFilters') : t('exams.noExamsFound')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {examToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('exams.confirmDelete', { title: examToDelete.title })} {t('errors.actionCannotBeUndone')}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleCancelDelete}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 size={18} />
                  {isDeleting ? t('common.loading') : t('common.delete')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {bulkDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('exams.confirmBulkDelete', { count: selectedExamIds.size })} {t('errors.actionCannotBeUndone')}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={handleBulkDeleteCancel}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={handleConfirmBulkDelete}
                  disabled={isBulkDeleting}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Trash2 size={18} />
                  {isBulkDeleting ? t('common.loading') : t('common.delete')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
