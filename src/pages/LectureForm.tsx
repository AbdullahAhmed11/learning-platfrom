import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  useGetLectureByIdQuery,
  useCreateLectureMutation,
  useUpdateLectureMutation,
} from '../store/api/lecturesApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetAllSubMaterialsQuery } from '../store/api/subMaterialsApi';
import { useGetAllEducationalStagesQuery } from '../store/api/educationalStagesApi';
import { Save, ArrowLeft, Calendar, BookOpen, GraduationCap, Video, FileText, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import type { CreateLectureRequest, UpdateLectureRequest } from '../store/api/lecturesApi';

interface LectureFormData {
  name: string;
  description: string;
  startAt: string;
  endAt: string;
  educationalMaterialId: string;
  subMaterialId: string;
  educationalStageId: string;
  videoLink: string;
  attachmentFile: File | null;
}

export default function LectureForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const { data: lecture, isLoading: isLoadingLecture } = useGetLectureByIdQuery(id || '', { skip: !id });
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const { data: educationalStages } = useGetAllEducationalStagesQuery();
  
  const [selectedEducationalMaterialId, setSelectedEducationalMaterialId] = useState<string>('');
  const { data: subMaterials } = useGetAllSubMaterialsQuery(
    selectedEducationalMaterialId || undefined
  );

  const [createLecture, { isLoading: isCreating }] = useCreateLectureMutation();
  const [updateLecture, { isLoading: isUpdating }] = useUpdateLectureMutation();

  const [formData, setFormData] = useState<LectureFormData>({
    name: '',
    description: '',
    startAt: '',
    endAt: '',
    educationalMaterialId: '',
    subMaterialId: '',
    educationalStageId: '',
    videoLink: '',
    attachmentFile: null,
  });
  const [attachmentFileName, setAttachmentFileName] = useState<string>('');

  // Load lecture data when editing
  useEffect(() => {
    if (isEditing && lecture) {
      setSelectedEducationalMaterialId(lecture.educationalMaterialId);
      
      const startDate = new Date(lecture.startAt);
      const endDate = new Date(lecture.endAt);
      const formatDateTime = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      };

      setFormData({
        name: lecture.name,
        description: lecture.description || '',
        startAt: formatDateTime(startDate),
        endAt: formatDateTime(endDate),
        educationalMaterialId: lecture.educationalMaterialId,
        subMaterialId: lecture.subMaterialId || '',
        educationalStageId: lecture.educationalStageId,
        videoLink: lecture.videoLink || '',
        attachmentFile: null,
      });
      setAttachmentFileName(lecture.attachmentFile ? lecture.attachmentFile.split('/').pop() || '' : '');
    }
  }, [isEditing, lecture]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = {
        ...prev,
        [name]: value,
      };
      
      if (name === 'educationalMaterialId') {
        newData.subMaterialId = '';
        setSelectedEducationalMaterialId(value);
      }
      
      return newData;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({
      ...prev,
      attachmentFile: file,
    }));
    setAttachmentFileName(file ? file.name : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isEditing && id) {
        const updateData: UpdateLectureRequest = {
          name: formData.name,
          description: formData.description || undefined,
          startAt: new Date(formData.startAt).toISOString(),
          endAt: new Date(formData.endAt).toISOString(),
          educationalMaterialId: formData.educationalMaterialId,
          subMaterialId: formData.subMaterialId || undefined,
          educationalStageId: formData.educationalStageId,
          videoLink: formData.videoLink || undefined,
          attachmentFile: formData.attachmentFile,
        };

        await updateLecture({
          id,
          data: updateData,
        }).unwrap();
      } else {
        const createData: CreateLectureRequest = {
          name: formData.name,
          description: formData.description || undefined,
          startAt: new Date(formData.startAt).toISOString(),
          endAt: new Date(formData.endAt).toISOString(),
          educationalMaterialId: formData.educationalMaterialId,
          subMaterialId: formData.subMaterialId || undefined,
          educationalStageId: formData.educationalStageId,
          videoLink: formData.videoLink || undefined,
          attachmentFile: formData.attachmentFile,
        };

        await createLecture(createData).unwrap();
      }

      navigate('/lectures');
    } catch (err) {
      console.error('Failed to save lecture:', err);
      const errorMessage = 'data' in (err as any) && typeof (err as any).data === 'object' && (err as any).data && 'error' in (err as any).data
        ? typeof (err as any).data.error === 'object' && (err as any).data.error && 'message' in (err as any).data.error
          ? String((err as any).data.error.message)
          : t('lectures.failedToSave')
        : t('lectures.failedToSave');
      toast.error(errorMessage);
    }
  };

  // Get selected educational material and stage for preview
  const selectedEducationalMaterial = educationalMaterials?.find(m => m.id === formData.educationalMaterialId);
  const selectedSubMaterial = subMaterials?.find(s => s.id === formData.subMaterialId);
  const selectedEducationalStage = educationalStages?.find(s => s.id === formData.educationalStageId);

  // Calculate duration
  const duration = formData.startAt && formData.endAt
    ? Math.round((new Date(formData.endAt).getTime() - new Date(formData.startAt).getTime()) / (1000 * 60))
    : 0;

  if (isLoadingLecture) {
    return (
      <div className="p-6">
        <p>{t('lectures.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/lectures')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title={t('common.back')}
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                {isEditing ? t('lectures.editLecture') : t('lectures.addLecture')}
              </h1>
            </div>
            <button
              onClick={handleSubmit}
              form="lecture-form"
              disabled={isCreating || isUpdating}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              <Save size={18} />
              {isCreating || isUpdating 
                ? (isEditing ? t('lectures.updating') : t('lectures.creating')) 
                : t('common.save')}
            </button>
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">{t('lectures.lectureDetails')}</h2>
            
            <form id="lecture-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.name')} *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder={t('lectures.namePlaceholder')}
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.description')}
                </label>
                <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
                  <ReactQuill
                    theme="snow"
                    value={formData.description}
                    onChange={(value) => setFormData((prev) => ({ ...prev, description: value }))}
                    placeholder={t('lectures.descriptionPlaceholder')}
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, 3, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'align': [] }],
                        [{ 'direction': ['rtl', 'ltr'] }],
                        ['link', 'image'],
                        ['clean']
                      ],
                    }}
                    formats={[
                      'header',
                      'bold', 'italic', 'underline', 'strike',
                      'list', 'bullet',
                      'align',
                      'direction',
                      'link', 'image'
                    ]}
                    style={{
                      minHeight: '150px',
                    }}
                  />
                </div>
                <style>{`
                  .ql-container {
                    min-height: 150px;
                    font-size: 14px;
                  }
                  .ql-editor {
                    min-height: 150px;
                    direction: rtl;
                    text-align: right;
                    background-image: 
                      repeating-linear-gradient(
                        transparent,
                        transparent 31px,
                        #e5e7eb 31px,
                        #e5e7eb 32px
                      );
                    background-position: 0 0;
                    padding-top: 8px;
                    line-height: 32px;
                  }
                  .ql-editor p,
                  .ql-editor ol,
                  .ql-editor ul,
                  .ql-editor pre,
                  .ql-editor blockquote,
                  .ql-editor h1,
                  .ql-editor h2,
                  .ql-editor h3 {
                    margin: 0;
                    padding: 0;
                    line-height: 32px;
                  }
                  .ql-editor.ql-blank::before {
                    color: #9ca3af;
                    font-style: normal;
                    right: 15px;
                    left: auto;
                    line-height: 32px;
                  }
                  .ql-toolbar {
                    direction: rtl;
                  }
                  .ql-toolbar .ql-formats {
                    margin-right: 0;
                    margin-left: 15px;
                  }
                  .ql-toolbar button,
                  .ql-toolbar .ql-picker-label {
                    direction: ltr;
                  }
                  .ql-editor[dir="rtl"] {
                    direction: rtl;
                    text-align: right;
                  }
                  .ql-editor[dir="ltr"] {
                    direction: ltr;
                    text-align: left;
                  }
                `}</style>
              </div>

              {/* Date/Time Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="startAt" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('lectures.startAt')} *
                  </label>
                  <input
                    type="datetime-local"
                    id="startAt"
                    name="startAt"
                    value={formData.startAt}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="endAt" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('lectures.endAt')} *
                  </label>
                  <input
                    type="datetime-local"
                    id="endAt"
                    name="endAt"
                    value={formData.endAt}
                    onChange={handleInputChange}
                    required
                    min={formData.startAt || undefined}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Educational Material */}
              <div>
                <label htmlFor="educationalMaterialId" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.educationalMaterial')} *
                </label>
                <select
                  id="educationalMaterialId"
                  name="educationalMaterialId"
                  value={formData.educationalMaterialId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  <option value="">{t('lectures.selectEducationalMaterial')}</option>
                  {educationalMaterials?.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.nameEn} / {material.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub Material */}
              <div>
                <label htmlFor="subMaterialId" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.subMaterial')}
                </label>
                <select
                  id="subMaterialId"
                  name="subMaterialId"
                  value={formData.subMaterialId}
                  onChange={handleInputChange}
                  disabled={!formData.educationalMaterialId}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  <option value="">{t('lectures.selectSubMaterial')}</option>
                  {subMaterials?.map((subMaterial) => (
                    <option key={subMaterial.id} value={subMaterial.id}>
                      {subMaterial.nameEn} / {subMaterial.nameAr}
                    </option>
                  ))}
                </select>
                {!formData.educationalMaterialId && (
                  <p className="text-xs text-gray-500 mt-1.5">{t('lectures.selectEducationalMaterialFirst')}</p>
                )}
              </div>

              {/* Educational Stage */}
              <div>
                <label htmlFor="educationalStageId" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.educationalStage')} *
                </label>
                <select
                  id="educationalStageId"
                  name="educationalStageId"
                  value={formData.educationalStageId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white"
                >
                  <option value="">{t('lectures.selectEducationalStage')}</option>
                  {educationalStages?.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.nameEn} / {stage.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              {/* Video Link */}
              <div>
                <label htmlFor="videoLink" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.videoLink')}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Video size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="url"
                    id="videoLink"
                    name="videoLink"
                    value={formData.videoLink}
                    onChange={handleInputChange}
                    placeholder={t('lectures.videoLinkPlaceholder')}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Attachment File */}
              <div>
                <label htmlFor="attachmentFile" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('lectures.attachmentFile')}
                </label>
                <div className="relative">
                  <input
                    type="file"
                    id="attachmentFile"
                    name="attachmentFile"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.7z,image/*"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
                {attachmentFileName && (
                  <p className="text-xs text-gray-600 mt-2 flex items-center gap-1">
                    <FileText size={14} />
                    {isEditing && !formData.attachmentFile 
                      ? t('lectures.currentFile', { fileName: attachmentFileName })
                      : t('lectures.selectedFile', { fileName: attachmentFileName })}
                  </p>
                )}
                {isEditing && lecture?.attachmentFile && !formData.attachmentFile && (
                  <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                    <FileText size={14} />
                    {t('lectures.currentFile', { fileName: lecture.attachmentFile.split('/').pop() || '' })}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Right Column - Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-20 h-fit">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">{t('lectures.preview')}</h2>
            
            <div className="space-y-6">
              {/* Lecture Card Preview */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {formData.name || t('lectures.lectureTitlePlaceholder')}
                  </h3>
                  {formData.description && (
                    <div 
                      className="text-gray-600 text-sm leading-relaxed prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: formData.description }}
                    />
                  )}
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 gap-3 mb-4">
                  {selectedEducationalMaterial && (
                    <div className="flex items-center gap-3 bg-white/60 rounded-lg p-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <BookOpen size={18} className="text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">{t('lectures.educationalMaterial')}</p>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedEducationalMaterial.nameEn}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedSubMaterial && (
                    <div className="flex items-center gap-3 bg-white/60 rounded-lg p-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <FileText size={18} className="text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">{t('lectures.subMaterial')}</p>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedSubMaterial.nameEn}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedEducationalStage && (
                    <div className="flex items-center gap-3 bg-white/60 rounded-lg p-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <GraduationCap size={18} className="text-green-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">{t('lectures.educationalStage')}</p>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedEducationalStage.nameEn}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Date/Time Info */}
                {formData.startAt && formData.endAt && (
                  <div className="bg-white/60 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar size={18} className="text-blue-600" />
                      <span className="text-sm font-semibold text-gray-900">{t('lectures.schedule')}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        <span className="text-gray-600">{t('lectures.startAt')}:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(formData.startAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        <span className="text-gray-600">{t('lectures.endAt')}:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(formData.endAt).toLocaleString()}
                        </span>
                      </div>
                      {duration > 0 && (
                        <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                          <span className="text-gray-600">{t('lectures.duration')}:</span>
                          <span className="font-semibold text-blue-600">
                            {duration} {t('lectures.minutes')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Media Section */}
                {(formData.videoLink || formData.attachmentFile || (isEditing && lecture?.attachmentFile)) && (
                  <div className="bg-white/60 rounded-lg p-4">
                    <p className="text-sm font-semibold text-gray-900 mb-3">{t('lectures.mediaResources')}</p>
                    <div className="space-y-2">
                      {formData.videoLink && (
                        <a
                          href={formData.videoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          <Video size={16} />
                          {t('lectures.watchVideo')}
                        </a>
                      )}
                      {(formData.attachmentFile || (isEditing && lecture?.attachmentFile)) && (
                        <div className="flex items-center gap-2 text-gray-700 text-sm">
                          <FileText size={16} />
                          <span>
                            {formData.attachmentFile 
                              ? formData.attachmentFile.name 
                              : (lecture?.attachmentFile?.split('/').pop() || t('lectures.attachmentFile'))}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {!formData.name && !formData.description && !formData.startAt && (
                  <div className="text-center py-8 text-gray-400">
                    <BookOpen size={48} className="mx-auto mb-3 opacity-50" />
                    <p className="text-sm">{t('lectures.previewEmpty')}</p>
                  </div>
                )}
              </div>

              {/* Additional Info Card */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">{t('lectures.previewInfo')}</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {t('lectures.previewDescription')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

