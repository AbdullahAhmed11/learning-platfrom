import { baseApi } from './baseApi';

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNewsRequest {
  title: string;
  content: string;
  imageUrl?: string;
  published?: boolean;
}

export interface UpdateNewsRequest {
  title?: string;
  content?: string;
  imageUrl?: string;
  published?: boolean;
}

export const newsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllNews: builder.query<NewsItem[], void>({
      query: () => '/news',
      transformResponse: (response: { success: boolean; data: NewsItem[]; message?: string }) => response.data,
      providesTags: ['News'],
    }),
    getNewsById: builder.query<NewsItem, string>({
      query: (id) => `/news/${id}`,
      transformResponse: (response: { success: boolean; data: NewsItem; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'News', id }],
    }),
    createNews: builder.mutation<NewsItem, CreateNewsRequest>({
      query: (body) => ({
        url: '/news',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: NewsItem; message?: string }) => response.data,
      invalidatesTags: ['News'],
    }),
    updateNews: builder.mutation<NewsItem, { id: string; data: UpdateNewsRequest }>({
      query: ({ id, data }) => ({
        url: `/news/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: NewsItem; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'News', id }, 'News'],
    }),
    deleteNews: builder.mutation<void, string>({
      query: (id) => ({
        url: `/news/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['News'],
    }),
  }),
});

export const {
  useGetAllNewsQuery,
  useGetNewsByIdQuery,
  useCreateNewsMutation,
  useUpdateNewsMutation,
  useDeleteNewsMutation,
} = newsApi;
