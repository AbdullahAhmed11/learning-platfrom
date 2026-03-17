import { baseApi } from './baseApi';

export interface ExamBuildRequest {
  id: string;
  studentId: string;
  title: string;
  description?: string;
  duration: number;
  educationalMaterialId: string;
  subMaterialIds: string[];
  educationalMaterial?: { id: string; nameAr: string; nameEn: string };
  subMaterials?: Array<{ id: string; nameAr: string; nameEn: string }>;
  numberOfQuestions: number;
  isPaid: boolean;
  price?: number;
  buildTitle?: string;
  studentName?: string;
  studentUsername?: string;
  transferScreenshot?: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  approvedAt?: string;
  rejectedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  examId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MyBuiltExam {
  id: string;
  title: string;
  duration: number;
  totalPoints: number;
}

export interface RequestBuildExamRequest {
  title: string;
  description?: string;
  duration: number;
  educationalMaterialId: string;
  subMaterialIds: string[];
  numberOfQuestions: number;
  isPaid: boolean;
  price?: number;
  transferScreenshot: File;
}

export interface RequestBuildExamForRequest extends RequestBuildExamRequest {
  studentId: string;
}

export interface RejectBuildRequestRequest {
  rejectionReason?: string;
}

export const examBuildRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBuildRequests: builder.query<ExamBuildRequest[], { status?: string } | void>({
      query: (params) => {
        const q = params?.status ? `?status=${params.status}` : '';
        return `/exam-builds/requests${q}`;
      },
      transformResponse: (res: { success: boolean; data: ExamBuildRequest[] }) => res.data,
      providesTags: ['ExamBuildRequest'],
    }),
    getBuildRequestById: builder.query<ExamBuildRequest, string>({
      query: (id) => `/exam-builds/requests/${id}`,
      transformResponse: (res: { success: boolean; data: ExamBuildRequest }) => res.data,
      providesTags: (_r, _e, id) => [{ type: 'ExamBuildRequest', id }],
    }),
    getMyBuildRequests: builder.query<ExamBuildRequest[], void>({
      query: () => '/exam-builds/my-requests',
      transformResponse: (res: { success: boolean; data: ExamBuildRequest[] }) => res.data,
      providesTags: ['ExamBuildRequest'],
    }),
    getMyBuiltExams: builder.query<MyBuiltExam[], void>({
      query: () => '/exam-builds/my-built-exams',
      transformResponse: (res: { success: boolean; data: MyBuiltExam[] }) => res.data,
      providesTags: ['ExamBuildRequest', 'Exam'],
    }),
    requestBuildExam: builder.mutation<ExamBuildRequest, RequestBuildExamRequest>({
      query: (data) => {
        const form = new FormData();
        form.append('title', data.title);
        if (data.description) form.append('description', data.description);
        form.append('duration', String(data.duration));
        form.append('educationalMaterialId', data.educationalMaterialId);
        form.append('subMaterialIds', JSON.stringify(data.subMaterialIds));
        form.append('numberOfQuestions', String(data.numberOfQuestions));
        form.append('isPaid', String(data.isPaid));
        if (data.isPaid && data.price != null) form.append('price', String(data.price));
        form.append('transferScreenshot', data.transferScreenshot);
        return { url: '/exam-builds/requests', method: 'POST', body: form };
      },
      transformResponse: (res: { success: boolean; data: ExamBuildRequest }) => res.data,
      invalidatesTags: ['ExamBuildRequest'],
    }),
    requestBuildExamFor: builder.mutation<ExamBuildRequest, RequestBuildExamForRequest>({
      query: (data) => {
        const form = new FormData();
        form.append('studentId', data.studentId);
        form.append('title', data.title);
        if (data.description) form.append('description', data.description);
        form.append('duration', String(data.duration));
        form.append('educationalMaterialId', data.educationalMaterialId);
        form.append('subMaterialIds', JSON.stringify(data.subMaterialIds));
        form.append('numberOfQuestions', String(data.numberOfQuestions));
        form.append('isPaid', String(data.isPaid));
        if (data.isPaid && data.price != null) form.append('price', String(data.price));
        form.append('transferScreenshot', data.transferScreenshot);
        return { url: '/exam-builds/requests-for', method: 'POST', body: form };
      },
      transformResponse: (res: { success: boolean; data: ExamBuildRequest }) => res.data,
      invalidatesTags: ['ExamBuildRequest'],
    }),
    approveBuildRequest: builder.mutation<ExamBuildRequest, string>({
      query: (id) => ({ url: `/exam-builds/requests/${id}/approve`, method: 'PUT' }),
      transformResponse: (res: { success: boolean; data: ExamBuildRequest }) => res.data,
      invalidatesTags: (_r, _e, id) => [{ type: 'ExamBuildRequest', id }, 'ExamBuildRequest', 'Exam'],
    }),
    rejectBuildRequest: builder.mutation<ExamBuildRequest, { id: string; data?: RejectBuildRequestRequest }>({
      query: ({ id, data }) => ({
        url: `/exam-builds/requests/${id}/reject`,
        method: 'PUT',
        body: data || {},
      }),
      transformResponse: (res: { success: boolean; data: ExamBuildRequest }) => res.data,
      invalidatesTags: (_r, _e, { id }) => [{ type: 'ExamBuildRequest', id }, 'ExamBuildRequest'],
    }),
  }),
});

export const {
  useGetBuildRequestsQuery,
  useGetBuildRequestByIdQuery,
  useGetMyBuildRequestsQuery,
  useGetMyBuiltExamsQuery,
  useRequestBuildExamMutation,
  useRequestBuildExamForMutation,
  useApproveBuildRequestMutation,
  useRejectBuildRequestMutation,
} = examBuildRequestsApi;
