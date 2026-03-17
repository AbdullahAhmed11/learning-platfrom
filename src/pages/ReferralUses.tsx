import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetReferralUsesQuery,
  useDeleteReferralUseMutation,
  useGetReferralStatsByReferrerQuery,
} from '../store/api/referralUsesApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { Trash2, X, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ReferralUseItem } from '../store/api/referralUsesApi';

export default function ReferralUses() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [referrerFilter, setReferrerFilter] = useState<string>('');

  const { data: students } = useGetAllStudentsQuery();
  const { data, isLoading, error } = useGetReferralUsesQuery({
    page,
    limit: 15,
    ...(referrerFilter && { referrerStudentId: referrerFilter }),
  });
  const { data: stats } = useGetReferralStatsByReferrerQuery(referrerFilter, {
    skip: !referrerFilter,
  });
  const [deleteReferralUse, { isLoading: isDeleting }] = useDeleteReferralUseMutation();

  const [itemToDelete, setItemToDelete] = useState<ReferralUseItem | null>(null);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteReferralUse(itemToDelete.id).unwrap();
      setItemToDelete(null);
      toast.success(t('referralUses.deleted'));
    } catch {
      toast.error(t('referralUses.failedToDelete'));
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('referralUses.title')}</h1>
        <p>{t('referralUses.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('referralUses.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{t('referralUses.errorLoading')}</p>
        </div>
      </div>
    );
  }

  const list = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const maxUses = data?.maxUsesPerReferrer ?? 20;

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">{t('referralUses.title')}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter size={18} className="text-gray-500" />
          <select
            value={referrerFilter}
            onChange={(e) => {
              setReferrerFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('referralUses.filterAll')}</option>
            {students?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.studentCode} – {s.username}
              </option>
            ))}
          </select>
          {referrerFilter && stats && (
            <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
              {stats.count} / {stats.max} {t('referralUses.uses')}
            </span>
          )}
        </div>
      </div>

      <p className="text-gray-600 mb-4">
        {t('referralUses.subtitle')} {maxUses}.
      </p>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.referrerCode')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.referrerName')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.referredCode')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.referredName')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.points')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('referralUses.usedAt')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {list.length > 0 ? (
              list.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.referrerStudentCode ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.referrerUsername ?? '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.referredStudentCode ?? '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.referredUsername ?? '—'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    +{item.pointsGranted}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(item.usedAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <button
                      type="button"
                      onClick={() => setItemToDelete(item)}
                      className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded"
                      title={t('common.delete')}
                      disabled={isDeleting}
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                  {t('referralUses.noItems')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            {t('common.previous')}
          </button>
          <span className="px-3 py-1 text-sm text-gray-600">
            {t('common.showing')} {page} {t('common.of')} {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            {t('common.next')}
          </button>
        </div>
      )}

      {itemToDelete && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold mb-4">{t('errors.confirmDelete')}</h2>
            <p className="text-gray-600 mb-6">
              {t('referralUses.confirmDelete')} {t('errors.actionCannotBeUndone')}
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                <Trash2 size={18} />
                {isDeleting ? t('common.loading') : t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
