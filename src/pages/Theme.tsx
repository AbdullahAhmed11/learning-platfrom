import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetColorsQuery, useUpdateColorsMutation } from '../store/api/colorsApi';
import { Palette, Save, Loader2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Theme() {
  const { t } = useTranslation();
  const { data: colors, isLoading, error } = useGetColorsQuery();
  const [updateColors, { isLoading: isUpdating }] = useUpdateColorsMutation();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    mainColor: '',
    secondColor: '',
    textMainColor: '',
    textSecondColor: '',
    sidebarBg: '',
    sidebarText: '',
    logo: null as File | null,
    logoUrl: '',
    logoText: '',
    logoTextColor: '',
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [viewLogoError, setViewLogoError] = useState(false);

  const handleEdit = () => {
    if (colors) {
      setFormData({
        mainColor: colors.mainColor,
        secondColor: colors.secondColor,
        textMainColor: colors.textMainColor,
        textSecondColor: colors.textSecondColor,
        sidebarBg: colors.sidebarBg || '',
        sidebarText: colors.sidebarText || '',
        logo: null,
        logoUrl: colors.logo || '',
        logoText: colors.logoText || '',
        logoTextColor: colors.logoTextColor || '#000000',
      });
      setLogoPreview(colors.logo || null);
      setLogoError(false);
      setViewLogoError(false);
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      mainColor: '',
      secondColor: '',
      textMainColor: '',
      textSecondColor: '',
      sidebarBg: '',
      sidebarText: '',
      logo: null,
      logoUrl: '',
      logoText: '',
      logoTextColor: '',
    });
    setLogoPreview(null);
    setLogoError(false);
    setViewLogoError(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        logo: file,
        logoUrl: '', // Clear URL when file is selected
      }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData((prev) => ({
      ...prev,
      logoUrl: url,
      logo: null, // Clear file when URL is entered
    }));
    setLogoPreview(url || null);
  };

  const handleRemoveLogo = () => {
    setFormData((prev) => ({
      ...prev,
      logo: null,
      logoUrl: '',
    }));
    setLogoPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const updateData: any = {};
      
      if (formData.mainColor) updateData.mainColor = formData.mainColor;
      if (formData.secondColor) updateData.secondColor = formData.secondColor;
      if (formData.textMainColor) updateData.textMainColor = formData.textMainColor;
      if (formData.textSecondColor) updateData.textSecondColor = formData.textSecondColor;
      if (formData.sidebarBg) updateData.sidebarBg = formData.sidebarBg;
      if (formData.sidebarText) updateData.sidebarText = formData.sidebarText;
      if (formData.logoText !== undefined) updateData.logoText = formData.logoText;
      if (formData.logoTextColor) updateData.logoTextColor = formData.logoTextColor;
      
      // Prefer file over URL, but allow URL if no file
      if (formData.logo) {
        updateData.logo = formData.logo;
      } else if (formData.logoUrl) {
        updateData.logo = formData.logoUrl;
      }
      
      await updateColors(updateData).unwrap();
      setIsEditing(false);
      setLogoError(false);
      setViewLogoError(false);
    } catch (err) {
      console.error('Failed to update colors:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : 'Failed to update theme. Please try again.'
        : 'Failed to update theme. Please try again.';
      toast.error(errorMessage);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="animate-spin" size={20} />
          <p>{t('theme.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = 'status' in error 
      ? error.status === 401 
        ? t('errors.authenticationRequired')
        : error.status === 500
        ? t('errors.serverError')
        : `Error: ${error.status}`
      : t('theme.errorLoading');
    
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (!colors) {
    return null;
  }

  const displayColors = isEditing ? formData : colors;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Palette className="text-blue-600" size={28} />
          <h1 className="text-2xl font-bold">{t('theme.title')}</h1>
        </div>
        {!isEditing && (
          <button
            onClick={handleEdit}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Save size={18} />
            {t('theme.editTheme')}
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {/* Color Picker Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Main Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.mainColor')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="mainColor"
                  value={isEditing ? (formData.mainColor || '#000000') : colors.mainColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="mainColor"
                  value={isEditing ? (formData.mainColor || '') : colors.mainColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#000000"
                />
              </div>
            </div>

            {/* Second Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.secondColor')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="secondColor"
                  value={isEditing ? (formData.secondColor || '#ffffff') : colors.secondColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="secondColor"
                  value={isEditing ? (formData.secondColor || '') : colors.secondColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#ffffff"
                />
              </div>
            </div>

            {/* Text Main Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.textMainColor')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="textMainColor"
                  value={isEditing ? (formData.textMainColor || '#ffffff') : colors.textMainColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="textMainColor"
                  value={isEditing ? (formData.textMainColor || '') : colors.textMainColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#ffffff"
                />
              </div>
            </div>

            {/* Text Second Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.textSecondColor')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="textSecondColor"
                  value={isEditing ? (formData.textSecondColor || '#000000') : colors.textSecondColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="textSecondColor"
                  value={isEditing ? (formData.textSecondColor || '') : colors.textSecondColor}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#000000"
                />
              </div>
            </div>

            {/* Sidebar Background Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.sidebarBg')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="sidebarBg"
                  value={isEditing ? (formData.sidebarBg || '#f5f5f5') : (colors.sidebarBg || '#f5f5f5')}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="sidebarBg"
                  value={isEditing ? (formData.sidebarBg || '') : (colors.sidebarBg || '')}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#f5f5f5"
                />
              </div>
            </div>

            {/* Sidebar Text Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('theme.sidebarText')}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  name="sidebarText"
                  value={isEditing ? (formData.sidebarText || '#000000') : (colors.sidebarText || '#000000')}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer disabled:cursor-not-allowed"
                />
                <input
                  type="text"
                  name="sidebarText"
                  value={isEditing ? (formData.sidebarText || '') : (colors.sidebarText || '')}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>

            {/* Logo Section */}
            <div className="border-t border-gray-200 pt-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t('theme.logo')}
                </label>
                
                {isEditing ? (
                <div className="space-y-4">
                  {/* Logo Preview */}
                  {!logoError && (logoPreview || colors.logo) ? (
                    <div className="relative inline-block" key="edit-logo-preview">
                      <img
                        src={logoPreview || colors.logo || ''}
                        alt={t('theme.logoPreview')}
                        className="max-w-xs max-h-32 object-contain rounded-lg border border-gray-300"
                        onError={() => {
                          setLogoError(true);
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors z-10"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : logoError && (logoPreview || colors.logo) ? (
                    <div className="text-sm text-gray-500" key="edit-logo-error">
                      <p>{t('theme.failedToLoadLogo')}</p>
                      <p className="text-xs mt-1">{t('theme.logoUrlLabel')}: {logoPreview || colors.logo}</p>
                    </div>
                  ) : null}
                  
                  {/* File Upload */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">
                      {t('theme.uploadLogoFile')}
                    </label>
                    <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50 transition-colors w-fit">
                      <Upload size={18} className="text-gray-600" />
                      <span className="text-sm text-gray-700">{t('theme.chooseFile')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    {formData.logo && (
                      <p className="text-xs text-gray-500 mt-1">{formData.logo.name}</p>
                    )}
                  </div>
                  
                  {/* Or URL Input */}
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">
                      {t('theme.orEnterLogoUrl')}
                    </label>
                    <input
                      type="url"
                      value={formData.logoUrl}
                      onChange={handleLogoUrlChange}
                      placeholder={t('theme.logoUrlPlaceholder')}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div key="view-logo">
                  {colors.logo && !viewLogoError ? (
                    <img
                      key="view-logo-img"
                      src={colors.logo}
                      alt={t('theme.logo')}
                      className="max-w-xs max-h-32 object-contain rounded-lg border border-gray-300"
                      onError={() => {
                        setViewLogoError(true);
                      }}
                    />
                  ) : colors.logo && viewLogoError ? (
                    <div className="text-sm text-gray-500" key="view-logo-error">
                      <p>{t('theme.failedToLoadLogo')}</p>
                      <p className="text-xs mt-1">{t('theme.logoUrlLabel')}: {colors.logo}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">{t('theme.noLogoUploaded')}</p>
                  )}
                </div>
              )}
              </div>

              {/* Logo Text Section */}
              <div className="border-t border-gray-200 pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  {t('theme.logoText')}
                </label>
                
                {isEditing ? (
                  <div className="space-y-4">
                    {/* Logo Text Input */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">
                        {t('theme.logoText')}
                      </label>
                      <input
                        type="text"
                        name="logoText"
                        value={formData.logoText}
                        onChange={handleInputChange}
                        placeholder={t('theme.logoTextPlaceholder')}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      />
                    </div>
                    
                    {/* Logo Text Color */}
                    <div>
                      <label className="block text-sm text-gray-600 mb-2">
                        {t('theme.logoTextColor')}
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          name="logoTextColor"
                          value={formData.logoTextColor || '#000000'}
                          onChange={handleInputChange}
                          className="w-16 h-16 rounded-lg border-2 border-gray-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          name="logoTextColor"
                          value={formData.logoTextColor || ''}
                          onChange={handleInputChange}
                          placeholder={t('theme.colorPlaceholder')}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-sm"
                        />
                      </div>
                    </div>
                    
                    {/* Logo Text Preview */}
                    {formData.logoText && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-xs text-gray-600 mb-2">{t('theme.previewLabel')}</p>
                        <div
                          className="text-2xl font-bold"
                          style={{
                            color: formData.logoTextColor || '#000000',
                          }}
                        >
                          {formData.logoText}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    {colors.logoText ? (
                      <div className="space-y-2">
                        <div
                          className="text-2xl font-bold"
                          style={{
                            color: colors.logoTextColor || '#000000',
                          }}
                        >
                          {colors.logoText}
                        </div>
                        <p className="text-xs text-gray-500">
                          {t('theme.colorLabel')}: {colors.logoTextColor || '#000000'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-sm">{t('theme.noLogoText')}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Color Preview */}
            <div className="border-t border-gray-200 pt-6 mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {t('theme.preview')}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div
                  className="rounded-lg p-4 shadow-sm"
                  style={{
                    backgroundColor: displayColors.mainColor || colors.mainColor,
                    color: displayColors.textMainColor || colors.textMainColor,
                  }}
                >
                  <p className="font-medium">{t('theme.mainColor')}</p>
                  <p className="text-sm opacity-90 mt-1">{t('theme.sampleTextMain')}</p>
                </div>
                <div
                  className="rounded-lg p-4 shadow-sm"
                  style={{
                    backgroundColor: displayColors.secondColor || colors.secondColor,
                    color: displayColors.textSecondColor || colors.textSecondColor,
                  }}
                >
                  <p className="font-medium">{t('theme.secondColor')}</p>
                  <p className="text-sm opacity-90 mt-1">{t('theme.sampleTextSecond')}</p>
                </div>
                <div
                  className="rounded-lg p-4 shadow-sm"
                  style={{
                    backgroundColor: displayColors.sidebarBg || colors.sidebarBg || '#f5f5f5',
                    color: displayColors.sidebarText || colors.sidebarText || '#000000',
                  }}
                >
                  <p className="font-medium">{t('theme.sidebarBg')}</p>
                  <p className="text-sm opacity-90 mt-1">{t('theme.sampleTextSidebar')}</p>
                </div>
              </div>
            </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    {t('common.loading')}
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    {t('theme.saveChanges')}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
