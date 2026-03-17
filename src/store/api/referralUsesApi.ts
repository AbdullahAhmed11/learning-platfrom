import { baseApi } from './baseApi';

export interface ReferralUseItem {
  id: string;
  referrerStudentId: string;
  referrerStudentCode?: string;
  referrerUsername?: string;
  referredStudentId: string;
  referredStudentCode?: string;
  referredUsername?: string;
  pointsGranted: number;
  usedAt: string;
  createdAt: string;
}

export interface ReferralUseListParams {
  page?: number;
  limit?: number;
  referrerStudentId?: string;
}

export interface ReferralUseListResult {
  items: ReferralUseItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  maxUsesPerReferrer: number;
}

export interface ReferralStats {
  count: number;
  max: number;
}

export const referralUsesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReferralUses: builder.query<ReferralUseListResult, ReferralUseListParams | void>({
      query: (params) => ({
        url: '/referral-uses',
        params: params || {},
      }),
      transformResponse: (response: { success: boolean; data: ReferralUseListResult; message?: string }) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((i) => ({ type: 'ReferralUse' as const, id: i.id })),
              { type: 'ReferralUse', id: 'LIST' },
            ]
          : ['ReferralUse'],
    }),
    getReferralUseById: builder.query<ReferralUseItem, string>({
      query: (id) => `/referral-uses/${id}`,
      transformResponse: (response: { success: boolean; data: ReferralUseItem; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'ReferralUse', id }],
    }),
    getReferralStatsByReferrer: builder.query<ReferralStats, string>({
      query: (studentId) => `/referral-uses/stats/referrer/${studentId}`,
      transformResponse: (response: { success: boolean; data: ReferralStats; message?: string }) => response.data,
      providesTags: (_result, _error, studentId) => [{ type: 'ReferralUse', id: `STATS-${studentId}` }],
    }),
    deleteReferralUse: builder.mutation<void, string>({
      query: (id) => ({
        url: `/referral-uses/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'ReferralUse', id }, 'ReferralUse'],
    }),
  }),
});

export const {
  useGetReferralUsesQuery,
  useGetReferralUseByIdQuery,
  useGetReferralStatsByReferrerQuery,
  useDeleteReferralUseMutation,
} = referralUsesApi;
