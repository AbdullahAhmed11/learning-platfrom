import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetBuildRequestsQuery,
  useApproveBuildRequestMutation,
  useRejectBuildRequestMutation,
  useRequestBuildExamForMutation,
} from '../store/api/examBuildRequestsApi';
import { useGetAllEducationalMaterialsQuery } from '../store/api/educationalMaterialsApi';
import { useGetSubMaterialsByEducationalMaterialIdQuery } from '../store/api/subMaterialsApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { Check, X, Upload, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { transferScreenshotUrl } from '../utils/apiBaseUrl';
import type { ExamBuildRequest } from '../store/api/examBuildRequestsApi';

interface RequestFormData {
  studentId: string;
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

export default function BuildExamRequests() {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'rejected' | ''>('');
  const { data: requests, isLoading, error, refetch } = useGetBuildRequestsQuery(
    statusFilter ? { status: statusFilter } : undefined
  );
  const { data: students } = useGetAllStudentsQuery();
  const { data: educationalMaterials } = useGetAllEducationalMaterialsQuery();
  const [approveReq, { isLoading: isApproving }] = useApproveBuildRequestMutation();
  const [rejectReq, { isLoading: isRejecting }] = useRejectBuildRequestMutation();
  const [requestFor, { isLoading: isRequesting }] = useRequestBuildExamForMutation();

  const [toReject, setToReject] = useState<ExamBuildRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [formData, setFormData] = useState<RequestFormData>({
    studentId: '',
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

  const { data: subMaterials } = useGetSubMaterialsByEducationalMaterialIdQuery(
    formData.educationalMaterialId || '',
    { skip: !formData.educationalMaterialId }
  );

  const handleApprove = async (r: ExamBuildRequest) => {
    if (!window.confirm(t('buildExamRequests.confirmApprove', { student: r.studentName || r.studentId, build: r.title || r.buildTitle }))) return;
    try {
      await approveReq(r.id).unwrap();
      refetch();
      toast.success(t('buildExamRequests.approved'));
    } catch (e: any) {
      toast.error(e?.data?.error?.message || t('buildExamRequests.failedToApprove'));
    }
  };

  const handleRejectOpen = (r: ExamBuildRequest) => {
    setToReject(r);
    setRejectionReason('');
  };
  const handleRejectClose = () => {
    setToReject(null);
    setRejectionReason('');
  };
  const handleRejectConfirm = async () => {
    if (!toReject) return;
    try {
      await rejectReq({ id: toReject.id, data: { rejectionReason: rejectionReason || undefined } }).unwrap();
      refetch();
      handleRejectClose();
      toast.success(t('buildExamRequests.rejected'));
    } catch (e: any) {
      toast.error(e?.data?.error?.message || t('buildExamRequests.failedToReject'));
    }
  };

  const handleOpenRequestModal = () => {
    setShowRequestModal(true);
    setFormData({
      studentId: '',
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
    setPreview(null);
  };
  const handleCloseRequestModal = () => {
    setShowRequestModal(false);
    setPreview(null);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
      if (!f.type.startsWith('image/')) { toast.error(t('buyExam.invalidFileType')); return; }
      if (f.size > 10 * 1024 * 1024) { toast.error(t('buyExam.fileTooLarge')); return; }
      setFormData((p) => ({ ...p, transferFile: f }));
      const r = new FileReader();
      r.onloadend = () => setPreview(r.result as string);
      r.readAsDataURL(f);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentId) { toast.error(t('buildExamRequests.selectStudent')); return; }
    if (!formData.title?.trim() || formData.title.trim().length < 2) { toast.error(t('examBuilds.validationTitle')); return; }
    if (!formData.educationalMaterialId || !formData.subMaterialIds.length) { toast.error(t('examBuilds.validationMaterialSub')); return; }
    const duration = parseInt(formData.duration, 10);
    if (isNaN(duration) || duration < 1 || duration > 600) { toast.error(t('examBuilds.validationDuration')); return; }
    const numberOfQuestions = parseInt(formData.numberOfQuestions, 10);
    if (isNaN(numberOfQuestions) || numberOfQuestions < 1 || numberOfQuestions > 200) { toast.error(t('examBuilds.validationNumberOfQuestions')); return; }
    if (formData.isPaid) {
      const price = parseFloat(formData.price);
      if (isNaN(price) || price <= 0) { toast.error(t('examBuilds.validationPrice')); return; }
    }
    if (!formData.transferFile) { toast.error(t('buildExamRequests.uploadScreenshot')); return; }
    try {
      await requestFor({
        studentId: formData.studentId,
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        duration,
        educationalMaterialId: formData.educationalMaterialId,
        subMaterialIds: formData.subMaterialIds,
        numberOfQuestions,
        isPaid: formData.isPaid,
        price: formData.isPaid && formData.price ? parseFloat(formData.price) : undefined,
        transferScreenshot: formData.transferFile,
      }).unwrap();
      toast.success(t('buildExamRequests.requestSubmitted'));
      handleCloseRequestModal();
      refetch();
    } catch (e: any) {
      toast.error(e?.data?.error?.message || t('buildExamRequests.failedToSubmit'));
    }
  };

  const getMaterialLabel = (r: ExamBuildRequest) =>
    r.educationalMaterial ? `${r.educationalMaterial.nameEn} / ${r.educationalMaterial.nameAr}` : r.educationalMaterialId || '—';
  const getSubMaterialsLabel = (r: ExamBuildRequest) =>
    r.subMaterials?.length ? r.subMaterials.map((s) => `${s.nameEn} / ${s.nameAr}`).join(', ') : (r.subMaterialIds?.length ? r.subMaterialIds.join(', ') : '—');

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('buildExamRequests.title')}</h1>
        <p>{t('common.loading')}</p>
      </div>
    );
  }
  if (error) {
    const msg = 'status' in error && error.status === 401 ? t('errors.authenticationRequired') : t('buildExamRequests.errorLoading');
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-4">{t('buildExamRequests.title')}</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-medium">{msg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">{t('buildExamRequests.title')}</h1>
          <p className="text-gray-600 mt-2">{t('buildExamRequests.subtitle')}</p>
        </div>
        <button
          onClick={handleOpenRequestModal}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <ShoppingCart size={20} />
          {t('buildExamRequests.requestForStudent')}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">{t('buildExamRequests.filterByStatus')}</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        >
          <option value="">{t('examPurchases.allStatuses')}</option>
          <option value="pending">{t('examPurchases.pending')}</option>
          <option value="approved">{t('examPurchases.approved')}</option>
          <option value="rejected">{t('examPurchases.rejected')}</option>
        </select>
      </div>

      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('buildExamRequests.buildTitle')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.duration')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.material')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.subMaterials')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examBuilds.numberOfQuestions')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('buildExamRequests.student')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('buildExamRequests.transferScreenshot')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examPurchases.status')}</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{t('examPurchases.requestedAt')}</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {requests && requests.length > 0 ? (
              requests.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{r.title || r.buildTitle}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{r.duration} min</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{getMaterialLabel(r)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={getSubMaterialsLabel(r)}>{getSubMaterialsLabel(r)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{r.numberOfQuestions}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{r.studentName || r.studentUsername || r.studentId}</td>
                  <td className="px-6 py-4">
                    {r.transferScreenshot ? (
                      <a
                        href={transferScreenshotUrl(r.transferScreenshot)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <Upload size={14} />
                        {t('examPurchases.viewScreenshot')}
                      </a>
                    ) : (
                      <span className="text-gray-400">{t('examPurchases.noScreenshot')}</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        r.status === 'approved' ? 'bg-green-100 text-green-800' : r.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {t(`examPurchases.${r.status}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(r.requestedAt).toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    {r.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleApprove(r)}
                          disabled={isApproving}
                          className="p-2 text-green-600 hover:bg-green-50 rounded"
                          title={t('examPurchases.approve')}
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => handleRejectOpen(r)}
                          disabled={isRejecting}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title={t('examPurchases.reject')}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={10} className="px-6 py-4 text-center text-gray-500">
                  {t('buildExamRequests.noRequests')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {toReject && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h2 className="text-xl font-bold mb-2">{t('buildExamRequests.rejectTitle')}</h2>
            <p className="text-gray-600 mb-4">{t('buildExamRequests.rejectMessage', { student: toReject.studentName || toReject.studentId, build: toReject.title || toReject.buildTitle })}</p>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('examPurchases.rejectionReason')}</label>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder={t('examPurchases.rejectionReasonPlaceholder')}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
            />
            <div className="flex justify-end gap-2">
              <button onClick={handleRejectClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">{t('common.cancel')}</button>
              <button onClick={handleRejectConfirm} disabled={isRejecting} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50">{t('examPurchases.reject')}</button>
            </div>
          </div>
        </div>
      )}

      {showRequestModal && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full my-8 p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{t('buildExamRequests.requestForStudent')}</h2>
            <form onSubmit={handleRequestSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('buildExamRequests.selectStudent')} *</label>
                <select
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  required
                >
                  <option value="">{t('buyExam.selectStudentPlaceholder')}</option>
                  {students?.map((s) => (
                    <option key={s.id} value={s.id}>{s.username || s.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.buildTitle')} *</label>
                <input name="title" value={formData.title} onChange={handleFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.description')}</label>
                <textarea name="description" value={formData.description} onChange={handleFormChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.duration')} (min) *</label>
                  <input name="duration" type="number" min={1} max={600} value={formData.duration} onChange={handleFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.numberOfQuestions')} *</label>
                  <input name="numberOfQuestions" type="number" min={1} max={200} value={formData.numberOfQuestions} onChange={handleFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.educationalMaterial')} *</label>
                <select name="educationalMaterialId" value={formData.educationalMaterialId} onChange={handleFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" required>
                  <option value="">{t('examBuilds.selectMaterial')}</option>
                  {educationalMaterials?.map((m) => (
                    <option key={m.id} value={m.id}>{m.nameEn} / {m.nameAr}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.subMaterials')} *</label>
                <div className="border border-gray-300 rounded-md p-3 max-h-36 overflow-y-auto space-y-2">
                  {!formData.educationalMaterialId ? (
                    <p className="text-sm text-gray-500">{t('examBuilds.selectMaterialFirst')}</p>
                  ) : !subMaterials?.length ? (
                    <p className="text-sm text-gray-500">{t('examBuilds.noSubMaterials')}</p>
                  ) : (
                    subMaterials.map((s) => (
                      <label key={s.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.subMaterialIds.includes(s.id)}
                          onChange={() =>
                            setFormData((p) => ({
                              ...p,
                              subMaterialIds: p.subMaterialIds.includes(s.id) ? p.subMaterialIds.filter((id) => id !== s.id) : [...p.subMaterialIds, s.id],
                            }))
                          }
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{s.nameEn} / {s.nameAr}</span>
                      </label>
                    ))
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input name="isPaid" type="checkbox" checked={formData.isPaid} onChange={handleFormChange} className="rounded border-gray-300" />
                <label className="text-sm font-medium text-gray-700">{t('examBuilds.isPaid')}</label>
              </div>
              {formData.isPaid && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('examBuilds.price')} *</label>
                  <input name="price" type="number" min={0} step={0.01} value={formData.price} onChange={handleFormChange} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('buyExam.transferScreenshot')} *</label>
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm" />
                {preview && <img src={preview} alt={t('common.preview')} className="mt-2 max-h-32 rounded border" />}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={handleCloseRequestModal} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">{t('common.cancel')}</button>
                <button type="submit" disabled={isRequesting} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">{t('buildExamRequests.submitRequest')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
