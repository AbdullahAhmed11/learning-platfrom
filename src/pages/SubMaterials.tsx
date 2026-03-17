import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  useGetAllSubMaterialsQuery, 
  useCreateSubMaterialMutation,
  useUpdateSubMaterialMutation, 
  useDeleteSubMaterialMutation 
} from '../store/api/subMaterialsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { Plus, Edit, Trash2, X, Save, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import type { SubMaterial, CreateSubMaterialRequest, UpdateSubMaterialRequest } from '../store/api/subMaterialsApi';

interface SubMaterialFormData {
  nameAr: string;
  nameEn: string;
  description: string;
  educationalMaterialId: string;
}

export default function SubMaterials() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedEducationalMaterialId, setSelectedEducationalMaterialId] = useState<string>('');
  
  // Fetch sub-materials - filter by educational material if selected
  const { data: subMaterials, isLoading, error } = useGetAllSubMaterialsQuery(
    selectedEducationalMaterialId || undefined
  );
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  
  const [createSubMaterial, { isLoading: isCreating }] = useCreateSubMaterialMutation();
  const [updateSubMaterial, { isLoading: isUpdating }] = useUpdateSubMaterialMutation();
  const [deleteSubMaterial, { isLoading: isDeleting }] = useDeleteSubMaterialMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubMaterial, setEditingSubMaterial] = useState<SubMaterial | null>(null);
  const [subMaterialToDelete, setSubMaterialToDelete] = useState<SubMaterial | null>(null);
  const [formData, setFormData] = useState<SubMaterialFormData>({
    nameAr: '',
    nameEn: '',
    description: '',
    educationalMaterialId: '',
  });

  const handleOpenAddModal = () => {
    setEditingSubMaterial(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      educationalMaterialId: selectedEducationalMaterialId || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (subMaterial: SubMaterial) => {
    setEditingSubMaterial(subMaterial);
    setFormData({
      nameAr: subMaterial.nameAr,
      nameEn: subMaterial.nameEn,
      description: subMaterial.description || '',
      educationalMaterialId: subMaterial.educationalMaterialId,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSubMaterial(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      description: '',
      educationalMaterialId: selectedEducationalMaterialId || '',
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingSubMaterial) {
        const updateData: UpdateSubMaterialRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description || undefined,
          educationalMaterialId: formData.educationalMaterialId,
        };

        await updateSubMaterial({
          id: editingSubMaterial.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateSubMaterialRequest = {
          nameAr: formData.nameAr,
          nameEn: formData.nameEn,
          description: formData.description || undefined,
          educationalMaterialId: formData.educationalMaterialId,
        };

        await createSubMaterial(createData).unwrap();
      }

      handleCloseModal();
    } catch (err) {
      console.error('Failed to save sub-material:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('subMaterials.failedToSave')
        : t('subMaterials.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (subMaterial: SubMaterial) => {
    setSubMaterialToDelete(subMaterial);
  };

  const handleConfirmDelete = async () => {
    if (!subMaterialToDelete) return;

    try {
      await deleteSubMaterial(subMaterialToDelete.id).unwrap();
      setSubMaterialToDelete(null);
    } catch (err) {
      console.error('Failed to delete sub-material:', err);
      toast.error(t('subMaterials.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setSubMaterialToDelete(null);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedEducationalMaterialId(e.target.value);
  };

  const handleViewLectures = (subMaterial: SubMaterial) => {
    navigate(`/sub-materials/${subMaterial.id}/lectures`);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('subMaterials.title')}</h1>
        <p>{t('subMaterials.loading')}</p>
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
      : t('subMaterials.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('subMaterials.title')}</h1>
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
        <h1 className="text-3xl font-bold">{t('subMaterials.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('subMaterials.addSubMaterial')}
        </button>
      </div>

      {/* Filter by Educational Material */}
      <div className="mb-4">
        <label htmlFor="educationalMaterialFilter" className="block text-sm font-medium text-gray-700 mb-2">
          {t('subMaterials.filterByEducationalMaterial')}
        </label>
        <select
          id="educationalMaterialFilter"
          value={selectedEducationalMaterialId}
          onChange={handleFilterChange}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{t('subMaterials.allEducationalMaterials')}</option>
          {educationalMaterials?.map((material) => (
            <option key={material.id} value={material.id}>
              {material.nameEn} / {material.nameAr}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('subMaterials.nameEn')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('subMaterials.nameAr')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('subMaterials.educationalMaterial')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.description')}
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
            {subMaterials && subMaterials.length > 0 ? (
              subMaterials.map((subMaterial) => (
                <tr key={subMaterial.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {subMaterial.nameEn}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {subMaterial.nameAr}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {subMaterial.educationalMaterial 
                      ? `${subMaterial.educationalMaterial.nameEn} / ${subMaterial.educationalMaterial.nameAr}`
                      : t('subMaterials.na')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                    {subMaterial.description || t('subMaterials.na')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(subMaterial.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleViewLectures(subMaterial)}
                        className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                        title={t('subMaterials.viewLectures')}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(subMaterial)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('subMaterials.editSubMaterialTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(subMaterial)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('subMaterials.deleteSubMaterialTitle')}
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
                  {selectedEducationalMaterialId 
                    ? t('subMaterials.noSubMaterialsFoundForMaterial')
                    : t('subMaterials.noSubMaterialsFound')}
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
                {editingSubMaterial ? t('subMaterials.editSubMaterial') : t('subMaterials.addSubMaterial')}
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
                  <label htmlFor="educationalMaterialId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('subMaterials.educationalMaterial')} *
                  </label>
                  <select
                    id="educationalMaterialId"
                    name="educationalMaterialId"
                    value={formData.educationalMaterialId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('subMaterials.selectEducationalMaterial')}</option>
                    {educationalMaterials?.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.nameEn} / {material.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="nameEn" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('subMaterials.nameEn')} *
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
                    {t('subMaterials.nameAr')} *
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
                    ? (editingSubMaterial ? t('subMaterials.updating') : t('subMaterials.creating')) 
                    : (editingSubMaterial ? t('common.update') : t('common.create'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {subMaterialToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('subMaterials.confirmDelete', { name: subMaterialToDelete.nameEn })} {t('errors.actionCannotBeUndone')}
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

