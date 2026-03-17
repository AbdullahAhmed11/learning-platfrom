import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetAllPlanPurchasesQuery,
  useApprovePlanPurchaseMutation,
  useRejectPlanPurchaseMutation,
} from '../store/api/planPurchasesApi';
import { Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { transferScreenshotUrl } from '../utils/apiBaseUrl';
import type { PlanPurchase } from '../store/api/planPurchasesApi';

export default function PlanPurchases() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('');

  const { data: purchases, isLoading, error, refetch } = useGetAllPlanPurchasesQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  const [approvePlanPurchase, { isLoading: isApproving }] = useApprovePlanPurchaseMutation();
  const [rejectPlanPurchase, { isLoading: isRejecting }] = useRejectPlanPurchaseMutation();

  const [purchaseToReject, setPurchaseToReject] = useState<PlanPurchase | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleApprove = async (purchase: PlanPurchase) => {
    if (
      !window.confirm(
        t('planPurchases.confirmApprove', {
          student: purchase.studentName,
          plan: purchase.planName,
        })
      )
    ) {
      return;
    }
    try {
      await approvePlanPurchase(purchase.id).unwrap();
      refetch();
      toast.success(t('planPurchases.purchaseApproved'));
    } catch (err: any) {
      console.error('Failed to approve plan purchase:', err);
      toast.error(err?.data?.error?.message || t('planPurchases.failedToApprove'));
    }
  };

  const handleRejectClick = (purchase: PlanPurchase) => {
    setPurchaseToReject(purchase);
    setRejectionReason('');
  };

  const handleConfirmReject = async () => {
    if (!purchaseToReject) return;
    try {
      await rejectPlanPurchase({
        id: purchaseToReject.id,
        data: { rejectionReason: rejectionReason || undefined },
      }).unwrap();
      refetch();
      setPurchaseToReject(null);
      setRejectionReason('');
      toast.success(t('planPurchases.purchaseRejected'));
    } catch (err: any) {
      console.error('Failed to reject plan purchase:', err);
      toast.error(err?.data?.error?.message || t('planPurchases.failedToReject'));
    }
  };

  const handleCancelReject = () => {
    setPurchaseToReject(null);
    setRejectionReason('');
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('planPurchases.title')}</h1>
        <p>{t('planPurchases.loading')}</p>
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
        : t('planPurchases.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('planPurchases.title')}</h1>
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
        <h1 className="text-3xl font-bold">{t('planPurchases.title')}</h1>
        <p className="text-gray-600 mt-2">{t('planPurchases.subtitle')}</p>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('planPurchases.filterByStatus')}
            </label>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'pending' | 'approved' | 'rejected' | '')
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('planPurchases.allStatuses')}</option>
              <option value="pending">{t('planPurchases.pending')}</option>
              <option value="approved">{t('planPurchases.approved')}</option>
              <option value="rejected">{t('planPurchases.rejected')}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        {purchasesList.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">{t('planPurchases.noPurchases')}</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('planPurchases.student')}
                </th>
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
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('common.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {purchasesList.map((purchase) => (
                <tr key={purchase.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{purchase.studentName}</div>
                    {purchase.studentUsername && (
                      <div className="text-sm text-gray-500">@{purchase.studentUsername}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {purchase.planName || purchase.planId}
                    </div>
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
                      <span className="text-gray-400">{t('planPurchases.noScreenshot')}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {purchase.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleApprove(purchase)}
                          disabled={isApproving || isRejecting}
                          className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                          title={t('planPurchases.approve')}
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => handleRejectClick(purchase)}
                          disabled={isApproving || isRejecting}
                          className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                          title={t('planPurchases.reject')}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
                    {purchase.status === 'approved' && purchase.approvedAt && (
                      <div className="text-xs text-gray-500">
                        {t('planPurchases.approvedOn')}{' '}
                        {new Date(purchase.approvedAt).toLocaleDateString()}
                      </div>
                    )}
                    {purchase.status === 'rejected' && purchase.rejectedAt && (
                      <div className="text-xs text-gray-500">
                        {t('planPurchases.rejectedOn')}{' '}
                        {new Date(purchase.rejectedAt).toLocaleDateString()}
                        {purchase.rejectionReason && (
                          <div className="text-red-600 mt-1">{purchase.rejectionReason}</div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {purchaseToReject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">{t('planPurchases.rejectPurchase')}</h3>
            <p className="text-gray-600 mb-4">
              {t('planPurchases.rejectMessage', {
                student: purchaseToReject.studentName,
                plan: purchaseToReject.planName,
              })}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('planPurchases.rejectionReason')} ({t('common.optional')})
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('planPurchases.rejectionReasonPlaceholder')}
              />
            </div>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleCancelReject}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                disabled={isRejecting}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                disabled={isRejecting}
              >
                {isRejecting ? t('common.processing') : t('planPurchases.reject')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
