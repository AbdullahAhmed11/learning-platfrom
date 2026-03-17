import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetExamByIdQuery } from '../store/api/examsApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { useRequestPurchaseMutation } from '../store/api/examPurchasesApi';
import { ArrowLeft, Upload, X, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BuyExam() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  
  const { data: exam, isLoading: isLoadingExam } = useGetExamByIdQuery(examId || '', { skip: !examId });
  const { data: students } = useGetAllStudentsQuery();
  const [requestPurchase, { isLoading: isSubmitting }] = useRequestPurchaseMutation();

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [transferScreenshot, setTransferScreenshot] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error(t('buyExam.invalidFileType'));
        return;
      }
      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(t('buyExam.fileTooLarge'));
        return;
      }
      setTransferScreenshot(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = () => {
    setTransferScreenshot(null);
    setPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStudentId) {
      toast.error(t('buyExam.selectStudent'));
      return;
    }

    if (!exam) {
      toast.error(t('buyExam.examNotFound'));
      return;
    }

    if (!exam.isPaid) {
      toast.error(t('buyExam.examNotPaid'));
      return;
    }

    if (!transferScreenshot) {
      toast.error(t('buyExam.uploadScreenshot'));
      return;
    }

    try {
      await requestPurchase({
        examId: exam.id,
        studentId: selectedStudentId,
        transferScreenshot,
      }).unwrap();
      toast.success(t('buyExam.purchaseRequested'));
      navigate('/exam-purchases');
    } catch (err: any) {
      console.error('Failed to request purchase:', err);
      const errorMessage = err?.data?.error?.message || t('buyExam.failedToRequest');
      toast.error(errorMessage);
    }
  };

  if (isLoadingExam) {
    return (
      <div className="p-6">
        <p>{t('buyExam.loading')}</p>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{t('buyExam.examNotFound')}</p>
        </div>
      </div>
    );
  }

  if (!exam.isPaid) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">{t('buyExam.examNotPaid')}</p>
        </div>
        <button
          onClick={() => navigate('/exams')}
          className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
        >
          {t('common.back')}
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/exams')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft size={20} />
          {t('common.back')}
        </button>
        <h1 className="text-3xl font-bold">{t('buyExam.title')}</h1>
        <p className="text-gray-600 mt-2">{t('buyExam.subtitle')}</p>
      </div>

      {/* Exam Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">{t('buyExam.examInfo')}</h2>
        <div className="space-y-2">
          <p><span className="font-medium">{t('exams.title')}:</span> {exam.title}</p>
          {exam.description && (
            <p><span className="font-medium">{t('exams.description')}:</span> {exam.description}</p>
          )}
          <p><span className="font-medium">{t('exams.price')}:</span> {exam.price} {t('exams.currency')}</p>
        </div>
      </div>

      {/* Purchase Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">{t('buyExam.purchaseDetails')}</h2>

        {/* Student Selection */}
        <div className="mb-6">
          <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
            {t('buyExam.selectStudent')} *
          </label>
          <select
            id="studentId"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">{t('buyExam.selectStudentPlaceholder')}</option>
            {students?.map((student) => (
              <option key={student.id} value={student.id}>
                {student.username} ({student.phoneNumber})
              </option>
            ))}
          </select>
        </div>

        {/* Transfer Screenshot Upload */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('buyExam.transferScreenshot')} *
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
              <label
                htmlFor="transferScreenshot"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload size={32} className="text-gray-400" />
                <span className="text-sm text-gray-600">{t('buyExam.clickToUpload')}</span>
                <span className="text-xs text-gray-400">{t('buyExam.maxFileSize')}</span>
              </label>
            </div>
          ) : (
            <div className="relative">
              <img
                src={preview}
                alt={t('buyExam.screenshotPreview')}
                className="w-full max-w-md h-auto rounded-lg border border-gray-300"
              />
              <button
                type="button"
                onClick={handleRemoveFile}
                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-2 hover:bg-red-700"
                title={t('buyExam.removeImage')}
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/exams')}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !selectedStudentId || !transferScreenshot}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save size={18} />
            {isSubmitting ? t('common.processing') : t('buyExam.submitRequest')}
          </button>
        </div>
      </form>
    </div>
  );
}
