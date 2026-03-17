import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  useGetIncomingChallengeRequestsQuery,
  useGetOutgoingChallengeRequestsQuery,
  useAcceptChallengeRequestMutation,
  useRejectChallengeRequestMutation,
  useCreateChallengeRequestMutation,
} from '../store/api/challengesApi';
import { useGetAllStudentsQuery } from '../store/api/studentsApi';
import { Swords, Check, X, User, Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Challenges() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: incoming = [], isLoading: loadingIncoming } = useGetIncomingChallengeRequestsQuery();
  const { data: outgoing = [], isLoading: loadingOutgoing } = useGetOutgoingChallengeRequestsQuery();
  const { data: students = [] } = useGetAllStudentsQuery();
  const [acceptRequest, { isLoading: isAccepting }] = useAcceptChallengeRequestMutation();
  const [rejectRequest, { isLoading: isRejecting }] = useRejectChallengeRequestMutation();
  const [createRequest, { isLoading: isSending }] = useCreateChallengeRequestMutation();

  const handleAccept = async (requestId: string) => {
    try {
      const result = await acceptRequest(requestId).unwrap();
      toast.success(t('challenges.accepted'));
      if (result.challengeId) {
        navigate(`/challenges/play/${result.challengeId}`);
      }
    } catch (err: any) {
      toast.error(err?.data?.error?.message || t('challenges.failedToAccept'));
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectRequest(requestId).unwrap();
      toast.success(t('challenges.rejected'));
    } catch (err: any) {
      toast.error(err?.data?.error?.message || t('challenges.failedToReject'));
    }
  };

  const handleChallenge = async (toStudentId: string) => {
    try {
      await createRequest({ toStudentId }).unwrap();
      toast.success(t('challenges.requestSent'));
    } catch (err: any) {
      toast.error(err?.data?.error?.message || t('challenges.failedToSend'));
    }
  };

  const pendingOutgoingIds = new Set(
    outgoing.filter((r) => r.status === 'pending').map((r) => r.toStudentId)
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        <Swords className="w-8 h-8" />
        {t('challenges.title')}
      </h1>

      {/* Incoming requests */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-3">{t('challenges.incomingRequests')}</h2>
        {loadingIncoming ? (
          <p className="text-gray-500">{t('common.loading')}</p>
        ) : incoming.length === 0 ? (
          <p className="text-gray-500">{t('challenges.noIncoming')}</p>
        ) : (
          <ul className="space-y-3">
            {incoming.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between bg-white border rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">{r.fromStudentName || r.fromStudentId}</p>
                    <p className="text-sm text-gray-500">{t('challenges.wantsToChallengeYou')}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(r.id)}
                    disabled={isAccepting}
                    className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                  >
                    <Check size={18} />
                    {t('challenges.accept')}
                  </button>
                  <button
                    onClick={() => handleReject(r.id)}
                    disabled={isRejecting}
                    className="flex items-center gap-1 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    <X size={18} />
                    {t('challenges.reject')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Outgoing requests */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-3">{t('challenges.outgoingRequests')}</h2>
        {loadingOutgoing ? (
          <p className="text-gray-500">{t('common.loading')}</p>
        ) : outgoing.length === 0 ? (
          <p className="text-gray-500">{t('challenges.noOutgoing')}</p>
        ) : (
          <ul className="space-y-2">
            {outgoing.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2 border-b">
                <span>{r.toStudentName || r.toStudentId}</span>
                <span
                  className={`text-sm px-2 py-0.5 rounded ${
                    r.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : r.status === 'accepted'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {r.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Challenge a friend */}
      <section>
        <h2 className="text-xl font-semibold mb-3">{t('challenges.challengeAFriend')}</h2>
        {!students.length ? (
          <p className="text-gray-500">{t('challenges.noStudents')}</p>
        ) : (
          <div className="grid gap-2">
            {students.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between bg-white border rounded-lg p-3 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">{s.username}</p>
                    <p className="text-sm text-gray-500">{s.studentCode}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleChallenge(s.id)}
                  disabled={isSending || pendingOutgoingIds.has(s.id)}
                  className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={16} />
                  {pendingOutgoingIds.has(s.id) ? t('challenges.pending') : t('challenges.challenge')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
