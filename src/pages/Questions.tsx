import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  useGetAllQuestionsQuery, 
  useDeleteQuestionMutation,
  useDeleteQuestionsBulkMutation,
  useImportQuestionsFromFileMutation,
} from '../store/api/questionsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllChaptersQuery } from '../store/api/chaptersApi';
import { Plus, Edit, Trash2, Search, Filter, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Question } from '../store/api/questionsApi';

export default function Questions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'easy' | 'medium' | 'hard' | ''>('');
  const [page, setPage] = useState(1);

  const filterEducationalMaterialId = searchParams.get('educationalMaterialId') ?? '';
  const filterSubMaterialId = searchParams.get('subMaterialId') ?? '';
  const filterChapterId = searchParams.get('chapterId') ?? '';

  const { data: filterSubMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    filterEducationalMaterialId || '',
    { skip: !filterEducationalMaterialId }
  );
  const { data: filterChapters } = useGetAllChaptersQuery(filterSubMaterialId || undefined, {
    skip: !filterSubMaterialId,
  });

  const setMaterialFilter = (educationalMaterialId: string, subMaterialId?: string, chapterId?: string) => {
    setPage(1);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (educationalMaterialId) next.set('educationalMaterialId', educationalMaterialId);
      else next.delete('educationalMaterialId');
      if (subMaterialId) next.set('subMaterialId', subMaterialId);
      else next.delete('subMaterialId');
      if (chapterId) next.set('chapterId', chapterId);
      else next.delete('chapterId');
      return next;
    });
  };

  const { data, isLoading, error } = useGetAllQuestionsQuery({
    search: searchTerm || undefined,
    category: categoryFilter || undefined,
    difficulty: difficultyFilter || undefined,
    page,
    limit: 20,
    educationalMaterialId: filterEducationalMaterialId || undefined,
    subMaterialId: filterSubMaterialId || undefined,
    chapterId: filterChapterId || undefined,
  });
  
  const [deleteQuestion, { isLoading: isDeleting }] = useDeleteQuestionMutation();
  const [deleteQuestionsBulk, { isLoading: isBulkDeleting }] = useDeleteQuestionsBulkMutation();
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importEducationalMaterialId, setImportEducationalMaterialId] = useState('');
  const [importSubMaterialId, setImportSubMaterialId] = useState('');
  const [importChapterId, setImportChapterId] = useState('');
  const [importQuestionsFromFile, { isLoading: isImporting }] = useImportQuestionsFromFileMutation();
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    importEducationalMaterialId || '',
    { skip: !importEducationalMaterialId }
  );
  const { data: chapters } = useGetAllChaptersQuery(importSubMaterialId || undefined, {
    skip: !importSubMaterialId,
  });

  const toggleSelectQuestion = (id: string) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (!questions.length) return;
    const allSelected = questions.every((q) => selectedQuestionIds.has(q.id));
    if (allSelected) {
      setSelectedQuestionIds((prev) => {
        const next = new Set(prev);
        questions.forEach((q) => next.delete(q.id));
        return next;
      });
    } else {
      setSelectedQuestionIds((prev) => {
        const next = new Set(prev);
        questions.forEach((q) => next.add(q.id));
        return next;
      });
    }
  };

  const handleBulkDeleteClick = () => setBulkDeleteConfirmOpen(true);
  const handleBulkDeleteCancel = () => setBulkDeleteConfirmOpen(false);
  const handleConfirmBulkDelete = async () => {
    if (selectedQuestionIds.size === 0) return;
    try {
      const ids = Array.from(selectedQuestionIds);
      const result = await deleteQuestionsBulk({ ids }).unwrap();
      setSelectedQuestionIds(new Set());
      setBulkDeleteConfirmOpen(false);
      toast.success(t('questions.bulkDeleted', { count: result.deletedCount }));
    } catch (err) {
      console.error('Failed to delete questions:', err);
      toast.error(t('questions.failedToDelete'));
    }
  };

  const handleAddClick = () => {
    navigate('/questions/new');
  };

  const handleImportClick = () => {
    setImportModalOpen(true);
    setImportFile(null);
    setImportEducationalMaterialId('');
    setImportSubMaterialId('');
    setImportChapterId('');
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile || !importEducationalMaterialId || !importSubMaterialId || !importChapterId) {
      toast.error(t('questions.educationalMaterialRequired'));
      return;
    }
    try {
      const result = await importQuestionsFromFile({
        file: importFile,
        educationalMaterialId: importEducationalMaterialId,
        subMaterialId: importSubMaterialId,
        chapterId: importChapterId,
      }).unwrap();
      setImportModalOpen(false);
      toast.success(t('questions.importCreated', { count: result.created }));
      if (result.errors?.length) {
        result.errors.forEach((err) => {
          toast.error(t('questions.importErrorRow', { row: err.row ?? '-', message: err.message }), { duration: 5000 });
        });
      }
    } catch (err) {
      console.error('Import failed:', err);
      const msg = err && typeof err === 'object' && 'data' in err && typeof (err as any).data?.message === 'string'
        ? (err as any).data.message
        : t('questions.failedToSave');
      toast.error(msg);
    }
  };

  const handleEditClick = (question: Question) => {
    navigate(`/questions/${question.id}/edit`);
  };

  const handleDeleteClick = (question: Question) => {
    setQuestionToDelete(question);
  };

  const handleConfirmDelete = async () => {
    if (!questionToDelete) return;

    try {
      await deleteQuestion(questionToDelete.id).unwrap();
      setQuestionToDelete(null);
    } catch (err) {
      console.error('Failed to delete question:', err);
      toast.error(t('questions.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setQuestionToDelete(null);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('questions.title')}</h1>
        <p>{t('questions.loading')}</p>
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
      : t('questions.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('questions.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  const questions = data?.questions || [];
  const totalPages = data?.totalPages || 1;

  const selectedMaterialName = filterEducationalMaterialId && educationalMaterials?.find((em) => em.id === filterEducationalMaterialId);
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('questions.title')}</h1>
          <p className="text-gray-600 mt-2">
            {selectedMaterialName ? `${t('questionBank.forMaterial', { material: selectedMaterialName.nameAr || selectedMaterialName.nameEn })}` : t('questions.subtitle')}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Upload size={20} />
            {t('questions.importFromFile')}
          </button>
          <button
            onClick={handleAddClick}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            {t('questions.addQuestion')}
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.search')}
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('questions.searchPlaceholder')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.category')}
            </label>
            <input
              type="text"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              placeholder={t('questions.categoryPlaceholder')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="min-w-[150px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.difficulty')}
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value as 'easy' | 'medium' | 'hard' | '');
                setPage(1);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('questions.allDifficulties')}</option>
              <option value="easy">{t('questions.easy')}</option>
              <option value="medium">{t('questions.medium')}</option>
              <option value="hard">{t('questions.hard')}</option>
            </select>
          </div>
          <div className="min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.educationalMaterial')}
            </label>
            <select
              value={filterEducationalMaterialId}
              onChange={(e) => setMaterialFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('questions.allEducationalMaterials')}</option>
              {(educationalMaterials ?? []).map((em) => (
                <option key={em.id} value={em.id}>{em.nameAr || em.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.subMaterial')}
            </label>
            <select
              value={filterSubMaterialId}
              onChange={(e) => setMaterialFilter(filterEducationalMaterialId, e.target.value || undefined)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!filterEducationalMaterialId}
            >
              <option value="">{filterEducationalMaterialId ? t('questions.allSubMaterials') : t('questions.selectEducationalMaterialFirst')}</option>
              {(filterSubMaterials ?? []).map((sm) => (
                <option key={sm.id} value={sm.id}>{sm.nameAr || sm.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('questions.chapter')}
            </label>
            <select
              value={filterChapterId}
              onChange={(e) => setMaterialFilter(filterEducationalMaterialId, filterSubMaterialId || undefined, e.target.value || undefined)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={!filterSubMaterialId}
            >
              <option value="">{filterSubMaterialId ? t('questions.allChapters') : t('questions.selectSubMaterialFirst')}</option>
              {(filterChapters ?? []).map((ch) => (
                <option key={ch.id} value={ch.id}>{ch.nameAr || ch.nameEn}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <Filter size={18} />
            {t('common.filter')}
          </button>
        </form>
      </div>

      {selectedQuestionIds.size > 0 && (
        <div className="flex items-center gap-3 mb-4 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg">
          <span className="text-sm font-medium text-blue-900">
            {t('questions.selectedCount', { count: selectedQuestionIds.size })}
          </span>
          <button
            onClick={handleBulkDeleteClick}
            disabled={isBulkDeleting}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <Trash2 size={18} />
            {isBulkDeleting ? t('common.loading') : t('questions.deleteSelected')}
          </button>
          <button
            onClick={() => setSelectedQuestionIds(new Set())}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
          >
            {t('questions.clearSelection')}
          </button>
        </div>
      )}

      {/* Questions Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        {questions.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">{t('questions.noQuestions')}</p>
          </div>
        ) : (
          <>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={questions.length > 0 && questions.every((q) => selectedQuestionIds.has(q.id))}
                      onChange={toggleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      aria-label={t('questions.selectAll')}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.question')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.options')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.correctAnswer')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.points')}
                  </th>
              
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.subMaterial')}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('questions.difficulty')}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('common.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {questions.map((question) => {
                  const type = question.type || 'individual';
                  const displayText = type === 'individual'
                    ? (question.question || '')
                    : (question.passage ? `${question.passage.substring(0, 80)}...` : '');
                  const optionsCount = type === 'individual'
                    ? (question.options?.length ?? 0)
                    : (question.subQuestions?.length ?? 0);
                  const correctDisplay = type === 'individual' && question.options
                    ? question.options[question.correctAnswer ?? 0]
                    : (type === 'partial' ? `(${question.subQuestions?.length ?? 0} ${t('questions.subQuestions')})` : '-');
                  const pointsDisplay = type === 'individual'
                    ? (question.points ?? 0)
                    : (question.subQuestions?.reduce((s, sq) => s + sq.points, 0) ?? 0);
                  return (
                  <tr key={question.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedQuestionIds.has(question.id)}
                        onChange={() => toggleSelectQuestion(question.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        aria-label={t('questions.selectQuestion')}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 max-w-md">
                        {displayText}
                      </div>
                      <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded ${
                        type === 'individual' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {type === 'individual' ? t('questions.typeIndividual') : t('questions.typePartial')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {type === 'individual' ? `${optionsCount} ${t('questions.optionsCount')}` : `${optionsCount} ${t('questions.subQuestions')}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {correctDisplay}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {pointsDisplay}
                    </td>
                
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {question.subMaterial ? (
                        <div>
                          <div className="font-medium">{question.subMaterial.nameEn}</div>
                          <div className="text-xs text-gray-400">{question.subMaterial.nameAr}</div>
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {question.difficulty && (
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {t(`questions.${question.difficulty}`)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(question)}
                          className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded transition-colors"
                          title={t('common.edit')}
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(question)}
                          className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                          title={t('common.delete')}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  {t('common.showing')} {((page - 1) * 20) + 1} {t('common.to')} {Math.min(page * 20, data?.total || 0)} {t('common.of')} {data?.total || 0} {t('common.results')}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {t('common.previous')}
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    {t('common.next')}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {questionToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">{t('questions.confirmDelete')}</h3>
            <p className="text-gray-600 mb-6">
              {t('questions.deleteMessage')} "{(questionToDelete.type === 'partial' ? questionToDelete.passage : questionToDelete.question)?.substring(0, 50) ?? ''}..."?
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isDeleting}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                disabled={isDeleting}
              >
                {isDeleting ? t('common.deleting') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import from file modal */}
      {importModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">{t('questions.uploadTemplate')}</h3>
            <p className="text-sm text-gray-600 mb-4">{t('questions.templateDescription')}</p>
            <form onSubmit={handleImportSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('questions.selectFile')}</label>
                <input
                  type="file"
                  accept=".xlsx,.xls,.doc,.docx,.pdf"
                  onChange={(e) => setImportFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm border border-gray-300 rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('questions.educationalMaterial')}</label>
                <select
                  value={importEducationalMaterialId}
                  onChange={(e) => {
                    setImportEducationalMaterialId(e.target.value);
                    setImportSubMaterialId('');
                    setImportChapterId('');
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">{t('questions.selectEducationalMaterial')}</option>
                  {(educationalMaterials ?? []).map((em) => (
                    <option key={em.id} value={em.id}>{em.nameAr || em.nameEn}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('questions.subMaterial')}</label>
                <select
                  value={importSubMaterialId}
                  onChange={(e) => {
                    setImportSubMaterialId(e.target.value);
                    setImportChapterId('');
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={!importEducationalMaterialId}
                >
                  <option value="">{importEducationalMaterialId ? t('questions.selectSubMaterial') : t('questions.selectEducationalMaterialFirst')}</option>
                  {(subMaterials ?? []).map((sm) => (
                    <option key={sm.id} value={sm.id}>{sm.nameAr || sm.nameEn}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('questions.chapter')}</label>
                <select
                  value={importChapterId}
                  onChange={(e) => setImportChapterId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={!importSubMaterialId}
                >
                  <option value="">{importSubMaterialId ? t('questions.selectChapter') : t('questions.selectSubMaterialFirst')}</option>
                  {(chapters ?? []).map((ch) => (
                    <option key={ch.id} value={ch.id}>{ch.nameAr || ch.nameEn}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={!importFile || !importChapterId || isImporting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isImporting ? t('common.loading') : t('questions.importFromFile')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {bulkDeleteConfirmOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">{t('errors.confirmDelete')}</h3>
            <p className="text-gray-600 mb-6">
              {t('questions.confirmBulkDelete', { count: selectedQuestionIds.size })} {t('errors.actionCannotBeUndone')}
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleBulkDeleteCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmBulkDelete}
                disabled={isBulkDeleting}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={18} />
                {isBulkDeleting ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
