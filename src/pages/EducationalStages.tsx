import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  useGetAllEducationalStagesQuery, 
  useCreateEducationalStageMutation,
  useUpdateEducationalStageMutation, 
  useDeleteEducationalStageMutation 
} from '../store/api/educationalStagesApi';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import type { EducationalStage, CreateEducationalStageRequest, UpdateEducationalStageRequest } from '../store/api/educationalStagesApi';

interface EducationalStageFormData {
  nameAr: string;
  nameEn: string;
  description: string;
  order: number;
}

export default function EducationalStages() {
  const { t } = useTranslation();
  const { data: stages, isLoading, error } = useGetAllEducationalStagesQuery();
  const [createStage, { isLoading: isCreating }] = useCreateEducationalStageMutation();
  const [updateStage, { isLoading: isUpdating }] = useUpdateEducationalStageMutation();
  const [deleteStage, { isLoading: isDeleting }] = useDeleteEducationalStageMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<EducationalStage | null>(null);
  const [stageToDelete, setStageToDelete] = useState<EducationalStage | null>(null);
  const [formData, setFormData] = useState<EducationalStageFormData>({
    nameAr: '',
    nameEn: '',
    description: '',
    order: 1,
  });

  const handleOpenAddModal = () => {
    setEditingStage(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      order: 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (stage: EducationalStage) => {
    setEditingStage(stage);
    setFormData({
      nameAr: stage.nameAr,
      nameEn: stage.nameEn,
      description: stage.description || '',
      order: stage.order,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStage(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      order: 1,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'order' ? parseInt(value) || 1 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingStage) {
        const updateData: UpdateEducationalStageRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description,
          order: formData.order,
        };

        await updateStage({
          id: editingStage.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateEducationalStageRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description || undefined,
          order: formData.order,
        };

        await createStage(createData).unwrap();
      }

      handleCloseModal();
    } catch (err) {
      console.error('Failed to save educational stage:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('educationalStages.failedToSave')
        : t('educationalStages.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (stage: EducationalStage) => {
    setStageToDelete(stage);
  };

  const handleConfirmDelete = async () => {
    if (!stageToDelete) return;

    try {
      await deleteStage(stageToDelete.id).unwrap();
      setStageToDelete(null);
    } catch (err) {
      console.error('Failed to delete educational stage:', err);
      toast.error(t('educationalStages.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setStageToDelete(null);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('educationalStages.title')}</h1>
        <p>{t('educationalStages.loading')}</p>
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
      : t('educationalStages.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('educationalStages.title')}</h1>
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
        <h1 className="text-3xl font-bold">{t('educationalStages.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('educationalStages.addStage')}
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('educationalStages.nameEn')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('educationalStages.nameAr')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.description')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('educationalStages.order')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.createdAt')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.updatedAt')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {stages && stages.length > 0 ? (
              stages.map((stage) => (
                <tr key={stage.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {stage.nameEn}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stage.nameAr}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {stage.description || t('educationalStages.na')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {stage.order}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(stage.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(stage.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditModal(stage)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('educationalStages.editStageTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(stage)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('educationalStages.deleteStageTitle')}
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
                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                  {t('educationalStages.noStagesFound')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingStage ? t('educationalStages.editStage') : t('educationalStages.addStage')}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="nameEn" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('educationalStages.nameEn')} *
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
                    {t('educationalStages.nameAr')} *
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

                <div>
                  <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('educationalStages.order')} *
                  </label>
                  <input
                    type="number"
                    id="order"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    required
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">{t('educationalStages.orderHint')}</p>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                  {isCreating || isUpdating 
                    ? (editingStage ? t('educationalStages.updating') : t('educationalStages.creating')) 
                    : (editingStage ? t('common.update') : t('common.create'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {stageToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('educationalStages.confirmDelete', { name: stageToDelete.nameEn })} {t('errors.actionCannotBeUndone')}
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
    </div>
  );
}
