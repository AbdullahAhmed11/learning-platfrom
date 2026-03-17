import { baseApi } from './baseApi';

export type QuestionType = 'individual' | 'partial';

export interface SubQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
  correctAnswerReason?: string;
}

export interface Question {
  id: string;
  type: QuestionType;
  question?: string;
  options?: string[];
  correctAnswer?: number;
  points?: number;
  correctAnswerReason?: string;
  passage?: string;
  subQuestions?: SubQuestion[];
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  educationalMaterialId: string;
  subMaterialId: string;
  subMaterial?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  chapterId?: string;
  chapter?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionRequest {
  type?: QuestionType;
  question?: string;
  options?: string[];
  correctAnswer?: number;
  points?: number;
  correctAnswerReason?: string;
  passage?: string;
  subQuestions?: SubQuestion[];
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  educationalMaterialId: string;
  subMaterialId: string;
  chapterId: string;
}

export interface UpdateQuestionRequest {
  type?: QuestionType;
  question?: string;
  options?: string[];
  correctAnswer?: number;
  points?: number;
  correctAnswerReason?: string;
  passage?: string;
  subQuestions?: SubQuestion[];
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  educationalMaterialId?: string;
  subMaterialId?: string;
  chapterId?: string;
}

export interface QuestionsResponse {
  questions: Question[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetQuestionsParams {
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  type?: QuestionType;
  search?: string;
  page?: number;
  limit?: number;
  educationalMaterialId?: string;
  subMaterialId?: string;
  chapterId?: string;
}

export interface ImportQuestionsResult {
  created: number;
  errors: { row?: number; message: string }[];
}

export const questionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllQuestions: builder.query<QuestionsResponse, GetQuestionsParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.category) searchParams.append('category', params.category);
        if (params?.difficulty) searchParams.append('difficulty', params.difficulty);
        if (params?.type) searchParams.append('type', params.type);
        if (params?.search) searchParams.append('search', params.search);
        if (params?.page) searchParams.append('page', params.page.toString());
        if (params?.limit) searchParams.append('limit', params.limit.toString());
        if (params?.educationalMaterialId) searchParams.append('educationalMaterialId', params.educationalMaterialId);
        if (params?.subMaterialId) searchParams.append('subMaterialId', params.subMaterialId);
        if (params?.chapterId) searchParams.append('chapterId', params.chapterId);
        const queryString = searchParams.toString();
        return `/questions${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response: { success: boolean; data: QuestionsResponse; message?: string }) => response.data,
      providesTags: ['Question'],
    }),
    getQuestionById: builder.query<Question, string>({
      query: (id) => `/questions/${id}`,
      transformResponse: (response: { success: boolean; data: Question; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Question', id }],
    }),
    createQuestion: builder.mutation<Question, CreateQuestionRequest>({
      query: (body) => ({
        url: '/questions',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Question'],
    }),
    updateQuestion: builder.mutation<Question, { id: string; data: UpdateQuestionRequest }>({
      query: ({ id, data }) => ({
        url: `/questions/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Question', id }],
    }),
    deleteQuestion: builder.mutation<void, string>({
      query: (id) => ({
        url: `/questions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Question'],
    }),
    deleteQuestionsBulk: builder.mutation<{ deletedCount: number }, { ids: string[] }>({
      query: ({ ids }) => ({
        url: '/questions/bulk-delete',
        method: 'DELETE',
        body: { ids },
      }),
      invalidatesTags: ['Question'],
    }),
    importQuestionsFromFile: builder.mutation<
      ImportQuestionsResult,
      { file: File; educationalMaterialId: string; subMaterialId: string; chapterId: string }
    >({
      query: ({ file, educationalMaterialId, subMaterialId, chapterId }) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('educationalMaterialId', educationalMaterialId);
        formData.append('subMaterialId', subMaterialId);
        formData.append('chapterId', chapterId);
        return {
          url: '/questions/import',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response: { success: boolean; data: ImportQuestionsResult; message?: string }) => response.data,
      invalidatesTags: ['Question'],
    }),
  }),
});

export const {
  useGetAllQuestionsQuery,
  useGetQuestionByIdQuery,
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,
  useDeleteQuestionsBulkMutation,
  useImportQuestionsFromFileMutation,
} = questionsApi;
