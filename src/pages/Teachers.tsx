import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  useGetAllTeachersQuery, 
  useRegisterTeacherMutation,
  useUpdateTeacherMutation, 
  useDeleteTeacherMutation 
} from '../store/api/teachersApi';
import { useGetAllCountriesQuery } from '../store/api/countriesApi';
import { useGetAllCitiesQuery, useGetCitiesByCountryIdQuery } from '../store/api/citiesApi';
import { useGetAllEducationalStagesQuery } from '../store/api/educationalStagesApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetAllQualityOfEducationsQuery } from '../store/api/qualityOfEducationsApi';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Teacher, CreateTeacherRequest, UpdateTeacherRequest } from '../store/api/teachersApi';

interface TeacherFormData {
  name: string;
  email: string;
  phone: string;
  country: string;
  countryId: string;
  educationalStageId: string;
  educationalMaterialId: string;
  qualityOfEducationId: string;
  cityId: string;
  password: string;
}

export default function Teachers() {
  const { t } = useTranslation();
  const { data: teachers, isLoading, error } = useGetAllTeachersQuery();
  const { data: countries } = useGetAllCountriesQuery();
  const { data: allCities } = useGetAllCitiesQuery();
  const { data: educationalStages } = useGetAllEducationalStagesQuery();
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: qualityOfEducations } = useGetAllQualityOfEducationsQuery();
  
  const [registerTeacher, { isLoading: isCreating }] = useRegisterTeacherMutation();
  const [updateTeacher, { isLoading: isUpdating }] = useUpdateTeacherMutation();
  const [deleteTeacher, { isLoading: isDeleting }] = useDeleteTeacherMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [teacherToDelete, setTeacherToDelete] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<TeacherFormData>({
    name: '',
    email: '',
    phone: '',
    country: '',
    countryId: '',
    educationalStageId: '',
    educationalMaterialId: '',
    qualityOfEducationId: '',
    cityId: '',
    password: '',
  });

  // Filter cities by selected country
  const filteredCities = formData.countryId 
    ? allCities?.filter(city => city.countryId === formData.countryId) || []
    : [];

  const handleOpenAddModal = () => {
    setEditingTeacher(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      country: '',
      countryId: '',
      educationalStageId: '',
      educationalMaterialId: '',
      qualityOfEducationId: '',
      cityId: '',
      password: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      country: teacher.country,
      countryId: teacher.countryId,
      educationalStageId: teacher.educationalStageId,
      educationalMaterialId: teacher.educationalMaterialId,
      qualityOfEducationId: teacher.qualityOfEducationId,
      cityId: teacher.cityId,
      password: '', // Don't pre-fill password
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTeacher(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      country: '',
      countryId: '',
      educationalStageId: '',
      educationalMaterialId: '',
      qualityOfEducationId: '',
      cityId: '',
      password: '',
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: value,
      };
      
      // If country changes, reset cityId
      if (name === 'countryId') {
        newData.cityId = '';
        // Also update country name
        const selectedCountry = countries?.find(c => c.id === value);
        newData.country = selectedCountry?.name || '';
      }
      
      return newData;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingTeacher) {
        const updateData: UpdateTeacherRequest = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
          countryId: formData.countryId,
          educationalStageId: formData.educationalStageId,
          educationalMaterialId: formData.educationalMaterialId,
          qualityOfEducationId: formData.qualityOfEducationId,
          cityId: formData.cityId,
        };
        
        // Only include password if it's provided
        if (formData.password) {
          updateData.password = formData.password;
        }

        await updateTeacher({
          id: editingTeacher.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateTeacherRequest = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          country: formData.country,
          countryId: formData.countryId,
          educationalStageId: formData.educationalStageId,
          educationalMaterialId: formData.educationalMaterialId,
          qualityOfEducationId: formData.qualityOfEducationId,
          cityId: formData.cityId,
          password: formData.password,
        };

        await registerTeacher(createData).unwrap();
      }

      handleCloseModal();
    } catch (err) {
      console.error('Failed to save teacher:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('teachers.failedToSave')
        : t('teachers.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (teacher: Teacher) => {
    setTeacherToDelete(teacher);
  };

  const handleConfirmDelete = async () => {
    if (!teacherToDelete) return;

    try {
      await deleteTeacher(teacherToDelete.id).unwrap();
      setTeacherToDelete(null);
    } catch (err) {
      console.error('Failed to delete teacher:', err);
      toast.error(t('teachers.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setTeacherToDelete(null);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('teachers.title')}</h1>
        <p>{t('teachers.loading')}</p>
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
      : t('teachers.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('teachers.title')}</h1>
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
        <h1 className="text-3xl font-bold">{t('teachers.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('teachers.addTeacher')}
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.name')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.email')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.phone')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('teachers.country')}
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
            {teachers && teachers.length > 0 ? (
              teachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {teacher.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {teacher.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {teacher.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {teacher.country}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(teacher.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(teacher.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditModal(teacher)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('teachers.editTeacherTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(teacher)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('teachers.deleteTeacherTitle')}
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
                  {t('teachers.noTeachersFound')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingTeacher ? t('teachers.editTeacher') : t('teachers.addTeacher')}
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
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.name')} *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.email')} *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.phone')} *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="countryId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('teachers.country')} *
                  </label>
                  <select
                    id="countryId"
                    name="countryId"
                    value={formData.countryId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('teachers.selectCountry')}</option>
                    {countries?.map((country) => (
                      <option key={country.id} value={country.id}>
                        {country.name} ({country.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="cityId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('teachers.city')} *
                  </label>
                  <select
                    id="cityId"
                    name="cityId"
                    value={formData.cityId}
                    onChange={handleInputChange}
                    required
                    disabled={!formData.countryId}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">{t('teachers.selectCity')}</option>
                    {filteredCities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  {!formData.countryId && (
                    <p className="text-xs text-gray-500 mt-1">{t('teachers.selectCountryFirst')}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="educationalStageId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('teachers.educationalStage')} *
                  </label>
                  <select
                    id="educationalStageId"
                    name="educationalStageId"
                    value={formData.educationalStageId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('teachers.selectEducationalStage')}</option>
                    {educationalStages?.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.nameEn} / {stage.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="educationalMaterialId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('teachers.educationalMaterial')} *
                  </label>
                  <select
                    id="educationalMaterialId"
                    name="educationalMaterialId"
                    value={formData.educationalMaterialId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('teachers.selectEducationalMaterial')}</option>
                    {educationalMaterials?.map((material) => (
                      <option key={material.id} value={material.id}>
                        {material.nameEn} / {material.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="qualityOfEducationId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('teachers.qualityOfEducation')} *
                  </label>
                  <select
                    id="qualityOfEducationId"
                    name="qualityOfEducationId"
                    value={formData.qualityOfEducationId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('teachers.selectQualityOfEducation')}</option>
                    {qualityOfEducations?.map((quality) => (
                      <option key={quality.id} value={quality.id}>
                        {quality.nameEn} / {quality.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.password')} {editingTeacher ? `(${t('teachers.leaveBlankToKeepCurrent')})` : '*'}
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!editingTeacher}
                    minLength={6}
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
                    ? (editingTeacher ? t('teachers.updating') : t('teachers.creating')) 
                    : (editingTeacher ? t('common.update') : t('common.create'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {teacherToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('teachers.confirmDelete', { name: teacherToDelete.name })} {t('errors.actionCannotBeUndone')}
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

