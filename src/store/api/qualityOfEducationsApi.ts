import { baseApi } from './baseApi';

export interface QualityOfEducation {
  id: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQualityOfEducationRequest {
  nameAr: string;
  nameEn: string;
  description?: string;
}

export interface UpdateQualityOfEducationRequest {
  nameAr?: string;
  nameEn?: string;
  description?: string;
}

export const qualityOfEducationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllQualityOfEducations: builder.query<QualityOfEducation[], void>({
      query: () => '/quality-of-educations',
      transformResponse: (response: { success: boolean; data: QualityOfEducation[]; message?: string }) => response.data,
      providesTags: ['QualityOfEducation'],
    }),
    getQualityOfEducationById: builder.query<QualityOfEducation, string>({
      query: (id) => `/quality-of-educations/${id}`,
      transformResponse: (response: { success: boolean; data: QualityOfEducation; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'QualityOfEducation', id }],
    }),
    createQualityOfEducation: builder.mutation<
      QualityOfEducation,
      CreateQualityOfEducationRequest
    >({
      query: (body) => ({
        url: '/quality-of-educations', // POST /api/quality-of-educations
        method: 'POST',
        body, // { nameAr: string, nameEn: string, description?: string }
        // Example: { "nameAr": "جودة عالية", "nameEn": "High Quality", "description": "Excellent educational quality standards" }
      }),
      transformResponse: (response: { success: boolean; data: QualityOfEducation; message?: string }) => response.data,
      invalidatesTags: ['QualityOfEducation'],
    }),
    updateQualityOfEducation: builder.mutation<
      QualityOfEducation,
      { id: string; data: UpdateQualityOfEducationRequest }
    >({
      query: ({ id, data }) => ({
        url: `/quality-of-educations/${id}`, // PUT /api/quality-of-educations/:id
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: QualityOfEducation; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'QualityOfEducation', id }, 'QualityOfEducation'],
    }),
    deleteQualityOfEducation: builder.mutation<void, string>({
      query: (id) => ({
        url: `/quality-of-educations/${id}`, // DELETE /api/quality-of-educations/:id
        method: 'DELETE',
      }),
      invalidatesTags: ['QualityOfEducation'],
    }),
  }),
});

export const {
  useGetAllQualityOfEducationsQuery,
  useGetQualityOfEducationByIdQuery,
  useCreateQualityOfEducationMutation,
  useUpdateQualityOfEducationMutation,
  useDeleteQualityOfEducationMutation,
} = qualityOfEducationsApi;

