import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useRequestBuildExamMutation } from '../store/api/examBuildRequestsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllChaptersQuery } from '../store/api/chaptersApi';
import { ArrowLeft, Send } from 'lucide-react';
import toast from 'react-hot-toast';

interface FormData {
  title: string;
  description: string;
  duration: string;
  educationalMaterialId: string;
  subMaterialIds: string[];
  numberOfQuestions: string;
  isPaid: boolean;
  price: string;
  transferFile: File | null;
}

export default function RequestBuildExam() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [requestBuild, { isLoading: isSubmitting }] = useRequestBuildExamMutation();

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    duration: '60',
    educationalMaterialId: '',
    subMaterialIds: [],
    numberOfQuestions: '10',
    isPaid: false,
    price: '',
    transferFile: null,
  });

  const [preview, setPreview] = useState<string | null>(null);

  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    formData.educationalMaterialId || '',
    { skip: !formData.educationalMaterialId }
  );
  const { data: chaptersData } = useGetAllChaptersQuery(
    formData.subMaterialIds.length > 0 ? formData.subMaterialIds : undefined,
    { skip: formData.subMaterialIds.length === 0 }
  );
  const chaptersForSelectedSubMaterials = chaptersData ?? [];
  const chaptersBySubMaterial = formData.subMaterialIds
    .map((subId) => {
      const sub = subMaterials?.find((s) => s.id === subId);
      const chapters = chaptersForSelectedSubMaterials.filter((ch) => ch.subMaterialId === subId);
      return sub ? { sub, chapters } : null;
    })
    .filter(Boolean) as Array<{ sub: { id: string; nameAr: string; nameEn: string }; chapters: typeof chaptersForSelectedSubMaterials }>;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'educationalMaterialId' ? { subMaterialIds: [] } : {}),
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      if (!f.type.startsWith('image/')) {
        toast.error(t('buyExam.invalidFileType'));
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast.error(t('buyExam.fileTooLarge'));
        return;
      }
      setFormData((p) => ({ ...p, transferFile: f }));
      const r = new FileReader();
      r.onloadend = () => setPreview(r.result as string);
      r.readAsDataURL(f);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const title = formData.title.trim();
    const duration = parseInt(formData.duration, 10);
    const numberOfQuestions = parseInt(formData.numberOfQuestions, 10);

    if (!title || title.length < 2) {
      toast.error(t('examBuilds.validationTitle'));
      return;
    }
    if (!formData.educationalMaterialId || !formData.subMaterialIds.length) {
      toast.error(t('examBuilds.validationMaterialSub'));
      return;
    }
    if (isNaN(duration) || duration < 1 || duration > 600) {
      toast.error(t('examBuilds.validationDuration'));
      return;
    }
    if (isNaN(numberOfQuestions) || numberOfQuestions < 1 || numberOfQuestions > 200) {
      toast.error(t('examBuilds.validationNumberOfQuestions'));
      return;
    }
    if (formData.isPaid) {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) {
        toast.error(t('examBuilds.validationPrice'));
        return;
      }
    }
    if (!formData.transferFile) {
      toast.error(t('requestBuildExam.transferRequired'));
      return;
    }

    try {
      await requestBuild({
        title,
        description: formData.description.trim() || undefined,
        duration,
        educationalMaterialId: formData.educationalMaterialId,
        subMaterialIds: formData.subMaterialIds,
        numberOfQuestions,
        isPaid: formData.isPaid,
        price: formData.isPaid && formData.price ? parseFloat(formData.price) : undefined,
        transferScreenshot: formData.transferFile,
      }).unwrap();
      toast.success(t('requestBuildExam.submitted'));
      navigate('/my-built-exams');
    } catch (err: any) {
      const msg = err?.data?.error?.message || err?.message || t('requestBuildExam.failedToSubmit');
      toast.error(msg);
    }
  };

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">{t('requestBuildExam.title')}</h1>
      </div>
      <p className="text-gray-600 mb-6">{t('requestBuildExam.subtitle')}</p>

      <form onSubmit={handleSubmit} className="space-y-4 bg-white rounded-lg shadow p-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.buildTitle')} *</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('examBuilds.titlePlaceholder')}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.description')}</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={t('examBuilds.descriptionPlaceholder')}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.duration')} (min) *</label>
          <input
            name="duration"
            type="number"
            min={1}
            max={600}
            value={formData.duration}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.educationalMaterial')} *</label>
          <select
            name="educationalMaterialId"
            value={formData.educationalMaterialId}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">{t('examBuilds.selectMaterial')}</option>
            {educationalMaterials?.map((m) => (
              <option key={m.id} value={m.id}>{m.nameEn} / {m.nameAr}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.subMaterials')} *</label>
          <p className="text-xs text-gray-500 mb-2">{t('examBuilds.subMaterialsHelp')}</p>
          <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2" style={{ opacity: formData.educationalMaterialId ? 1 : 0.6 }}>
            {!formData.educationalMaterialId ? (
              <p className="text-sm text-gray-500">{t('examBuilds.selectMaterialFirst')}</p>
            ) : !subMaterials?.length ? (
              <p className="text-sm text-gray-500">{t('examBuilds.noSubMaterials')}</p>
            ) : (
              subMaterials.map((s) => (
                <label key={s.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                  <input
                    type="checkbox"
                    checked={formData.subMaterialIds.includes(s.id)}
                    onChange={() => {
                      setFormData((prev) => ({
                        ...prev,
                        subMaterialIds: prev.subMaterialIds.includes(s.id)
                          ? prev.subMaterialIds.filter((id) => id !== s.id)
                          : [...prev.subMaterialIds, s.id],
                      }));
                    }}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">{s.nameEn} / {s.nameAr}</span>
                </label>
              ))
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.numberOfQuestions')} *</label>
          <input
            name="numberOfQuestions"
            type="number"
            min={1}
            max={200}
            value={formData.numberOfQuestions}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            name="isPaid"
            type="checkbox"
            checked={formData.isPaid}
            onChange={handleChange}
            className="rounded border-gray-300"
          />
          <label className="text-sm font-medium text-gray-700">{t('examBuilds.isPaid')}</label>
        </div>

        {formData.isPaid && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.price')} *</label>
            <input
              name="price"
              type="number"
              min={0}
              step={0.01}
              value={formData.price}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('requestBuildExam.transferScreenshot')} *</label>
          <p className="text-xs text-gray-500 mb-2">{t('requestBuildExam.transferScreenshotHelp')}</p>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-md"
          />
          {preview && <img src={preview} alt="Preview" className="mt-2 max-h-32 rounded border" />}
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            <Send size={18} />
            {isSubmitting ? t('common.processing') : t('requestBuildExam.submit')}
          </button>
        </div>
      </form>
    </div>
  );
}
