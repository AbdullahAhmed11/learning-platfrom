import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useGetMyPlanPurchasesQuery } from '../store/api/planPurchasesApi';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { transferScreenshotUrl } from '../utils/apiBaseUrl';

export default function MyPlanPurchases() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: purchases, isLoading, error } = useGetMyPlanPurchasesQuery();

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('myPlanPurchases.title')}</h1>
        <p>{t('myPlanPurchases.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage =
      'status' in error
        ? error.status === 401
          ? t('errors.authenticationRequired')
          : t('myPlanPurchases.errorLoading')
        : t('myPlanPurchases.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('myPlanPurchases.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  const purchasesList = purchases || [];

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
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">{t('myPlanPurchases.title')}</h1>
            <p className="text-gray-600 mt-2">{t('myPlanPurchases.subtitle')}</p>
          </div>
          <button
            onClick={() => navigate('/buy-plan')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <ShoppingBag size={20} />
            {t('myPlanPurchases.buyPlan')}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        {purchasesList.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">{t('myPlanPurchases.noPurchases')}</p>
            <button
              onClick={() => navigate('/buy-plan')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {t('myPlanPurchases.buyPlan')}
            </button>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.plan')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.price')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.requestedAt')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.screenshot')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {purchasesList.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{purchase.planName || purchase.planId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {purchase.price} {t('plans.currency')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {purchase.status === 'pending' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                        {t('planPurchases.pending')}
                      </span>
                    )}
                    {purchase.status === 'approved' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                        {t('planPurchases.approved')}
                      </span>
                    )}
                    {purchase.status === 'rejected' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                        {t('planPurchases.rejected')}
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
                        {t('planPurchases.viewScreenshot')}
                      </a>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
