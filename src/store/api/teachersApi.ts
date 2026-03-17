import { baseApi } from './baseApi';

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  countryId: string;
  educationalStageId: string;
  educationalMaterialId: string;
  qualityOfEducationId: string;
  cityId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeacherRequest {
  name: string;
  email: string;
  phone: string;
  country: string;
  countryId: string;
  educationalStageId: string;
  educationalMaterialId: string;
  qualityOfEducationId: string;
  cityId: string;
  password: string;
}

export interface UpdateTeacherRequest {
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  countryId?: string;
  educationalStageId?: string;
  educationalMaterialId?: string;
  qualityOfEducationId?: string;
  cityId?: string;
  password?: string;
}

export const teachersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllTeachers: builder.query<Teacher[], void>({
      query: () => '/teachers',
      transformResponse: (response: { success: boolean; data: Teacher[]; message?: string }) => response.data,
      providesTags: ['Teacher'],
    }),
    getTeacherById: builder.query<Teacher, string>({
      query: (id) => `/teachers/${id}`,
      transformResponse: (response: { success: boolean; data: Teacher; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Teacher', id }],
    }),
    registerTeacher: builder.mutation<{ teacher: Teacher; token: string }, CreateTeacherRequest>({
      query: (body) => ({
        url: '/teachers/register',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: { teacher: Teacher; token: string }; message?: string }) => response.data,
      invalidatesTags: ['Teacher'],
    }),
    updateTeacher: builder.mutation<Teacher, { id: string; data: UpdateTeacherRequest }>({
      query: ({ id, data }) => ({
        url: `/teachers/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: Teacher; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Teacher', id }, 'Teacher'],
    }),
    deleteTeacher: builder.mutation<void, string>({
      query: (id) => ({
        url: `/teachers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Teacher'],
    }),
  }),
});

export const {
  useGetAllTeachersQuery,
  useGetTeacherByIdQuery,
  useRegisterTeacherMutation,
  useUpdateTeacherMutation,
  useDeleteTeacherMutation,
} = teachersApi;

