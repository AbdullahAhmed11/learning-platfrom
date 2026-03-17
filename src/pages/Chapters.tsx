import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetAllChaptersQuery,
  useCreateChapterMutation,
  useUpdateChapterMutation,
  useDeleteChapterMutation,
} from '../store/api/chaptersApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetAllSubMaterialsQuery } from '../store/api/subMaterialsApi';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Chapter, CreateChapterRequest, UpdateChapterRequest } from '../store/api/chaptersApi';

interface ChapterFormData {
  nameAr: string;
  nameEn: string;
  description: string;
  subMaterialId: string;
  order: string;
}

export default function Chapters() {
  const { t } = useTranslation();
  const [selectedEducationalMaterialId, setSelectedEducationalMaterialId] = useState<string>('');
  const [selectedSubMaterialId, setSelectedSubMaterialId] = useState<string>('');

  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetAllSubMaterialsQuery(selectedEducationalMaterialId || undefined);
  const { data: chapters, isLoading, error } = useGetAllChaptersQuery(
    selectedSubMaterialId || undefined
  );

  const [createChapter, { isLoading: isCreating }] = useCreateChapterMutation();
  const [updateChapter, { isLoading: isUpdating }] = useUpdateChapterMutation();
  const [deleteChapter, { isLoading: isDeleting }] = useDeleteChapterMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [chapterToDelete, setChapterToDelete] = useState<Chapter | null>(null);
  const [formData, setFormData] = useState<ChapterFormData>({
    nameAr: '',
    nameEn: '',
    description: '',
    subMaterialId: '',
    order: '0',
  });

  const handleOpenAddModal = () => {
    setEditingChapter(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      subMaterialId: selectedSubMaterialId || '',
      order: '0',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setFormData({
      nameAr: chapter.nameAr,
      nameEn: chapter.nameEn,
      description: chapter.description || '',
      subMaterialId: chapter.subMaterialId,
      order: String(chapter.order ?? 0),
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingChapter(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      subMaterialId: selectedSubMaterialId || '',
      order: '0',
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingChapter) {
        const updateData: UpdateChapterRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description || undefined,
          subMaterialId: formData.subMaterialId,
          order: parseInt(formData.order, 10) || 0,
        };
        await updateChapter({ id: editingChapter.id, data: updateData }).unwrap();
      } else {
        const createData: CreateChapterRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description || undefined,
          subMaterialId: formData.subMaterialId,
          order: parseInt(formData.order, 10) || 0,
        };
        await createChapter(createData).unwrap();
      }
      handleCloseModal();
      toast.success(editingChapter ? t('chapters.updated') : t('chapters.created'));
    } catch (err: any) {
      const msg =
        err?.data?.error?.message ||
        (editingChapter ? t('chapters.failedToSave') : t('chapters.failedToSave'));
      toast.error(msg);
    }
  };

  const handleDeleteClick = (chapter: Chapter) => setChapterToDelete(chapter);
  const handleConfirmDelete = async () => {
    if (!chapterToDelete) return;
    try {
      await deleteChapter(chapterToDelete.id).unwrap();
      setChapterToDelete(null);
      toast.success(t('chapters.deleted'));
    } catch {
      toast.error(t('chapters.failedToDelete'));
    }
  };
  const handleCancelDelete = () => setChapterToDelete(null);

  const handleEducationalMaterialFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEducationalMaterialId(e.target.value);
    setSelectedSubMaterialId('');
  };
  const handleSubMaterialFilter = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubMaterialId(e.target.value);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('chapters.title')}</h1>
        <p>{t('chapters.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage =
      'status' in error && error.status === 401
        ? t('errors.authenticationRequired')
        : t('chapters.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('chapters.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('chapters.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('chapters.addChapter')}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-4">
        <div>
          <label htmlFor="educationalMaterialFilter" className="block text-sm font-medium text-gray-700 mb-1">
            {t('chapters.filterByEducationalMaterial')}
          </label>
          <select
            id="educationalMaterialFilter"
            value={selectedEducationalMaterialId}
            onChange={handleEducationalMaterialFilter}
            className="w-full md:w-56 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">{t('chapters.allEducationalMaterials')}</option>
            {educationalMaterials?.map((m) => (
              <option key={m.id} value={m.id}>
                {m.nameEn} / {m.nameAr}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="subMaterialFilter" className="block text-sm font-medium text-gray-700 mb-1">
            {t('chapters.filterBySubMaterial')}
          </label>
          <select
            id="subMaterialFilter"
            value={selectedSubMaterialId}
            onChange={handleSubMaterialFilter}
            className="w-full md:w-56 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!selectedEducationalMaterialId}
          >
            <option value="">{t('chapters.allSubMaterials')}</option>
            {subMaterials?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameEn} / {s.nameAr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('chapters.nameEn')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('chapters.nameAr')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('chapters.subMaterial')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('chapters.order')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.description')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {chapters && chapters.length > 0 ? (
              chapters.map((chapter) => (
                <tr key={chapter.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {chapter.nameEn}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500" dir="rtl">
                    {chapter.nameAr}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {chapter.subMaterial
                      ? `${chapter.subMaterial.nameEn} / ${chapter.subMaterial.nameAr}`
                      : t('chapters.na')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {chapter.order ?? 0}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {chapter.description || t('chapters.na')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditModal(chapter)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('chapters.editChapterTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(chapter)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('chapters.deleteChapterTitle')}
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
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                  {selectedSubMaterialId
                    ? t('chapters.noChaptersFoundForSubMaterial')
                    : t('chapters.noChaptersFound')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingChapter ? t('chapters.editChapter') : t('chapters.addChapter')}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="subMaterialId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chapters.subMaterial')} *
                  </label>
                  <select
                    id="subMaterialId"
                    name="subMaterialId"
                    value={formData.subMaterialId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('chapters.selectSubMaterial')}</option>
                    {subMaterials?.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.educationalMaterial ? `${s.educationalMaterial.nameEn} → ` : ''}
                        {s.nameEn} / {s.nameAr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="nameEn" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chapters.nameEn')} *
                  </label>
                  <input
                    type="text"
                    id="nameEn"
                    name="nameEn"
                    value={formData.nameEn}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="nameAr" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chapters.nameAr')} *
                  </label>
                  <input
                    type="text"
                    id="nameAr"
                    name="nameAr"
                    value={formData.nameAr}
                    onChange={handleInputChange}
                    required
                    dir="rtl"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('chapters.order')}
                  </label>
                  <input
                    type="number"
                    id="order"
                    name="order"
                    min={0}
                    value={formData.order}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.description')}
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={18} />
                  {editingChapter ? t('common.update') : t('common.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {chapterToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
            <p className="text-gray-600 mb-6">
              {t('chapters.confirmDelete', { name: chapterToDelete.nameEn })} {t('errors.actionCannotBeUndone')}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                <Trash2 size={18} />
                {isDeleting ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
