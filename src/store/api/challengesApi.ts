import { baseApi } from './baseApi';

export interface ChallengeRequestItem {
  id: string;
  fromStudentId: string;
  toStudentId: string;
  fromStudentName?: string;
  toStudentName?: string;
  status: string;
  challengeId?: string;
  createdAt: string;
}

export interface ChallengeInfo {
  id: string;
  challengerStudentId: string;
  challengedStudentId: string;
  challengerName?: string;
  challengedName?: string;
  questionIds: string[];
  status: string;
  createdAt: string;
}

export interface ChallengeQuestion {
  id: string;
  type: 'individual' | 'partial';
  question?: string;
  options?: string[];
  points?: number;
  passage?: string;
  subQuestions?: { question: string; options: string[]; points: number }[];
}

export interface ChallengeSubmitResult {
  score: number;
  totalPoints: number;
  percentage: number;
  myResult?: { score: number; totalPoints: number };
  opponentResult?: { score: number; totalPoints: number };
}

const transform = (r: { success: boolean; data: any }) => r.data;

export const challengesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createChallengeRequest: builder.mutation<ChallengeRequestItem, { toStudentId: string }>({
      query: (body) => ({ url: '/challenge-requests', method: 'POST', body }),
      transformResponse: transform,
      invalidatesTags: ['ChallengeRequest'],
    }),
    getIncomingChallengeRequests: builder.query<ChallengeRequestItem[], void>({
      query: () => '/challenge-requests/incoming',
      transformResponse: transform,
      providesTags: ['ChallengeRequest'],
    }),
    getOutgoingChallengeRequests: builder.query<ChallengeRequestItem[], void>({
      query: () => '/challenge-requests/outgoing',
      transformResponse: transform,
      providesTags: ['ChallengeRequest'],
    }),
    acceptChallengeRequest: builder.mutation<{ challengeId: string }, string>({
      query: (id) => ({ url: `/challenge-requests/${id}/accept`, method: 'PUT' }),
      transformResponse: transform,
      invalidatesTags: ['ChallengeRequest', 'Challenge'],
    }),
    rejectChallengeRequest: builder.mutation<void, string>({
      query: (id) => ({ url: `/challenge-requests/${id}/reject`, method: 'PUT' }),
      transformResponse: transform,
      invalidatesTags: ['ChallengeRequest'],
    }),
    getChallengeById: builder.query<ChallengeInfo, string>({
      query: (id) => `/challenges/${id}`,
      transformResponse: transform,
      providesTags: (_r, _e, id) => [{ type: 'Challenge', id }],
    }),
    getChallengeQuestions: builder.query<ChallengeQuestion[], string>({
      query: (id) => `/challenges/${id}/questions`,
      transformResponse: transform,
      providesTags: (_r, _e, id) => [{ type: 'Challenge', id }],
    }),
    submitChallenge: builder.mutation<ChallengeSubmitResult, { challengeId: string; answers: number[] }>({
      query: ({ challengeId, answers }) => ({
        url: `/challenges/${challengeId}/submit`,
        method: 'POST',
        body: { answers },
      }),
      transformResponse: transform,
      invalidatesTags: (_r, _e, { challengeId }) => [{ type: 'Challenge', id: challengeId }],
    }),
  }),
});

export const {
  useCreateChallengeRequestMutation,
  useGetIncomingChallengeRequestsQuery,
  useGetOutgoingChallengeRequestsQuery,
  useAcceptChallengeRequestMutation,
  useRejectChallengeRequestMutation,
  useGetChallengeByIdQuery,
  useGetChallengeQuestionsQuery,
  useSubmitChallengeMutation,
} = challengesApi;
