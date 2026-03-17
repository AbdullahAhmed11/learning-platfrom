import { baseApi } from './baseApi';

export interface EducationalStage {
  id: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationalStageRequest {
  nameAr: string;
  nameEn: string;
  description?: string;
  order: number;
}

export interface UpdateEducationalStageRequest {
  nameAr?: string;
  nameEn?: string;
  description?: string;
  order?: number;
}

export const educationalStagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllEducationalStages: builder.query<EducationalStage[], void>({
      query: () => '/educational-stages',
      transformResponse: (response: { success: boolean; data: EducationalStage[]; message?: string }) => response.data,
      providesTags: ['EducationalStage'],
    }),
    getEducationalStageById: builder.query<EducationalStage, string>({
      query: (id) => `/educational-stages/${id}`,
      transformResponse: (response: { success: boolean; data: EducationalStage; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'EducationalStage', id }],
    }),
    createEducationalStage: builder.mutation<EducationalStage, CreateEducationalStageRequest>({
      query: (body) => ({
        url: '/educational-stages', // POST /api/educational-stages
        method: 'POST',
        body, // { nameAr: string, nameEn: string, description?: string, order: number }
        // Example: { "nameAr": "المرحلة الابتدائية", "nameEn": "Elementary School", "description": "Primary education for children aged 6-12", "order": 1 }
      }),
      transformResponse: (response: { success: boolean; data: EducationalStage; message?: string }) => response.data,
      invalidatesTags: ['EducationalStage'],
    }),
    updateEducationalStage: builder.mutation<
      EducationalStage,
      { id: string; data: UpdateEducationalStageRequest }
    >({
      query: ({ id, data }) => ({
        url: `/educational-stages/${id}`, // PUT /api/educational-stages/:id
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: EducationalStage; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'EducationalStage', id }, 'EducationalStage'],
    }),
    deleteEducationalStage: builder.mutation<void, string>({
      query: (id) => ({
        url: `/educational-stages/${id}`, // DELETE /api/educational-stages/:id
        method: 'DELETE',
      }),
      invalidatesTags: ['EducationalStage'],
    }),
  }),
});

export const {
  useGetAllEducationalStagesQuery,
  useGetEducationalStageByIdQuery,
  useCreateEducationalStageMutation,
  useUpdateEducationalStageMutation,
  useDeleteEducationalStageMutation,
} = educationalStagesApi;

