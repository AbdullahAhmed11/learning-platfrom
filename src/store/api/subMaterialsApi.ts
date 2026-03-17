import { baseApi } from './baseApi';

export interface SubMaterial {
  id: string;
  nameAr: string;
  nameEn: string;
  description?: string;
  educationalMaterialId: string;
  educationalMaterial?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubMaterialRequest {
  nameAr: string;
  nameEn: string;
  description?: string;
  educationalMaterialId: string;
}

export interface UpdateSubMaterialRequest {
  nameAr?: string;
  nameEn?: string;
  description?: string;
  educationalMaterialId?: string;
}

export const subMaterialsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllSubMaterials: builder.query<SubMaterial[], string | void>({
      query: (educationalMaterialId) => {
        const url = educationalMaterialId 
          ? `/sub-materials?educationalMaterialId=${educationalMaterialId}`
          : '/sub-materials';
        return url;
      },
      transformResponse: (response: { success: boolean; data: SubMaterial[]; message?: string }) => response.data,
      providesTags: ['SubMaterial'],
    }),
    getSubMaterialById: builder.query<SubMaterial, string>({
      query: (id) => `/sub-materials/${id}`,
      transformResponse: (response: { success: boolean; data: SubMaterial; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'SubMaterial', id }],
    }),
    getSubMaterialsByEducationalMaterialId: builder.query<SubMaterial[], string>({
      query: (educationalMaterialId) => `/educational-materials/${educationalMaterialId}/sub-materials`,
      transformResponse: (response: { success: boolean; data: SubMaterial[]; message?: string }) => response.data,
      providesTags: (_result, _error, educationalMaterialId) => [
        { type: 'SubMaterial', id: `educational-material-${educationalMaterialId}` },
      ],
    }),
    createSubMaterial: builder.mutation<SubMaterial, CreateSubMaterialRequest>({
      query: (body) => ({
        url: '/sub-materials',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: SubMaterial; message?: string }) => response.data,
      invalidatesTags: ['SubMaterial'],
    }),
    createSubMaterialForEducationalMaterial: builder.mutation<SubMaterial, { educationalMaterialId: string; data: Omit<CreateSubMaterialRequest, 'educationalMaterialId'> }>({
      query: ({ educationalMaterialId, data }) => ({
        url: `/educational-materials/${educationalMaterialId}/sub-materials`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: SubMaterial; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { educationalMaterialId }) => [
        'SubMaterial',
        { type: 'SubMaterial', id: `educational-material-${educationalMaterialId}` },
      ],
    }),
    updateSubMaterial: builder.mutation<SubMaterial, { id: string; data: UpdateSubMaterialRequest }>({
      query: ({ id, data }) => ({
        url: `/sub-materials/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: SubMaterial; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'SubMaterial', id }, 'SubMaterial'],
    }),
    deleteSubMaterial: builder.mutation<void, string>({
      query: (id) => ({
        url: `/sub-materials/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SubMaterial'],
    }),
  }),
});

export const {
  useGetAllSubMaterialsQuery,
  useGetSubMaterialByIdQuery,
  useGetSubMaterialsByEducationalMaterialIdQuery,
  useCreateSubMaterialMutation,
  useCreateSubMaterialForEducationalMaterialMutation,
  useUpdateSubMaterialMutation,
  useDeleteSubMaterialMutation,
} = subMaterialsApi;

