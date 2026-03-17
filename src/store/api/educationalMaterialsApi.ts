import { baseApi } from './baseApi';

export interface EducationalMaterial {
  id: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationalMaterialRequest {
  nameAr: string;
  nameEn: string;
  description?: string;
}

export interface UpdateEducationalMaterialRequest {
  nameAr?: string;
  nameEn?: string;
  description?: string;
}

export const educationalMaterialsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllEducationalMaterials: builder.query<EducationalMaterial[], void>({
      query: () => '/educational-materials',
      transformResponse: (response: { success: boolean; data: EducationalMaterial[]; message?: string }) => response.data,
      providesTags: ['EducationalMaterial'],
    }),
    getEducationalMaterialById: builder.query<EducationalMaterial, string>({
      query: (id) => `/educational-materials/${id}`,
      transformResponse: (response: { success: boolean; data: EducationalMaterial; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'EducationalMaterial', id }],
    }),
    createEducationalMaterial: builder.mutation<
      EducationalMaterial,
      CreateEducationalMaterialRequest
    >({
      query: (body) => ({
        url: '/educational-materials', // POST /api/educational-materials
        method: 'POST',
        body, // { nameAr: string, nameEn: string, description?: string }
        // Example: { "nameAr": "كتاب الرياضيات", "nameEn": "Mathematics Book", "description": "Comprehensive mathematics textbook for students" }
      }),
      transformResponse: (response: { success: boolean; data: EducationalMaterial; message?: string }) => response.data,
      invalidatesTags: ['EducationalMaterial'],
    }),
    updateEducationalMaterial: builder.mutation<
      EducationalMaterial,
      { id: string; data: UpdateEducationalMaterialRequest }
    >({
      query: ({ id, data }) => ({
        url: `/educational-materials/${id}`, // PUT /api/educational-materials/:id
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: EducationalMaterial; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'EducationalMaterial', id }, 'EducationalMaterial'],
    }),
    deleteEducationalMaterial: builder.mutation<void, string>({
      query: (id) => ({
        url: `/educational-materials/${id}`, // DELETE /api/educational-materials/:id
        method: 'DELETE',
      }),
      invalidatesTags: ['EducationalMaterial'],
    }),
  }),
});

export const {
  useGetAllEducationalMaterialsQuery,
  useGetEducationalMaterialByIdQuery,
  useCreateEducationalMaterialMutation,
  useUpdateEducationalMaterialMutation,
  useDeleteEducationalMaterialMutation,
} = educationalMaterialsApi;

