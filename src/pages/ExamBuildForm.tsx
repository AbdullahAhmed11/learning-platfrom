import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetExamBuildByIdQuery,
  useCreateExamBuildMutation,
  useUpdateExamBuildMutation,
} from '../store/api/examBuildsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllChaptersQuery } from '../store/api/chaptersApi';
import { Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface FormData {
  title: string;
  description: string;
  duration: string;
  educationalMaterialId: string;
  subMaterialIds: string[];
  chapterIds: string[];
  numberOfQuestions: string;
  isPaid: boolean;
  price: string;
}

export default function ExamBuildForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: build, isLoading: loadingBuild } = useGetExamBuildByIdQuery(id || '', { skip: !id });
  const [createBuild, { isLoading: isCreating }] = useCreateExamBuildMutation();
  const [updateBuild, { isLoading: isUpdating }] = useUpdateExamBuildMutation();

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    duration: '60',
    educationalMaterialId: '',
    subMaterialIds: [],
    chapterIds: [],
    numberOfQuestions: '10',
    isPaid: false,
    price: '',
  });

  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    formData.educationalMaterialId || '',
    { skip: !formData.educationalMaterialId }
  );
  const { data: allChapters } = useGetAllChaptersQuery(
    formData.subMaterialIds.length > 0 ? formData.subMaterialIds : undefined,
    { skip: formData.subMaterialIds.length === 0 }
  );
  const chaptersForSelectedSubMaterials = allChapters ?? [];
  const chaptersBySubMaterial = formData.subMaterialIds
    .map((subId) => {
      const sub = subMaterials?.find((s) => s.id === subId);
      const chapters = chaptersForSelectedSubMaterials.filter((ch) => ch.subMaterialId === subId);
      return sub ? { sub, chapters } : null;
    })
    .filter(Boolean) as Array<{ sub: { id: string; nameAr: string; nameEn: string }; chapters: typeof chaptersForSelectedSubMaterials }>;

  useEffect(() => {
    if (isEditing && build) {
      setFormData({
        title: build.title,
        description: build.description || '',
        duration: String(build.duration),
        educationalMaterialId: build.educationalMaterialId || '',
        subMaterialIds: (build.subMaterialIds && build.subMaterialIds.length)
          ? build.subMaterialIds
          : ((build as any).subMaterialId ? [(build as any).subMaterialId] : []),
        chapterIds: (build as any).chapterIds && Array.isArray((build as any).chapterIds) ? (build as any).chapterIds : [],
        numberOfQuestions: String(build.numberOfQuestions),
        isPaid: build.isPaid ?? false,
        price: build.price != null ? String(build.price) : '',
      });
    }
  }, [isEditing, build]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'educationalMaterialId' ? { subMaterialIds: [], chapterIds: [] } : {}),
    }));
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

    const payload = {
      title,
      description: formData.description.trim() || undefined,
      duration,
      educationalMaterialId: formData.educationalMaterialId,
      subMaterialIds: formData.subMaterialIds,
      chapterIds: formData.chapterIds.length ? formData.chapterIds : undefined,
      numberOfQuestions,
      isPaid: formData.isPaid,
      price: formData.isPaid && formData.price ? parseFloat(formData.price) : undefined,
    };

    try {
      if (isEditing && id) {
        await updateBuild({ id, data: payload }).unwrap();
        navigate('/exam-builds');
      } else {
        await createBuild(payload).unwrap();
        navigate('/exam-builds');
      }
    } catch (err: any) {
      const msg = err?.data?.error?.message || err?.message || t('examBuilds.failedToSave');
      toast.error(msg);
    }
  };

  const saving = isCreating || isUpdating;

  if (isEditing && loadingBuild) {
    return (
      <div className="p-6">
        <p>{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/exam-builds')}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold">
          {isEditing ? t('examBuilds.editBuild') : t('examBuilds.addBuild')}
        </h1>
      </div>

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
          <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2 disabled:bg-gray-100" style={{ opacity: formData.educationalMaterialId ? 1 : 0.6 }}>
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
                      setFormData((prev) => {
                        const newSubIds = prev.subMaterialIds.includes(s.id)
                          ? prev.subMaterialIds.filter((id) => id !== s.id)
                          : [...prev.subMaterialIds, s.id];
                        const stillValidChapterIds = prev.chapterIds.filter((chId) => {
                          const ch = allChapters?.find((c) => c.id === chId);
                          return ch && newSubIds.includes(ch.subMaterialId);
                        });
                        return { ...prev, subMaterialIds: newSubIds, chapterIds: stillValidChapterIds };
                      });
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
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('common.chapters')} ({t('common.optional')})</label>
          <p className="text-xs text-gray-500 mb-2">{t('requestBuildExam.chaptersHelp')}</p>
          <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-3" style={{ opacity: formData.subMaterialIds.length ? 1 : 0.6 }}>
            {!formData.subMaterialIds.length ? (
              <p className="text-sm text-gray-500">{t('requestBuildExam.selectSubMaterialsFirst')}</p>
            ) : !chaptersForSelectedSubMaterials.length ? (
              <p className="text-sm text-gray-500">{t('requestBuildExam.noChaptersForSubMaterials')}</p>
            ) : (
              chaptersBySubMaterial.map(({ sub, chapters }) => (
                <div key={sub.id}>
                  <p className="text-xs font-medium text-gray-600 mb-1.5">{sub.nameEn} / {sub.nameAr}</p>
                  <div className="space-y-1 pl-2 border-l-2 border-gray-200">
                    {chapters.map((ch) => (
                      <label key={ch.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={formData.chapterIds.includes(ch.id)}
                          onChange={() => {
                            setFormData((prev) => ({
                              ...prev,
                              chapterIds: prev.chapterIds.includes(ch.id)
                                ? prev.chapterIds.filter((id) => id !== ch.id)
                                : [...prev.chapterIds, ch.id],
                            }));
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{ch.nameEn} / {ch.nameAr}</span>
                      </label>
                    ))}
                  </div>
                </div>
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
          <p className="text-xs text-gray-500 mt-1">{t('examBuilds.numberOfQuestionsHelp')}</p>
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

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('/exam-builds')}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? t('common.processing') : t('common.save')}
          </button>
        </div>
      </form>
    </div>
  );
}
