import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  useGetAllPurchasesQuery,
  useApprovePurchaseMutation,
  useRejectPurchaseMutation,
  useRequestPurchaseMutation,
} from '../store/api/examPurchasesApi';
import { useGetAllExamsQuery } from '../store/api/examsApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { Check, X, Search, Filter, ShoppingCart, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { transferScreenshotUrl } from '../utils/apiBaseUrl';
import type { ExamPurchase } from '../store/api/examPurchasesApi';

export default function ExamPurchases() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('');
  
  const { data: purchases, isLoading, error, refetch } = useGetAllPurchasesQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  const { data: exams } = useGetAllExamsQuery();
  const { data: students } = useGetAllStudentsQuery();
  
  const [approvePurchase, { isLoading: isApproving }] = useApprovePurchaseMutation();
  const [rejectPurchase, { isLoading: isRejecting }] = useRejectPurchaseMutation();
  const [requestPurchase, { isLoading: isRequestingPurchase }] = useRequestPurchaseMutation();

  const [purchaseToReject, setPurchaseToReject] = useState<ExamPurchase | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  
  // Buy exam modal state
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [transferScreenshot, setTransferScreenshot] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleApprove = async (purchase: ExamPurchase) => {
    if (!window.confirm(t('examPurchases.confirmApprove', { student: purchase.studentName, exam: purchase.examTitle }))) {
      return;
    }

    try {
      await approvePurchase(purchase.id).unwrap();
      refetch();
      toast.success(t('examPurchases.purchaseApproved'));
    } catch (err: any) {
      console.error('Failed to approve purchase:', err);
      toast.error(err?.data?.error?.message || t('examPurchases.failedToApprove'));
    }
  };

  const handleRejectClick = (purchase: ExamPurchase) => {
    setPurchaseToReject(purchase);
    setRejectionReason('');
  };

  const handleConfirmReject = async () => {
    if (!purchaseToReject) return;

    try {
      await rejectPurchase({
        id: purchaseToReject.id,
        data: { rejectionReason: rejectionReason || undefined },
      }).unwrap();
      refetch();
      setPurchaseToReject(null);
      setRejectionReason('');
      toast.success(t('examPurchases.purchaseRejected'));
    } catch (err: any) {
      console.error('Failed to reject purchase:', err);
      toast.error(err?.data?.error?.message || t('examPurchases.failedToReject'));
    }
  };

  const handleCancelReject = () => {
    setPurchaseToReject(null);
    setRejectionReason('');
  };

  const handleBuyClick = () => {
    setShowBuyModal(true);
    setSelectedExamId('');
    setSelectedStudentId('');
    setTransferScreenshot(null);
    setPreview(null);
  };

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

  const handleBuySubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedExamId) {
      toast.error(t('buyExam.selectExam'));
      return;
    }

    if (!selectedStudentId) {
      toast.error(t('buyExam.selectStudent'));
      return;
    }

    if (!transferScreenshot) {
      toast.error(t('buyExam.uploadScreenshot'));
      return;
    }

    try {
      await requestPurchase({
        examId: selectedExamId,
        studentId: selectedStudentId,
        transferScreenshot,
      }).unwrap();
      toast.success(t('buyExam.purchaseRequested'));
      setShowBuyModal(false);
      setSelectedExamId('');
      setSelectedStudentId('');
      setTransferScreenshot(null);
      setPreview(null);
      refetch();
    } catch (err: any) {
      console.error('Failed to request purchase:', err);
      const errorMessage = err?.data?.error?.message || t('buyExam.failedToRequest');
      toast.error(errorMessage);
    }
  };

  const handleCloseBuyModal = () => {
    setShowBuyModal(false);
    setSelectedExamId('');
    setSelectedStudentId('');
    setTransferScreenshot(null);
    setPreview(null);
  };

  const paidExams = exams?.filter(exam => exam.isPaid) || [];

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('examPurchases.title')}</h1>
        <p>{t('examPurchases.loading')}</p>
      </div>
    );
  }

  if (error) {
    const errorMessage = 'status' in error 
      ? error.status === 401 
        ? t('errors.authenticationRequired')
        : error.status === 500
        ? t('errors.serverError')
        : `${t('common.error')}: ${error.status}`
      : t('examPurchases.errorLoading');
    
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('examPurchases.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      </div>
    );
  }

  const purchasesList = purchases || [];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('examPurchases.title')}</h1>
          <p className="text-gray-600 mt-2">{t('examPurchases.subtitle')}</p>
        </div>
        <button
          onClick={handleBuyClick}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <ShoppingCart size={20} />
          {t('examPurchases.buyExam')}
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('examPurchases.filterByStatus')}
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'pending' | 'approved' | 'rejected' | '')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">{t('examPurchases.allStatuses')}</option>
              <option value="pending">{t('examPurchases.pending')}</option>
              <option value="approved">{t('examPurchases.approved')}</option>
              <option value="rejected">{t('examPurchases.rejected')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Purchases Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        {purchasesList.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-500">{t('examPurchases.noPurchases')}</p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.student')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.exam')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.price')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.status')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.requestedAt')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('examPurchases.screenshot')}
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
                    <div className="text-sm font-medium text-gray-900">
                      {purchase.studentName}
                    </div>
                    {purchase.studentUsername && (
                      <div className="text-sm text-gray-500">
                        @{purchase.studentUsername}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {purchase.examTitle}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {purchase.price} {t('exams.currency')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {purchase.status === 'pending' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
                        {t('examPurchases.pending')}
                      </span>
                    )}
                    {purchase.status === 'approved' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                        {t('examPurchases.approved')}
                      </span>
                    )}
                    {purchase.status === 'rejected' && (
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                        {t('examPurchases.rejected')}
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
                        {t('examPurchases.viewScreenshot')}
                      </a>
                    ) : (
                      <span className="text-gray-400">{t('examPurchases.noScreenshot')}</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {purchase.status === 'pending' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleApprove(purchase)}
                          disabled={isApproving || isRejecting}
                          className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                          title={t('examPurchases.approve')}
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => handleRejectClick(purchase)}
                          disabled={isApproving || isRejecting}
                          className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                          title={t('examPurchases.reject')}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
                    {purchase.status === 'approved' && purchase.approvedAt && (
                      <div className="text-xs text-gray-500">
                        {t('examPurchases.approvedOn')} {new Date(purchase.approvedAt).toLocaleDateString()}
                      </div>
                    )}
                    {purchase.status === 'rejected' && purchase.rejectedAt && (
                      <div className="text-xs text-gray-500">
                        {t('examPurchases.rejectedOn')} {new Date(purchase.rejectedAt).toLocaleDateString()}
                        {purchase.rejectionReason && (
                          <div className="text-red-600 mt-1">
                            {purchase.rejectionReason}
                          </div>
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

      {/* Reject Confirmation Modal */}
      {purchaseToReject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">{t('examPurchases.rejectPurchase')}</h3>
            <p className="text-gray-600 mb-4">
              {t('examPurchases.rejectMessage', { 
                student: purchaseToReject.studentName, 
                exam: purchaseToReject.examTitle 
              })}
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('examPurchases.rejectionReason')} ({t('common.optional')})
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('examPurchases.rejectionReasonPlaceholder')}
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
                {isRejecting ? t('common.processing') : t('examPurchases.reject')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Buy Exam Modal */}
      {showBuyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">{t('examPurchases.buyExam')}</h3>
              <button
                onClick={handleCloseBuyModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleBuySubmit}>
              {/* Exam Selection */}
              <div className="mb-6">
                <label htmlFor="examId" className="block text-sm font-medium text-gray-700 mb-2">
                  {t('examPurchases.selectExam')} *
                </label>
                <select
                  id="examId"
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">{t('examPurchases.selectExamPlaceholder')}</option>
                  {paidExams.map((exam) => (
                    <option key={exam.id} value={exam.id}>
                      {exam.title} - {exam.price} {t('exams.currency')}
                    </option>
                  ))}
                </select>
              </div>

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
                  onClick={handleCloseBuyModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isRequestingPurchase || !selectedExamId || !selectedStudentId || !transferScreenshot}
                  className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={18} />
                  {isRequestingPurchase ? t('common.processing') : t('buyExam.submitRequest')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
