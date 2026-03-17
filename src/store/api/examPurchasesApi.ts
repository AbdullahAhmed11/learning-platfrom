import { baseApi } from './baseApi';

export interface ExamPurchase {
  id: string;
  studentId: string;
  examId: string;
  examTitle: string;
  studentName: string;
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

export interface RequestPurchaseRequest {
  examId: string;
  studentId?: string;
  transferScreenshot?: File;
}

export interface RejectPurchaseRequest {
  rejectionReason?: string;
}

export interface GetPurchasesParams {
  status?: 'pending' | 'approved' | 'rejected';
  studentId?: string;
  examId?: string;
}

export const examPurchasesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    requestPurchase: builder.mutation<ExamPurchase, RequestPurchaseRequest>({
      query: (body) => {
        const formData = new FormData();
        formData.append('examId', body.examId);
        if (body.studentId) {
          formData.append('studentId', body.studentId);
        }
        if (body.transferScreenshot) {
          formData.append('transferScreenshot', body.transferScreenshot);
        }
        return {
          url: body.studentId ? '/exam-purchases/buy' : '/exam-purchases/request',
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['ExamPurchase', 'Exam'],
    }),
    getAllPurchases: builder.query<ExamPurchase[], GetPurchasesParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.status) searchParams.append('status', params.status);
        if (params?.studentId) searchParams.append('studentId', params.studentId);
        if (params?.examId) searchParams.append('examId', params.examId);
        const queryString = searchParams.toString();
        return `/exam-purchases${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response: { success: boolean; data: ExamPurchase[]; message?: string }) => response.data,
      providesTags: ['ExamPurchase'],
    }),
    getPurchaseById: builder.query<ExamPurchase, string>({
      query: (id) => `/exam-purchases/${id}`,
      transformResponse: (response: { success: boolean; data: ExamPurchase; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'ExamPurchase', id }],
    }),
    approvePurchase: builder.mutation<ExamPurchase, string>({
      query: (id) => ({
        url: `/exam-purchases/${id}/approve`,
        method: 'PUT',
      }),
      invalidatesTags: (_result, _error, id) => [{ type: 'ExamPurchase', id }, 'ExamPurchase'],
    }),
    rejectPurchase: builder.mutation<ExamPurchase, { id: string; data: RejectPurchaseRequest }>({
      query: ({ id, data }) => ({
        url: `/exam-purchases/${id}/reject`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'ExamPurchase', id }, 'ExamPurchase'],
    }),
    getStudentPurchases: builder.query<ExamPurchase[], void>({
      query: () => '/exam-purchases/my-purchases',
      transformResponse: (response: { success: boolean; data: ExamPurchase[]; message?: string }) => response.data,
      providesTags: ['ExamPurchase'],
    }),
    getPurchasesByStudentId: builder.query<ExamPurchase[], string>({
      query: (studentId) => `/exam-purchases/student/${studentId}`,
      transformResponse: (response: { success: boolean; data: ExamPurchase[]; message?: string }) => response.data,
      providesTags: ['ExamPurchase'],
    }),
    getApprovedExamsByStudentId: builder.query<ExamPurchase[], string>({
      query: (studentId) => `/exam-purchases/student/${studentId}/approved`,
      transformResponse: (response: { success: boolean; data: ExamPurchase[]; message?: string }) => response.data,
      providesTags: ['ExamPurchase'],
    }),
  }),
});

export const {
  useRequestPurchaseMutation,
  useGetAllPurchasesQuery,
  useGetPurchaseByIdQuery,
  useApprovePurchaseMutation,
  useRejectPurchaseMutation,
  useGetStudentPurchasesQuery,
  useGetPurchasesByStudentIdQuery,
  useGetApprovedExamsByStudentIdQuery,
} = examPurchasesApi;
