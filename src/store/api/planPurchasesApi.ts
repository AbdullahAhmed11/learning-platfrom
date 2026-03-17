import { baseApi } from './baseApi';

export interface PlanPurchase {
  id: string;
  studentId: string;
  planId: string;
  planName?: string;
  studentName?: string;
  studentUsername?: string;
  status: 'pending' | 'approved' | 'rejected';
  price: number;
  transferScreenshot?: string;
  requestedAt: string;
  approvedAt?: string;
  rejectedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RequestPlanPurchaseRequest {
  planId: string;
  transferScreenshot: File;
}

export interface RejectPlanPurchaseRequest {
  rejectionReason?: string;
}

export interface GetPlanPurchasesParams {
  status?: 'pending' | 'approved' | 'rejected';
}

export const planPurchasesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    requestPlanPurchase: builder.mutation<PlanPurchase, RequestPlanPurchaseRequest>({
      query: (body) => {
        const formData = new FormData();
        formData.append('planId', body.planId);
        formData.append('transferScreenshot', body.transferScreenshot);
        return {
          url: '/plan-purchases/request',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['PlanPurchase', 'Plan'],
    }),
    getAllPlanPurchases: builder.query<PlanPurchase[], GetPlanPurchasesParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.status) searchParams.append('status', params.status);
        const queryString = searchParams.toString();
        return `/plan-purchases${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response: { success: boolean; data: PlanPurchase[]; message?: string }) => response.data,
      providesTags: ['PlanPurchase'],
    }),
    getPlanPurchaseById: builder.query<PlanPurchase, string>({
      query: (id) => `/plan-purchases/${id}`,
      transformResponse: (response: { success: boolean; data: PlanPurchase; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'PlanPurchase', id }],
    }),
    approvePlanPurchase: builder.mutation<PlanPurchase, string>({
      query: (id) => ({
        url: `/plan-purchases/${id}/approve`,
        method: 'PUT',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'PlanPurchase', id }, 'PlanPurchase'],
    }),
    rejectPlanPurchase: builder.mutation<PlanPurchase, { id: string; data: RejectPlanPurchaseRequest }>({
      query: ({ id, data }) => ({
        url: `/plan-purchases/${id}/reject`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'PlanPurchase', id }, 'PlanPurchase'],
    }),
    getMyPlanPurchases: builder.query<PlanPurchase[], void>({
      query: () => '/plan-purchases/my-purchases',
      transformResponse: (response: { success: boolean; data: PlanPurchase[]; message?: string }) => response.data,
      providesTags: ['PlanPurchase'],
    }),
  }),
});

export const {
  useRequestPlanPurchaseMutation,
  useGetAllPlanPurchasesQuery,
  useGetPlanPurchaseByIdQuery,
  useApprovePlanPurchaseMutation,
  useRejectPlanPurchaseMutation,
  useGetMyPlanPurchasesQuery,
} = planPurchasesApi;
