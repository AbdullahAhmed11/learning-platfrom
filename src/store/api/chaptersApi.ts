import { baseApi } from './baseApi';

export interface Chapter {
  id: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  subMaterialId: string;
  subMaterial?: {
    id: string;
    nameAr: string;
    nameEn: string;
    educationalMaterialId?: string;
    educationalMaterial?: { id: string; nameAr: string; nameEn: string };
  };
  order?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChapterRequest {
  nameAr: string;
  nameEn: string;
  description?: string;
  subMaterialId: string;
  order?: number;
}

export interface UpdateChapterRequest {
  nameAr?: string;
  nameEn?: string;
  description?: string;
  subMaterialId?: string;
  order?: number;
}

export const chaptersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllChapters: builder.query<Chapter[], string | string[] | void>({
      query: (arg) => {
        if (Array.isArray(arg) && arg.length > 0) {
          return `/chapters?subMaterialIds=${arg.join(',')}`;
        }
        if (typeof arg === 'string' && arg) {
          return `/chapters?subMaterialId=${arg}`;
        }
        return '/chapters';
      },
      transformResponse: (response: { success: boolean; data: Chapter[]; message?: string }) => response.data,
      providesTags: ['Chapter'],
    }),
    getChapterById: builder.query<Chapter, string>({
      query: (id) => `/chapters/${id}`,
      transformResponse: (response: { success: boolean; data: Chapter; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Chapter', id }],
    }),
    createChapter: builder.mutation<Chapter, CreateChapterRequest>({
      query: (body) => ({
        url: '/chapters',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: Chapter; message?: string }) => response.data,
      invalidatesTags: ['Chapter'],
    }),
    updateChapter: builder.mutation<Chapter, { id: string; data: UpdateChapterRequest }>({
      query: ({ id, data }) => ({
        url: `/chapters/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: Chapter; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Chapter', id }, 'Chapter'],
    }),
    deleteChapter: builder.mutation<void, string>({
      query: (id) => ({
        url: `/chapters/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Chapter'],
    }),
  }),
});

export const {
  useGetAllChaptersQuery,
  useGetChapterByIdQuery,
  useCreateChapterMutation,
  useUpdateChapterMutation,
  useDeleteChapterMutation,
} = chaptersApi;
