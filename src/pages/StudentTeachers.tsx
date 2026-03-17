import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  useGetAllStudentTeachersQuery, 
  useCreateStudentTeacherMutation,
  useUpdateStudentTeacherMutation, 
  useDeleteStudentTeacherMutation,
  GetAllStudentTeachersParams
} from '../store/api/studentTeachersApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { useGetAllTeachersQuery } from '../store/api/teachersApi';
import { API_BASE_URL } from '../utils/apiBaseUrl';
import { Plus, Edit, Trash2, X, Save, Eye, RefreshCw, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import type { StudentTeacher, CreateStudentTeacherRequest, UpdateStudentTeacherRequest } from '../store/api/studentTeachersApi';

interface StudentTeacherFormData {
  studentId: string;
  teacherId: string;
  status: 'pending' | 'approved' | 'rejected';
}

export default function StudentTeachers() {
  const { t } = useTranslation();
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const { data: studentTeachers, isLoading, error } = useGetAllStudentTeachersQuery(
    selectedTeacherId ? { teacherId: selectedTeacherId } : undefined
  );
  const { data: students } = useGetAllStudentsQuery();
  const { data: teachers } = useGetAllTeachersQuery();
  
  const [createStudentTeacher, { isLoading: isCreating }] = useCreateStudentTeacherMutation();
  const [updateStudentTeacher, { isLoading: isUpdating }] = useUpdateStudentTeacherMutation();
  const [deleteStudentTeacher, { isLoading: isDeleting }] = useDeleteStudentTeacherMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudentTeacher, setEditingStudentTeacher] = useState<StudentTeacher | null>(null);
  const [studentTeacherToDelete, setStudentTeacherToDelete] = useState<StudentTeacher | null>(null);
  const [viewingStudentTeacher, setViewingStudentTeacher] = useState<StudentTeacher | null>(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState<string | null>(null);
  const [formData, setFormData] = useState<StudentTeacherFormData>({
    studentId: '',
    teacherId: '',
    status: 'pending',
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.status-dropdown-container')) {
        setStatusDropdownOpen(null);
      }
    };

    if (statusDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [statusDropdownOpen]);

  const handleOpenAddModal = () => {
    setEditingStudentTeacher(null);
    setFormData({
      studentId: '',
      teacherId: '',
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (studentTeacher: StudentTeacher) => {
    setEditingStudentTeacher(studentTeacher);
    setFormData({
      studentId: studentTeacher.studentId,
      teacherId: studentTeacher.teacherId,
      status: studentTeacher.status,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudentTeacher(null);
    setFormData({
      studentId: '',
      teacherId: '',
      status: 'pending',
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingStudentTeacher) {
        const updateData: UpdateStudentTeacherRequest = {
          status: formData.status,
        };

        await updateStudentTeacher({
          id: editingStudentTeacher.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateStudentTeacherRequest = {
          studentId: formData.studentId,
          teacherId: formData.teacherId,
          status: formData.status,
        };

        await createStudentTeacher(createData).unwrap();
      }

      handleCloseModal();
    } catch (err) {
      console.error('Failed to save student-teacher relationship:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('studentTeachers.failedToSave')
        : t('studentTeachers.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (studentTeacher: StudentTeacher) => {
    setStudentTeacherToDelete(studentTeacher);
  };

  const handleConfirmDelete = async () => {
    if (!studentTeacherToDelete) return;

    try {
      await deleteStudentTeacher(studentTeacherToDelete.id).unwrap();
      setStudentTeacherToDelete(null);
    } catch (err) {
      console.error('Failed to delete student-teacher relationship:', err);
      toast.error(t('studentTeachers.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setStudentTeacherToDelete(null);
  };

  const handleViewStudentTeacher = (studentTeacher: StudentTeacher) => {
    setViewingStudentTeacher(studentTeacher);
  };

  const handleCloseViewModal = () => {
    setViewingStudentTeacher(null);
  };

  const handleQuickStatusChange = async (studentTeacher: StudentTeacher, newStatus: 'pending' | 'approved' | 'rejected') => {
    try {
      await updateStudentTeacher({
        id: studentTeacher.id,
        data: { status: newStatus },
      }).unwrap();
      setStatusDropdownOpen(null);
    } catch (err) {
      console.error('Failed to update status:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('studentTeachers.failedToSave')
        : t('studentTeachers.failedToSave');
      toast.error(errorMessage);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return t('studentTeachers.statusApproved');
      case 'rejected':
        return t('studentTeachers.statusRejected');
      case 'pending':
      default:
        return t('studentTeachers.statusPending');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('studentTeachers.title')}</h1>
        <p>{t('studentTeachers.loading')}</p>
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
      : t('studentTeachers.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('studentTeachers.title')}</h1>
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

  const handleTeacherFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedTeacherId(e.target.value);
  };

  const handleClearTeacherFilter = () => {
    setSelectedTeacherId('');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('studentTeachers.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('studentTeachers.addJoin')}
        </button>
      </div>

      {/* Teacher Filter */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <label htmlFor="teacherFilter" className="block text-sm font-medium text-gray-700 whitespace-nowrap">
          {t('studentTeachers.filterByTeacher')}:
        </label>
        <div className="relative flex-grow max-w-xs">
          <select
            id="teacherFilter"
            name="teacherFilter"
            value={selectedTeacherId}
            onChange={handleTeacherFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">{t('studentTeachers.allTeachers')}</option>
            {teachers?.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
          {selectedTeacherId && (
            <button
              onClick={handleClearTeacherFilter}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              title={t('common.clear')}
            >
              <XCircle size={18} />
            </button>
          )}
        </div>
        {selectedTeacherId && (
          <button
            onClick={handleClearTeacherFilter}
            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors whitespace-nowrap"
            title={t('common.clear')}
          >
            {t('common.clear')}
          </button>
        )}
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('studentTeachers.student')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('studentTeachers.teacher')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('studentTeachers.status')}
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
            {studentTeachers && studentTeachers.length > 0 ? (
              studentTeachers.map((st) => (
                <tr key={st.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {st.student?.image ? (
                        <img
                          src={`${API_BASE_URL}${st.student.image}`}
                          alt={st.student.username}
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-500 text-xs font-medium">
                            {st.student?.username?.charAt(0).toUpperCase() || 'S'}
                          </span>
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900">{st.student?.username || '-'}</div>
                        <div className="text-sm text-gray-500">{st.student?.studentCode || '-'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{st.teacher?.name || '-'}</div>
                    <div className="text-sm text-gray-500">{st.teacher?.email || '-'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(st.status)}`}>
                        {getStatusText(st.status)}
                      </span>
                      <div className="relative status-dropdown-container">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setStatusDropdownOpen(statusDropdownOpen === st.id ? null : st.id);
                          }}
                          className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title={t('studentTeachers.changeStatus')}
                          disabled={isUpdating}
                        >
                          <RefreshCw size={16} className={isUpdating ? 'animate-spin' : ''} />
                        </button>
                        {statusDropdownOpen === st.id && (
                          <div className="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                            <div className="py-1">
                              {st.status !== 'pending' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleQuickStatusChange(st, 'pending');
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-800 transition-colors"
                                >
                                  {t('studentTeachers.statusPending')}
                                </button>
                              )}
                              {st.status !== 'approved' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleQuickStatusChange(st, 'approved');
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-800 transition-colors"
                                >
                                  {t('studentTeachers.statusApproved')}
                                </button>
                              )}
                              {st.status !== 'rejected' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleQuickStatusChange(st, 'rejected');
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-800 transition-colors"
                                >
                                  {t('studentTeachers.statusRejected')}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(st.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleViewStudentTeacher(st)}
                        className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors"
                        title={t('studentTeachers.viewTitle')}
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(st)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('studentTeachers.editTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(st)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('studentTeachers.deleteTitle')}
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
                <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                  {selectedTeacherId
                    ? t('studentTeachers.noJoinsFoundForTeacher')
                    : t('studentTeachers.noJoinsFound')}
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
                {editingStudentTeacher ? t('studentTeachers.editJoin') : t('studentTeachers.addJoin')}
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
                  <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('studentTeachers.student')} *
                  </label>
                  <select
                    id="studentId"
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleInputChange}
                    required
                    disabled={!!editingStudentTeacher}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">{t('studentTeachers.selectStudent')}</option>
                    {students?.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.username} ({student.studentCode})
                      </option>
                    ))}
                  </select>
                  {editingStudentTeacher && (
                    <p className="text-xs text-gray-500 mt-1">{t('studentTeachers.cannotChangeStudent')}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="teacherId" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('studentTeachers.teacher')} *
                  </label>
                  <select
                    id="teacherId"
                    name="teacherId"
                    value={formData.teacherId}
                    onChange={handleInputChange}
                    required
                    disabled={!!editingStudentTeacher}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">{t('studentTeachers.selectTeacher')}</option>
                    {teachers?.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name} ({teacher.email})
                      </option>
                    ))}
                  </select>
                  {editingStudentTeacher && (
                    <p className="text-xs text-gray-500 mt-1">{t('studentTeachers.cannotChangeTeacher')}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('studentTeachers.status')} *
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pending">{t('studentTeachers.statusPending')}</option>
                    <option value="approved">{t('studentTeachers.statusApproved')}</option>
                    <option value="rejected">{t('studentTeachers.statusRejected')}</option>
                  </select>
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
                    ? (editingStudentTeacher ? t('studentTeachers.updating') : t('studentTeachers.creating')) 
                    : (editingStudentTeacher ? t('common.update') : t('common.create'))}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {studentTeacherToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('studentTeachers.confirmDelete')} {t('errors.actionCannotBeUndone')}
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

      {/* View Modal */}
      {viewingStudentTeacher && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">
                  {t('studentTeachers.joinDetails')}
                </h3>
                <button
                  onClick={handleCloseViewModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Student Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-4">{t('studentTeachers.student')}</h4>
                  <div className="flex items-center gap-4 mb-4">
                    {viewingStudentTeacher.student?.image ? (
                      <img
                        src={`${API_BASE_URL}${viewingStudentTeacher.student.image}`}
                        alt={viewingStudentTeacher.student.username}
                        className="w-20 h-20 rounded-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500 text-2xl font-medium">
                          {viewingStudentTeacher.student?.username?.charAt(0).toUpperCase() || 'S'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="text-lg font-medium text-gray-900">{viewingStudentTeacher.student?.username || '-'}</p>
                      <p className="text-sm text-gray-500">{viewingStudentTeacher.student?.studentCode || '-'}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm"><strong>{t('common.phone')}:</strong> {viewingStudentTeacher.student?.phoneNumber || '-'}</p>
                  </div>
                </div>

                {/* Teacher Info */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-4">{t('studentTeachers.teacher')}</h4>
                  <div className="space-y-2">
                    <p className="text-lg font-medium text-gray-900">{viewingStudentTeacher.teacher?.name || '-'}</p>
                    <p className="text-sm text-gray-500"><strong>{t('common.email')}:</strong> {viewingStudentTeacher.teacher?.email || '-'}</p>
                    <p className="text-sm text-gray-500"><strong>{t('common.phone')}:</strong> {viewingStudentTeacher.teacher?.phone || '-'}</p>
                  </div>
                </div>

                {/* Status */}
                <div className="md:col-span-2">
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('studentTeachers.status')}</h4>
                  <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(viewingStudentTeacher.status)}`}>
                    {getStatusText(viewingStudentTeacher.status)}
                  </span>
                </div>

                {/* Dates */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('common.createdAt')}</h4>
                  <p className="text-sm text-gray-900">
                    {new Date(viewingStudentTeacher.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">{t('common.updatedAt')}</h4>
                  <p className="text-sm text-gray-900">
                    {new Date(viewingStudentTeacher.updatedAt).toLocaleDateString()}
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
                    handleOpenEditModal(viewingStudentTeacher);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Edit size={18} />
                  {t('studentTeachers.editJoin')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

