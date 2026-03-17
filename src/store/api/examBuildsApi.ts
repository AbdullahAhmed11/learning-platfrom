import { baseApi } from './baseApi';

export interface ExamBuild {
  id: string;
  title: string;
  description?: string;
  duration: number;
  educationalMaterialId: string;
  subMaterialIds: string[];
  chapterIds?: string[];
  educationalMaterial?: { id: string; nameAr: string; nameEn: string };
  subMaterials?: Array<{ id: string; nameAr: string; nameEn: string }>;
  chapters?: Array<{ id: string; nameAr: string; nameEn: string }>;
  numberOfQuestions: number;
  isPaid: boolean;
  price?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExamBuildRequest {
  title: string;
  description?: string;
  duration: number;
  educationalMaterialId: string;
  subMaterialIds: string[];
  chapterIds?: string[];
  numberOfQuestions: number;
  isPaid?: boolean;
  price?: number;
}

export interface UpdateExamBuildRequest {
  title?: string;
  description?: string;
  duration?: number;
  educationalMaterialId?: string;
  subMaterialIds?: string[];
  chapterIds?: string[];
  numberOfQuestions?: number;
  isPaid?: boolean;
  price?: number;
}

export interface GenerateExamResponse {
  id: string;
  title: string;
}

export const examBuildsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllExamBuilds: builder.query<ExamBuild[], void>({
      query: () => '/exam-builds',
      transformResponse: (response: { success: boolean; data: ExamBuild[]; message?: string }) => response.data,
      providesTags: ['ExamBuild'],
    }),
    getExamBuildById: builder.query<ExamBuild, string>({
      query: (id) => `/exam-builds/${id}`,
      transformResponse: (response: { success: boolean; data: ExamBuild; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'ExamBuild', id }],
    }),
    createExamBuild: builder.mutation<ExamBuild, CreateExamBuildRequest>({
      query: (body) => ({
        url: '/exam-builds',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: ExamBuild; message?: string }) => response.data,
      invalidatesTags: ['ExamBuild'],
    }),
    updateExamBuild: builder.mutation<ExamBuild, { id: string; data: UpdateExamBuildRequest }>({
      query: ({ id, data }) => ({
        url: `/exam-builds/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: ExamBuild; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'ExamBuild', id }],
    }),
    deleteExamBuild: builder.mutation<void, string>({
      query: (id) => ({
        url: `/exam-builds/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ExamBuild'],
    }),
    generateExamFromBuild: builder.mutation<GenerateExamResponse, string>({
      query: (id) => ({
        url: `/exam-builds/${id}/generate`,
        method: 'POST',
      }),
      transformResponse: (response: { success: boolean; data: GenerateExamResponse; message?: string }) => response.data,
      invalidatesTags: ['ExamBuild', 'Exam'],
    }),
  }),
});

export const {
  useGetAllExamBuildsQuery,
  useGetExamBuildByIdQuery,
  useCreateExamBuildMutation,
  useUpdateExamBuildMutation,
  useDeleteExamBuildMutation,
  useGenerateExamFromBuildMutation,
} = examBuildsApi;
