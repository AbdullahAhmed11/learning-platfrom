import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetAllCommonExamMistakesQuery,
  useCreateCommonExamMistakeMutation,
  useUpdateCommonExamMistakeMutation,
  useDeleteCommonExamMistakeMutation,
} from '../store/api/commonExamMistakesApi';
import { Plus, Edit, Trash2, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import type {
  CommonExamMistakeItem,
  CreateCommonExamMistakeRequest,
  UpdateCommonExamMistakeRequest,
} from '../store/api/commonExamMistakesApi';

interface FormData {
  title: string;
  content: string;
  subject: string;
  order: string;
  published: boolean;
}

export default function CommonExamMistakes() {
  const { t } = useTranslation();
  const { data: list, isLoading, error } = useGetAllCommonExamMistakesQuery();
  const [createItem, { isLoading: isCreating }] = useCreateCommonExamMistakeMutation();
  const [updateItem, { isLoading: isUpdating }] = useUpdateCommonExamMistakeMutation();
  const [deleteItem, { isLoading: isDeleting }] = useDeleteCommonExamMistakeMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CommonExamMistakeItem | null>(null);
  const [itemToDelete, setItemToDelete] = useState<CommonExamMistakeItem | null>(null);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    content: '',
    subject: '',
    order: '0',
    published: true,
  });

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: '',
      content: '',
      subject: '',
      order: '0',
      published: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: CommonExamMistakeItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      content: item.content,
      subject: item.subject || '',
      order: String(item.order ?? 0),
      published: item.published ?? true,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({
      title: '',
      content: '',
      subject: '',
      order: '0',
      published: true,
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const orderNum = parseInt(formData.order, 10);
      if (editingItem) {
        const updateData: UpdateCommonExamMistakeRequest = {
          title: formData.title,
          content: formData.content,
          subject: formData.subject || undefined,
          order: isNaN(orderNum) ? 0 : orderNum,
          published: formData.published,
        };
        await updateItem({
          id: editingItem.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateCommonExamMistakeRequest = {
          title: formData.title,
          content: formData.content,
          subject: formData.subject || undefined,
          order: isNaN(orderNum) ? 0 : orderNum,
          published: formData.published,
        };
        await createItem(createData).unwrap();
      }
      handleCloseModal();
      toast.success(editingItem ? t('commonExamMistakes.updated') : t('commonExamMistakes.created'));
    } catch (err) {
      console.error('Failed to save:', err);
      const errorMessage =
        'data' in (err as any) &&
        typeof (err as any).data === 'object' &&
        (err as any).data &&
        'error' in (err as any).data
          ? typeof (err as any).data.error === 'object' &&
            (err as any).data.error &&
            'message' in (err as any).data.error
            ? String((err as any).data.error.message)
            : t('commonExamMistakes.failedToSave')
          : t('commonExamMistakes.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (item: CommonExamMistakeItem) => {
    setItemToDelete(item);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteItem(itemToDelete.id).unwrap();
      setItemToDelete(null);
      toast.success(t('commonExamMistakes.deleted'));
    } catch (err) {
      console.error('Failed to delete:', err);
      toast.error(t('commonExamMistakes.failedToDelete'));
    }
  };

  const handleCancelDelete = () => {
    setItemToDelete(null);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('commonExamMistakes.title')}</h1>
        <p>{t('commonExamMistakes.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage =
      'status' in error
        ? error.status === 401
          ? t('errors.authenticationRequired')
          : error.status === 500
            ? t('errors.serverError')
            : `${t('common.error')}: ${error.status}`
        : t('commonExamMistakes.errorLoading');

    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('commonExamMistakes.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('commonExamMistakes.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('commonExamMistakes.add')}
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('commonExamMistakes.order')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('commonExamMistakes.titleLabel')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider max-w-[200px] truncate">
                {t('commonExamMistakes.content')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('commonExamMistakes.subject')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('commonExamMistakes.published')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {list && list.length > 0 ? (
              list.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.order}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-[200px] truncate">
                    {item.content.replace(/<[^>]*>/g, '').length > 80
                      ? `${item.content.replace(/<[^>]*>/g, '').slice(0, 80)}…`
                      : item.content.replace(/<[^>]*>/g, '')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{item.subject || '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        item.published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {item.published ? t('commonExamMistakes.publishedYes') : t('commonExamMistakes.publishedNo')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('common.edit')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(item)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('common.delete')}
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
                  {t('commonExamMistakes.noItems')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 overflow-y-auto py-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 my-8">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingItem ? t('commonExamMistakes.edit') : t('commonExamMistakes.add')}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('commonExamMistakes.titleLabel')} *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('commonExamMistakes.content')} *
                  </label>
                  <textarea
                    id="content"
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    required
                    rows={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('commonExamMistakes.subject')} ({t('common.optional')})
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder={t('commonExamMistakes.subjectPlaceholder')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-1">
                    {t('commonExamMistakes.order')}
                  </label>
                  <input
                    type="number"
                    id="order"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    min={0}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="published"
                    name="published"
                    checked={formData.published}
                    onChange={handleInputChange}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="published" className="text-sm font-medium text-gray-700">
                    {t('commonExamMistakes.published')}
                  </label>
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
                    ? editingItem
                      ? t('common.update')
                      : t('common.create')
                    : editingItem
                      ? t('common.update')
                      : t('common.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
              <p className="text-gray-600 mb-6">
                {t('commonExamMistakes.confirmDelete', { title: itemToDelete.title })} {t('errors.actionCannotBeUndone')}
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
