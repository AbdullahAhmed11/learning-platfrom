import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { 
  useGetAllStudentsQuery, 
  useRegisterStudentMutation,
  useUpdateStudentMutation, 
  useDeleteStudentMutation 
} from '../store/api/studentsApi';
import { useGetAllEducationalStagesQuery } from '../store/api/educationalStagesApi';
import { useGetAllTeachersQuery } from '../store/api/teachersApi';
import { Plus, Edit, Trash2, X, Save, Eye, FileText, AlertCircle, TrendingUp, ShoppingBag, CheckCircle, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Student, CreateStudentRequest, UpdateStudentRequest } from '../store/api/studentsApi';
import { useGetAllPurchasesQuery, useGetApprovedExamsByStudentIdQuery } from '../store/api/examPurchasesApi';
import type { ExamPurchase } from '../store/api/examPurchasesApi';
import { API_BASE_URL, transferScreenshotUrl } from '../utils/apiBaseUrl';

interface StudentFormData {
  username: string;
  phoneNumber: string;
  birthday: string;
  educationalStageId: string;
  password: string;
  email: string;
  coupon: string;
  image?: File | null;
  imagePreview?: string;
}

export default function Students() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const { data: students, isLoading, error } = useGetAllStudentsQuery(
    selectedTeacherId ? { teacherId: selectedTeacherId } : undefined
  );
  const { data: educationalStages } = useGetAllEducationalStagesQuery();
  const { data: teachers } = useGetAllTeachersQuery();
  
  const [registerStudent, { isLoading: isCreating }] = useRegisterStudentMutation();
  const [updateStudent, { isLoading: isUpdating }] = useUpdateStudentMutation();
  const [deleteStudent, { isLoading: isDeleting }] = useDeleteStudentMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [studentPurchases, setStudentPurchases] = useState<Student | null>(null);
  const [studentApprovedExams, setStudentApprovedExams] = useState<Student | null>(null);
  
  // Get purchases for selected student
  const { data: purchases, isLoading: isLoadingPurchases } = useGetAllPurchasesQuery(
    studentPurchases ? { studentId: studentPurchases.id } : undefined,
    { skip: !studentPurchases }
  );

  // Get approved exams for selected student
  const { data: approvedExams, isLoading: isLoadingApprovedExams } = useGetApprovedExamsByStudentIdQuery(
    studentApprovedExams?.id || '',
    { skip: !studentApprovedExams }
  );
  const [formData, setFormData] = useState<StudentFormData>({
    username: '',
    phoneNumber: '',
    birthday: '',
    educationalStageId: '',
    password: '',
    email: '',
    coupon: '',
    image: null,
    imagePreview: undefined,
  });

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setFormData({
      username: '',
      phoneNumber: '',
      birthday: '',
      educationalStageId: '',
      password: '',
      email: '',
      coupon: '',
      image: null,
      imagePreview: undefined,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      username: student.username,
      phoneNumber: student.phoneNumber,
      birthday: student.birthday.split('T')[0], // Format date for input
      educationalStageId: student.educationalStageId,
      password: '', // Don't pre-fill password
      email: '',
      coupon: '', // Coupon is only used at registration
      image: null,
      imagePreview: student.image ? `${API_BASE_URL}${student.image}` : undefined,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
    setFormData({
      username: '',
      phoneNumber: '',
      birthday: '',
      educationalStageId: '',
      password: '',
      email: '',
      coupon: '',
      image: null,
      imagePreview: undefined,
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingStudent) {
        const updateData: UpdateStudentRequest = {
          username: formData.username,
          phoneNumber: formData.phoneNumber,
          birthday: formData.birthday,
          educationalStageId: formData.educationalStageId,
        };
        
        // Only include password if it's provided
        if (formData.password) {
          updateData.password = formData.password;
        }

        // Only include image if a new one was selected
        if (formData.image) {
          updateData.image = formData.image;
        }

        await updateStudent({
          id: editingStudent.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateStudentRequest = {
          username: formData.username,
          phoneNumber: formData.phoneNumber,
          birthday: formData.birthday,
          educationalStageId: formData.educationalStageId,
          password: formData.password,
          ...(formData.email.trim() && { email: formData.email.trim() }),
          ...(formData.coupon.trim() && { coupon: formData.coupon.trim() }),
        };

        if (formData.image) {
          createData.image = formData.image;
        }

        await registerStudent(createData).unwrap();
      }

      handleCloseModal();
    } catch (err) {
      console.error('Failed to save student:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('students.failedToSave')
        : t('students.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (student: Student) => {
    setStudentToDelete(student);
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;

    try {
      await deleteStudent(studentToDelete.id).unwrap();
      setStudentToDelete(null);
    } catch (err) {
      console.error('Failed to delete student:', err);
      toast.error(t('students.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setStudentToDelete(null);
  };

  const handleViewStudent = (student: Student) => {
    setViewingStudent(student);
  };

  const handleCloseViewModal = () => {
    setViewingStudent(null);
  };

  const handleViewClick = (student: Student) => {
    setViewingStudent(student);
  };

  const handleViewPurchases = (student: Student) => {
    setStudentPurchases(student);
  };

  const handleClosePurchasesModal = () => {
    setStudentPurchases(null);
  };

  const handleViewApprovedExams = (student: Student) => {
    setStudentApprovedExams(student);
  };

  const handleCloseApprovedExamsModal = () => {
    setStudentApprovedExams(null);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('students.title')}</h1>
        <p>{t('students.loading')}</p>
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
      : t('students.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('students.title')}</h1>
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
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold">{t('students.title')}</h1>
        <div className="flex items-center gap-4">
          {/* Teacher Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="teacherFilter" className="text-sm font-medium text-gray-700 whitespace-nowrap">
              {t('students.filterByTeacher')}:
            </label>
            <select
              id="teacherFilter"
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm min-w-[200px]"
            >
              <option value="">{t('students.allTeachers')}</option>
              {teachers?.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
            {selectedTeacherId && (
              <button
                onClick={() => setSelectedTeacherId('')}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors whitespace-nowrap"
                title={t('students.clearFilter')}
              >
                {t('common.clear')}
              </button>
            )}
          </div>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus size={20} />
            {t('students.addStudent')}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.username')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.studentCode')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.level')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.totalPoints')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.phone')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.birthday')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('students.educationalStage')}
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
            {students && students.length > 0 ? (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    <div className="flex items-center gap-3">
                      {student.image ? (
                        <img
                          src={`${API_BASE_URL}${student.image}`}
                          alt={student.username}
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500 text-xs font-medium">
                            {student.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <span>{student.username}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                      {student.studentCode}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-semibold">
                      {t('students.level')} {student.level ?? 10}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex flex-col">
                      <span className="font-medium">{student.totalPoints ?? 0} {t('students.points')}</span>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                        <div 
                          className="bg-green-600 h-1.5 rounded-full" 
                          style={{ width: `${((student.totalPoints ?? 0) % 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-400 mt-0.5">
                        {100 - ((student.totalPoints ?? 0) % 100)} {t('students.pointsToNextLevel')} {t('students.toLevel')} {Math.max(0, (student.level ?? 10) - 1)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {student.phoneNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(student.birthday).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {educationalStages?.find(s => s.id === student.educationalStageId)?.nameAr || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => navigate(`/students/${student.id}/exams`)}
                        className="text-purple-600 hover:text-purple-900 p-2 hover:bg-purple-50 rounded transition-colors"
                        title={t('students.viewExams')}
                      >
                        <FileText size={18} />
                      </button>
                      <button
                        onClick={() => navigate(`/students/${student.id}/mistakes`)}
                        className="text-orange-600 hover:text-orange-900 p-2 hover:bg-orange-50 rounded transition-colors"
                        title={t('students.viewMistakes')}
                      >
                        <AlertCircle size={18} />
                      </button>
                      <button
                        onClick={() => navigate(`/students/${student.id}/points-history`)}
                        className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded transition-colors"
                        title={t('students.viewPointsHistory')}
                      >
                        <TrendingUp size={18} />
                      </button>
                      <button
                        onClick={() => handleViewPurchases(student)}
                        className="text-pink-600 hover:text-pink-900 p-2 hover:bg-pink-50 rounded transition-colors"
                        title={t('students.viewPurchasesTitle')}
                      >
                        <ShoppingBag size={18} />
                      </button>
                      <button
                        onClick={() => handleViewApprovedExams(student)}
                        className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                        title={t('students.viewApprovedExamsTitle')}
                      >
                        <CheckCircle size={18} />
                      </button>
                      <button
                        onClick={() => handleViewClick(student)}
                        className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                        title={t('students.viewStudentTitle')}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(student)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('students.editStudentTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(student)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('students.deleteStudentTitle')}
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
                <td colSpan={9} className="px-6 py-4 text-center text-sm text-gray-500">
                  {selectedTeacherId 
                    ? t('students.noStudentsFoundForTeacher')
                    : t('students.noStudentsFound')}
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
                {editingStudent ? t('students.editStudent') : t('students.addStudent')}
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
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('students.image')}
                  </label>
                  <div className="flex items-center gap-4">
                    {formData.imagePreview && (
                      <img
                        src={formData.imagePreview}
                        alt="Preview"
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('students.username')} *
                  </label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    minLength={3}
                    maxLength={50}
                    pattern="[a-zA-Z0-9_]+"
                    title={t('students.usernamePattern')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">{t('students.usernameHint')}</p>
                </div>

                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.phone')} *
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    required
                    minLength={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="birthday" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('students.birthday')} *
                  </label>
                  <input
                    type="date"
                    id="birthday"
                    name="birthday"
                    value={formData.birthday}
                    onChange={handleInputChange}
                    required
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="educationalStageId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('students.educationalStage')} *
                  </label>
                  <select
                    id="educationalStageId"
                    name="educationalStageId"
                    value={formData.educationalStageId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">{t('students.selectEducationalStage')}</option>
                    {educationalStages?.map((stage) => (
                      <option key={stage.id} value={stage.id}>
                        {stage.nameEn} / {stage.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                {!editingStudent && (
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                      {t('students.email')} ({t('common.optional')})
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={t('students.emailPlaceholder')}
                    />
                    <p className="text-xs text-gray-500 mt-1">{t('students.emailHelp')}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('common.password')} {editingStudent ? `(${t('students.leaveBlankToKeepCurrent')})` : '*'}
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required={!editingStudent}
                    minLength={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {!editingStudent && (
                  <div>
                    <label htmlFor="coupon" className="block text-sm font-medium text-gray-700 mb-1">
                      {t('students.coupon')} ({t('common.optional')})
                    </label>
                    <input
                      type="text"
                      id="coupon"
                      name="coupon"
                      value={formData.coupon}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                      placeholder={t('students.couponPlaceholder')}
                    />
                    <p className="text-xs text-gray-500 mt-1">{t('students.couponHelp')}</p>
                  </div>
                )}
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
                    ? (editingStudent ? t('students.updating') : t('students.creating')) 
                    : (editingStudent ? t('common.update') : t('common.create'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('students.confirmDelete', { username: studentToDelete.username })} {t('errors.actionCannotBeUndone')}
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

      {/* View Student Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  {t('students.studentDetails')}
                </h3>
                <button
                  onClick={handleCloseViewModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profile Image */}
                <div className="md:col-span-2 flex justify-center mb-4">
                  {viewingStudent.image ? (
                    <img
                      src={`${API_BASE_URL}${viewingStudent.image}`}
                      alt={viewingStudent.username}
                      className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                        const fallback = (e.target as HTMLImageElement).nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-200"
                    style={{ display: viewingStudent.image ? 'none' : 'flex' }}
                  >
                    <span className="text-gray-500 text-4xl font-medium">
                      {viewingStudent.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Username */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.username')}</h4>
                  <p className="text-sm font-medium text-gray-900">{viewingStudent.username}</p>
                </div>

                {/* Student Code */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.studentCode')}</h4>
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                    {viewingStudent.studentCode}
                  </span>
                </div>

                {/* Level */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.level')}</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-purple-600">
                      {t('students.level')} {viewingStudent.level ?? 10}
                    </span>
                  </div>
                </div>

                {/* Total Points */}
                <div className="md:col-span-2">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.totalPoints')}</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-semibold text-gray-900">
                        {viewingStudent.totalPoints ?? 0} {t('students.points')}
                      </span>
                      <span className="text-sm text-gray-500">
                        {100 - ((viewingStudent.totalPoints ?? 0) % 100)} {t('students.pointsToNextLevel')} {t('students.toLevel')} {Math.max(0, (viewingStudent.level ?? 10) - 1)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-green-600 h-3 rounded-full transition-all duration-300" 
                        style={{ width: `${((viewingStudent.totalPoints ?? 0) % 100)}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{((viewingStudent.totalPoints ?? 0) % 100)} / 100</span>
                      <span>{t('students.level')} {viewingStudent.level ?? 10} → {t('students.level')} {Math.max(0, (viewingStudent.level ?? 10) - 1)}</span>
                    </div>
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('common.phone')}</h4>
                  <p className="text-sm font-medium text-gray-900">{viewingStudent.phoneNumber}</p>
                </div>

                {/* Birthday */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.birthday')}</h4>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(viewingStudent.birthday).toLocaleDateString()}
                  </p>
                </div>

                {/* Educational Stage */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('students.educationalStage')}</h4>
                  <p className="text-sm font-medium text-gray-900">
                    {educationalStages?.find(s => s.id === viewingStudent.educationalStageId)?.nameAr || '-'}
                  </p>
                </div>

                {/* Created At */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('common.createdAt')}</h4>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(viewingStudent.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Updated At */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('common.updatedAt')}</h4>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(viewingStudent.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-6 border-t border-gray-200">
                <button
                  onClick={handleCloseViewModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  {t('common.close')}
                </button>
                <button
                  onClick={() => {
                    handleCloseViewModal();
                    handleOpenEditModal(viewingStudent);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Edit size={18} />
                  {t('students.editStudent')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Purchases Modal */}
      {studentPurchases && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {t('students.studentPurchases', { username: studentPurchases.username })}
              </h2>
              <button
                onClick={handleClosePurchasesModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {isLoadingPurchases ? (
                <p className="text-center text-gray-500">{t('examPurchases.loading')}</p>
              ) : purchases && purchases.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.exam')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.price')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.status')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.requestedAt')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.screenshot')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {purchases.map((purchase) => (
                        <tr key={purchase.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {purchase.examTitle}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {purchase.price} {t('exams.currency')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {purchase.status === 'pending' && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                                {t('examPurchases.pending')}
                              </span>
                            )}
                            {purchase.status === 'approved' && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                {t('examPurchases.approved')}
                              </span>
                            )}
                            {purchase.status === 'rejected' && (
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                {t('examPurchases.rejected')}
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(purchase.requestedAt).toLocaleDateString()}
                            <div className="text-xs text-gray-400">
                              {new Date(purchase.requestedAt).toLocaleTimeString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {purchase.transferScreenshot ? (
                              <a
                                href={transferScreenshotUrl(purchase.transferScreenshot)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:text-blue-800 underline"
                              >
                                {t('examPurchases.viewScreenshot')}
                              </a>
                            ) : (
                              <span className="text-gray-400">{t('examPurchases.noScreenshot')}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">{t('students.noPurchases')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Approved Exams Modal */}
      {studentApprovedExams && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {t('students.approvedExams', { username: studentApprovedExams.username })}
              </h2>
              <button
                onClick={handleCloseApprovedExamsModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {isLoadingApprovedExams ? (
                <p className="text-center text-gray-500">{t('examPurchases.loading')}</p>
              ) : approvedExams && approvedExams.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.exam')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.price')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('examPurchases.approvedOn')}
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {t('common.actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {approvedExams.map((purchase) => (
                        <tr key={purchase.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {purchase.examTitle}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {purchase.price} {t('exams.currency')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {purchase.approvedAt ? (
                              <>
                                {new Date(purchase.approvedAt).toLocaleDateString()}
                                <div className="text-xs text-gray-400">
                                  {new Date(purchase.approvedAt).toLocaleTimeString()}
                                </div>
                              </>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button
                              onClick={() => navigate(`/exams/${purchase.examId}/solve`)}
                              className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                              title={t('exams.solveExam')}
                            >
                              <Play size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">{t('students.noApprovedExams')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

