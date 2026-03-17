import { baseApi } from './baseApi';

export interface CommonExamMistakeItem {
  id: string;
  title: string;
  content: string;
  subject?: string;
  order: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommonExamMistakeRequest {
  title: string;
  content: string;
  subject?: string;
  order?: number;
  published?: boolean;
}

export interface UpdateCommonExamMistakeRequest {
  title?: string;
  content?: string;
  subject?: string;
  order?: number;
  published?: boolean;
}

export const commonExamMistakesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllCommonExamMistakes: builder.query<CommonExamMistakeItem[], void>({
      query: () => '/common-exam-mistakes',
      transformResponse: (response: { success: boolean; data: CommonExamMistakeItem[]; message?: string }) => response.data,
      providesTags: ['CommonExamMistake'],
    }),
    getCommonExamMistakeById: builder.query<CommonExamMistakeItem, string>({
      query: (id) => `/common-exam-mistakes/${id}`,
      transformResponse: (response: { success: boolean; data: CommonExamMistakeItem; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'CommonExamMistake', id }],
    }),
    createCommonExamMistake: builder.mutation<CommonExamMistakeItem, CreateCommonExamMistakeRequest>({
      query: (body) => ({
        url: '/common-exam-mistakes',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: CommonExamMistakeItem; message?: string }) => response.data,
      invalidatesTags: ['CommonExamMistake'],
    }),
    updateCommonExamMistake: builder.mutation<CommonExamMistakeItem, { id: string; data: UpdateCommonExamMistakeRequest }>({
      query: ({ id, data }) => ({
        url: `/common-exam-mistakes/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: CommonExamMistakeItem; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'CommonExamMistake', id }, 'CommonExamMistake'],
    }),
    deleteCommonExamMistake: builder.mutation<void, string>({
      query: (id) => ({
        url: `/common-exam-mistakes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CommonExamMistake'],
    }),
  }),
});

export const {
  useGetAllCommonExamMistakesQuery,
  useGetCommonExamMistakeByIdQuery,
  useCreateCommonExamMistakeMutation,
  useUpdateCommonExamMistakeMutation,
  useDeleteCommonExamMistakeMutation,
} = commonExamMistakesApi;
