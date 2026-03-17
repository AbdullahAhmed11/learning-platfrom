import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetTabsConfigQuery, useUpdateTabsConfigMutation } from '../store/api/tabsConfigApi';
import type { TabItem } from '../store/api/tabsConfigApi';
import { Save, Eye, EyeOff, ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

/** Default tabs including common-mistakes (matches backend defaults). */
const DEFAULT_TABS: TabItem[] = [
  { key: 'profile', titleAr: 'الملف الشخصي', titleEn: 'Profile', icon: 'person', order: 0, isVisible: true },
  { key: 'exams', titleAr: 'الامتحانات', titleEn: 'Exams', icon: 'assignment', order: 1, isVisible: true },
  { key: 'chats', titleAr: 'المحادثات', titleEn: 'Chats', icon: 'chat', order: 2, isVisible: true },
  { key: 'challenge', titleAr: 'التحدي', titleEn: 'Challenge', icon: 'emoji-events', order: 3, isVisible: true },
  { key: 'mistakes', titleAr: 'الأخطاء', titleEn: 'Mistakes', icon: 'error-outline', order: 4, isVisible: true },
  { key: 'common-mistakes', titleAr: 'الأخطاء الشائعة', titleEn: 'Common Mistakes', icon: 'warning', order: 5, isVisible: true },
];

export default function TabsConfig() {
  const { t } = useTranslation();
  const { data: config, isLoading, error } = useGetTabsConfigQuery();
  const [updateTabsConfig, { isLoading: isUpdating }] = useUpdateTabsConfigMutation();

  const [tabs, setTabs] = useState<TabItem[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (config?.tabs) {
      setTabs([...config.tabs].sort((a, b) => a.order - b.order));
    }
  }, [config]);

  const handleRestoreDefaults = () => {
    setTabs(DEFAULT_TABS.map((tab, i) => ({ ...tab, order: i })));
    setHasChanges(true);
    toast.success(t('tabsConfig.restoredDefaults'));
  };

  const handleToggleVisible = (key: string) => {
    setTabs((prev) =>
      prev.map((tab) =>
        tab.key === key ? { ...tab, isVisible: !tab.isVisible } : tab
      )
    );
    setHasChanges(true);
  };

  const moveTab = (index: number, direction: 'up' | 'down') => {
    const newTabs = [...tabs];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= newTabs.length) return;
    [newTabs[index], newTabs[target]] = [newTabs[target], newTabs[index]];
    const reordered = newTabs.map((t, i) => ({ ...t, order: i }));
    setTabs(reordered);
    setHasChanges(true);
  };

  const handleSave = async () => {
    try {
      await updateTabsConfig({ tabs }).unwrap();
      setHasChanges(false);
      toast.success(t('tabsConfig.saved'));
    } catch (err: any) {
      console.error('Failed to update tabs config:', err);
      toast.error(err?.data?.error?.message || t('tabsConfig.failedToSave'));
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('tabsConfig.title')}</h1>
        <p>{t('tabsConfig.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage =
      'status' in error && error.status === 401
        ? t('errors.authenticationRequired')
        : t('tabsConfig.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('tabsConfig.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('tabsConfig.title')}</h1>
          <p className="text-gray-600 mt-2">{t('tabsConfig.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            <RefreshCw size={18} />
            {t('tabsConfig.restoreDefaults')}
          </button>
          {hasChanges && (
            <button
              onClick={handleSave}
              disabled={isUpdating}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={20} />
              {isUpdating ? t('common.processing') : t('common.save')}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.order')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.key')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.titleAr')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.titleEn')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.icon')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('tabsConfig.visible')}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t('common.actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tabs.map((tab, index) => (
              <tr key={tab.key} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {index + 1}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="font-mono text-sm font-medium text-gray-900">{tab.key}</span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{tab.titleAr}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{tab.titleEn}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {tab.icon}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(tab.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                      tab.isVisible
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                    title={tab.isVisible ? t('tabsConfig.hide') : t('tabsConfig.show')}
                  >
                    {tab.isVisible ? (
                      <>
                        <Eye size={14} />
                        {t('tabsConfig.visible')}
                      </>
                    ) : (
                      <>
                        <EyeOff size={14} />
                        {t('tabsConfig.hidden')}
                      </>
                    )}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => moveTab(index, 'up')}
                      disabled={index === 0}
                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                      title={t('tabsConfig.moveUp')}
                    >
                      <ArrowUp size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTab(index, 'down')}
                      disabled={index === tabs.length - 1}
                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                      title={t('tabsConfig.moveDown')}
                    >
                      <ArrowDown size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-gray-500">{t('tabsConfig.help')}</p>
    </div>
  );
}
