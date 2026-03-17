import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  useGetAllPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} from '../store/api/plansApi';
import { Plus, Edit, Trash2, X, Save, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Plan, CreatePlanRequest, UpdatePlanRequest } from '../store/api/plansApi';

interface PlanFormData {
  name: string;
  description: string;
  price: string;
  features: string[];
}

export default function Plans() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: plans, isLoading, error } = useGetAllPlansQuery();
  const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdatePlanMutation();
  const [deletePlan, { isLoading: isDeleting }] = useDeletePlanMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);
  const [formData, setFormData] = useState<PlanFormData>({
    name: '',
    description: '',
    price: '',
    features: [''],
  });

  const handleOpenAddModal = () => {
    setEditingPlan(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      features: [''],
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (plan: Plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name,
      description: plan.description || '',
      price: String(plan.price),
      features: plan.features?.length ? plan.features : [''],
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPlan(null);
    setFormData({ name: '', description: '', price: '', features: [''] });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    setFormData((prev) => {
      const next = [...prev.features];
      next[index] = value;
      return { ...prev, features: next };
    });
  };

  const addFeature = () => {
    setFormData((prev) => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index).length ? prev.features.filter((_, i) => i !== index) : [''],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      toast.error(t('plans.invalidPrice'));
      return;
    }
    const features = formData.features.map((f) => f.trim()).filter(Boolean);
    try {
      if (editingPlan) {
        const updateData: UpdatePlanRequest = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          price,
          features,
        };
        await updatePlan({ id: editingPlan.id, data: updateData }).unwrap();
      } else {
        const createData: CreatePlanRequest = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          price,
          features,
        };
        await createPlan(createData).unwrap();
      }
      handleCloseModal();
    } catch (err: any) {
      const msg = err?.data?.error?.message || err?.message || t('plans.failedToSave');
      toast.error(msg);
    }
  };

  const handleDeleteClick = (plan: Plan) => setPlanToDelete(plan);
  const handleCancelDelete = () => setPlanToDelete(null);
  const handleConfirmDelete = async () => {
    if (!planToDelete) return;
    try {
      await deletePlan(planToDelete.id).unwrap();
      setPlanToDelete(null);
    } catch (err: any) {
      toast.error(err?.data?.error?.message || t('plans.failedToDelete'));
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('plans.title')}</h1>
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  if (error) {
    const msg = 'status' in error && error.status === 401 ? t('errors.authenticationRequired') : t('plans.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('plans.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{msg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('plans.title')}</h1>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={20} />
          {t('plans.addPlan')}
        </button>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('plans.name')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('plans.description')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('plans.price')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('plans.features')}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {plans && plans.length > 0 ? (
              plans.map((plan) => (
                <tr key={plan.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{plan.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{plan.description || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{plan.price}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {plan.features?.length ? (
                      <ul className="list-disc list-inside space-y-0.5">
                        {plan.features.slice(0, 3).map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                        {plan.features.length > 3 && (
                          <li className="text-gray-400">+{plan.features.length - 3} more</li>
                        )}
                      </ul>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => navigate(`/exams?planId=${plan.id}`)}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded"
                        title={t('plans.viewExams')}
                      >
                        <FileText size={18} />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(plan)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        title={t('common.edit')}
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(plan)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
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
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  {t('plans.noPlans')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full my-8">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">
                {editingPlan ? t('plans.editPlan') : t('plans.addPlan')}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('plans.name')} *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('plans.description')}</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('plans.price')} *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min={0}
                  step={0.01}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('plans.features')}</label>
                <div className="space-y-2">
                  {formData.features.map((f, i) => (
                    <div key={i} className="flex gap-2">
                      <input
                        type="text"
                        value={f}
                        onChange={(e) => handleFeatureChange(i, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                        placeholder={t('plans.featurePlaceholder')}
                      />
                      <button
                        type="button"
                        onClick={() => removeFeature(i)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                        title={t('common.delete')}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addFeature}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    + {t('plans.addFeature')}
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isCreating || isUpdating ? t('common.processing') : t('common.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {planToDelete && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold mb-2">{t('errors.confirmDelete')}</h2>
            <p className="text-gray-600 mb-6">
              {t('plans.confirmDelete', { name: planToDelete.name })} {t('errors.actionCannotBeUndone')}
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={handleCancelDelete} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
