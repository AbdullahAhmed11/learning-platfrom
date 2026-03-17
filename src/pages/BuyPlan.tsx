import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useGetAllPlansQuery } from '../store/api/plansApi';
import { useRequestPlanPurchaseMutation } from '../store/api/planPurchasesApi';
import { ArrowLeft, Upload, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BuyPlan() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: plans, isLoading: isLoadingPlans } = useGetAllPlansQuery();
  const [requestPlanPurchase, { isLoading: isSubmitting }] = useRequestPlanPurchaseMutation();

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [transferScreenshot, setTransferScreenshot] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const selectedPlan = plans?.find((p) => p.id === selectedPlanId);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error(t('buyPlan.invalidFileType'));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(t('buyPlan.fileTooLarge'));
        return;
      }
      setTransferScreenshot(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = () => {
    setTransferScreenshot(null);
    setPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanId) {
      toast.error(t('buyPlan.selectPlan'));
      return;
    }
    if (!transferScreenshot) {
      toast.error(t('buyPlan.uploadScreenshot'));
      return;
    }
    try {
      await requestPlanPurchase({
        planId: selectedPlanId,
        transferScreenshot,
      }).unwrap();
      toast.success(t('buyPlan.purchaseRequested'));
      navigate('/my-plan-purchases');
    } catch (err: any) {
      console.error('Failed to request plan purchase:', err);
      const errorMessage = err?.data?.error?.message || t('buyPlan.failedToRequest');
      toast.error(errorMessage);
    }
  };

  if (isLoadingPlans) {
    return (
      <div className="p-6">
        <p>{t('buyPlan.loading')}</p>
      </div>
    );
  }

  const plansList = plans || [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/plans')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={20} />
          {t('common.back')}
        </button>
        <h1 className="text-3xl font-bold">{t('buyPlan.title')}</h1>
        <p className="text-gray-600 mt-2">{t('buyPlan.subtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-2xl">
        <h2 className="text-xl font-bold mb-4">{t('buyPlan.selectPlan')}</h2>
        <div className="mb-6">
          <label htmlFor="planId" className="block text-sm font-medium text-gray-700 mb-2">
            {t('buyPlan.plan')} *
          </label>
          <select
            id="planId"
            value={selectedPlanId}
            onChange={(e) => setSelectedPlanId(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('buyPlan.selectPlanPlaceholder')}</option>
            {plansList.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} - {plan.price} {t('plans.currency')}
              </option>
            ))}
          </select>
        </div>

        {selectedPlan && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900">{selectedPlan.name}</h3>
            {selectedPlan.description && (
              <p className="text-sm text-gray-600 mt-1">{selectedPlan.description}</p>
            )}
            <p className="text-sm text-gray-700 mt-2">
              {t('plans.price')}: {selectedPlan.price} {t('plans.currency')}
            </p>
            {selectedPlan.features?.length > 0 && (
              <ul className="mt-2 text-sm text-gray-600 list-disc list-inside">
                {selectedPlan.features.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('buyPlan.transferScreenshot')} *
          </label>
          {!preview ? (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                id="transferScreenshot"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                required
              />
              <label htmlFor="transferScreenshot" className="cursor-pointer flex flex-col items-center gap-2">
                <Upload size={32} className="text-gray-400" />
                <span className="text-sm text-gray-600">{t('buyPlan.clickToUpload')}</span>
                <span className="text-xs text-gray-400">{t('buyPlan.maxFileSize')}</span>
              </label>
            </div>
          ) : (
            <div className="relative">
              <img
                src={preview}
                alt={t('buyPlan.screenshotPreview')}
                className="w-full max-w-md h-auto rounded-lg border border-gray-300"
              />
              <button
                type="button"
                onClick={handleRemoveFile}
                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-2 hover:bg-red-700"
                title={t('buyPlan.removeImage')}
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/plans')}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !selectedPlanId || !transferScreenshot}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={18} />
            {isSubmitting ? t('common.processing') : t('buyPlan.submitRequest')}
          </button>
        </div>
      </form>
    </div>
  );
}
