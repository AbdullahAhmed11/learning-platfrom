import { baseApi } from './baseApi';

export interface StudentTeacher {
  id: string;
  studentId: string;
  teacherId: string;
  student?: {
    id: string;
    username: string;
    studentCode: string;
    phoneNumber: string;
    image?: string;
  };
  teacher?: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentTeacherRequest {
  studentId: string;
  teacherId: string;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface UpdateStudentTeacherRequest {
  status?: 'pending' | 'approved' | 'rejected';
}

export interface GetAllStudentTeachersParams {
  teacherId?: string;
}

export const studentTeachersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllStudentTeachers: builder.query<StudentTeacher[], GetAllStudentTeachersParams | void>({
      query: (params) => {
        const queryString = params?.teacherId ? `?teacherId=${params.teacherId}` : '';
        return `/student-teachers${queryString}`;
      },
      transformResponse: (response: { success: boolean; data: StudentTeacher[]; message?: string }) => response.data,
      providesTags: ['StudentTeacher'],
    }),
    getStudentTeacherById: builder.query<StudentTeacher, string>({
      query: (id) => `/student-teachers/${id}`,
      transformResponse: (response: { success: boolean; data: StudentTeacher; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'StudentTeacher', id }],
    }),
    createStudentTeacher: builder.mutation<StudentTeacher, CreateStudentTeacherRequest>({
      query: (body) => ({
        url: '/student-teachers',
        method: 'POST',
        body,
      }),
      transformResponse: (response: { success: boolean; data: StudentTeacher; message?: string }) => response.data,
      invalidatesTags: ['StudentTeacher'],
    }),
    updateStudentTeacher: builder.mutation<StudentTeacher, { id: string; data: UpdateStudentTeacherRequest }>({
      query: ({ id, data }) => ({
        url: `/student-teachers/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: StudentTeacher; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'StudentTeacher', id }, 'StudentTeacher'],
    }),
    deleteStudentTeacher: builder.mutation<void, string>({
      query: (id) => ({
        url: `/student-teachers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['StudentTeacher'],
    }),
  }),
});

export const {
  useGetAllStudentTeachersQuery,
  useGetStudentTeacherByIdQuery,
  useCreateStudentTeacherMutation,
  useUpdateStudentTeacherMutation,
  useDeleteStudentTeacherMutation,
} = studentTeachersApi;

