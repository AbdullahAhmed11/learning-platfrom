import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetAllPaymentWalletsQuery,
  useCreatePaymentWalletMutation,
  useUpdatePaymentWalletMutation,
  useDeletePaymentWalletMutation,
} from '../store/api/paymentWalletsApi';
import { Plus, Edit, Trash2, X, Save, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import type {
  PaymentWallet,
  CreatePaymentWalletRequest,
  UpdatePaymentWalletRequest,
} from '../store/api/paymentWalletsApi';

interface FormData {
  name: string;
  phone: string;
  isActive: boolean;
}

export default function PaymentWallets() {
  const { t } = useTranslation();
  const { data: wallets, isLoading, error } = useGetAllPaymentWalletsQuery();
  const [createWallet, { isLoading: isCreating }] = useCreatePaymentWalletMutation();
  const [updateWallet, { isLoading: isUpdating }] = useUpdatePaymentWalletMutation();
  const [deleteWallet, { isLoading: isDeleting }] = useDeletePaymentWalletMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<PaymentWallet | null>(null);
  const [walletToDelete, setWalletToDelete] = useState<PaymentWallet | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    isActive: true,
  });

  const handleOpenAddModal = () => {
    setEditingWallet(null);
    setFormData({ name: '', phone: '', isActive: true });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (wallet: PaymentWallet) => {
    setEditingWallet(wallet);
    setFormData({
      name: wallet.name,
      phone: wallet.phone,
      isActive: wallet.isActive,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingWallet(null);
    setFormData({ name: '', phone: '', isActive: true });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingWallet) {
        const updateData: UpdatePaymentWalletRequest = {
          name: formData.name,
          phone: formData.phone,
          isActive: formData.isActive,
        };
        await updateWallet({
          id: editingWallet.id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreatePaymentWalletRequest = {
          name: formData.name,
          phone: formData.phone,
          isActive: formData.isActive,
        };
        await createWallet(createData).unwrap();
      }
      handleCloseModal();
      toast.success(
        editingWallet
          ? t('paymentWallets.updated')
          : t('paymentWallets.created')
      );
    } catch (err) {
      const errorMessage =
        'data' in (err as object) &&
        typeof (err as { data?: { error?: { message?: string } } }).data === 'object' &&
        (err as { data?: { error?: { message?: string } } }).data?.error?.message
          ? String((err as { data: { error: { message: string } } }).data.error.message)
          : t('paymentWallets.failedToSave');
      toast.error(errorMessage);
    }
  };

  const handleDeleteClick = (wallet: PaymentWallet) => {
    setWalletToDelete(wallet);
  };

  const handleConfirmDelete = async () => {
    if (!walletToDelete) return;
    try {
      await deleteWallet(walletToDelete.id).unwrap();
      setWalletToDelete(null);
      toast.success(t('paymentWallets.deleted'));
    } catch {
      toast.error(t('paymentWallets.failedToDelete'));
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('paymentWallets.title')}</h1>
        <p>{t('paymentWallets.loading')}</p>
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
        : t('paymentWallets.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('paymentWallets.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Wallet size={32} />
          {t('paymentWallets.title')}
        </h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          {t('paymentWallets.addWallet')}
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
                {t('paymentWallets.phone')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('paymentWallets.status')}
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
            {wallets && wallets.length > 0 ? (
              wallets.map((wallet) => (
                <tr key={wallet.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {wallet.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {wallet.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        wallet.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {wallet.isActive
                        ? t('paymentWallets.active')
                        : t('paymentWallets.inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(wallet.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditModal(wallet)}
                        className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded transition-colors"
                        title={t('paymentWallets.editWalletTitle')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(wallet)}
                        className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors"
                        title={t('paymentWallets.deleteWalletTitle')}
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
                <td
                  colSpan={5}
                  className="px-6 py-4 text-center text-sm text-gray-500"
                >
                  {t('paymentWallets.noWalletsFound')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingWallet
                  ? t('paymentWallets.editWallet')
                  : t('paymentWallets.addWallet')}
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
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {t('common.name')}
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
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {t('paymentWallets.phone')}
                  </label>
                  <input
                    type="text"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="isActive"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    {t('paymentWallets.status')}
                  </label>
                  <select
                    id="isActive"
                    name="isActive"
                    value={formData.isActive ? 'true' : 'false'}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.value === 'true',
                      }))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="true">{t('paymentWallets.active')}</option>
                    <option value="false">{t('paymentWallets.inactive')}</option>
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
                    ? editingWallet
                      ? t('paymentWallets.updating')
                      : t('paymentWallets.creating')
                    : editingWallet
                      ? t('common.update')
                      : t('common.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {walletToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">
                {t('errors.confirmDelete')}
              </h2>
              <p className="text-gray-600 mb-6">
                {t('paymentWallets.confirmDelete', {
                  name: walletToDelete.name,
                })}{' '}
                {t('errors.actionCannotBeUndone')}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setWalletToDelete(null)}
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
