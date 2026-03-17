import { baseApi } from './baseApi';

export interface Student {
  id: string;
  username: string;
  phoneNumber: string;
  birthday: string;
  educationalStageId: string;
  studentCode: string;
  image?: string;
  level: number;
  totalPoints: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStudentRequest {
  username: string;
  phoneNumber: string;
  birthday: string;
  educationalStageId: string;
  password: string;
  image?: File;
  /** Optional. If provided, token is sent to this email after registration. */
  email?: string;
  /** Optional. Friend's student code (coupon); referrer gets 50 points when this student registers. */
  coupon?: string;
}

export interface UpdateStudentRequest {
  username?: string;
  phoneNumber?: string;
  birthday?: string;
  educationalStageId?: string;
  password?: string;
  image?: File;
}

export interface GetAllStudentsParams {
  teacherId?: string;
}

export interface StudentExam {
  id: string;
  examId: string;
  examTitle: string;
  examDescription?: string;
  totalScore: number;
  totalPoints: number;
  percentage: number;
  submittedAt: string;
  createdAt: string;
}

export interface StudentMistake {
  id: string;
  examId: string;
  examTitle: string;
  examResultId: string;
  questionIndex: number;
  question: string;
  options: string[];
  selectedAnswer: number;
  correctAnswer: number;
  points: number;
  submittedAt: string;
  createdAt: string;
}

export interface StudentPointsHistory {
  id: string;
  sourceType: 'exam' | 'challenge';
  sourceId: string;
  sourceTitle?: string;
  points: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  earnedAt: string;
  createdAt: string;
}

export const studentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllStudents: builder.query<Student[], GetAllStudentsParams | void>({
      query: (params) => {
        if (params && params.teacherId) {
          return `/students?teacherId=${params.teacherId}`;
        }
        return '/students';
      },
      transformResponse: (response: { success: boolean; data: Student[]; message?: string }) => response.data,
      providesTags: ['Student'],
    }),
    getStudentById: builder.query<Student, string>({
      query: (id) => `/students/${id}`,
      transformResponse: (response: { success: boolean; data: Student; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Student', id }],
    }),
    registerStudent: builder.mutation<{ student: Student }, CreateStudentRequest>({
      query: (body) => {
        const formData = new FormData();
        formData.append('username', body.username);
        formData.append('phoneNumber', body.phoneNumber);
        formData.append('birthday', body.birthday);
        formData.append('educationalStageId', body.educationalStageId);
        formData.append('password', body.password);
        if (body.image) {
          formData.append('image', body.image);
        }
        if (body.email?.trim()) {
          formData.append('email', body.email.trim());
        }
        if (body.coupon && body.coupon.trim()) {
          formData.append('coupon', body.coupon.trim());
        }

        return {
          url: '/students/register',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response: { success: boolean; data: { student: Student }; message?: string }) => response.data,
      invalidatesTags: ['Student'],
    }),
    updateStudent: builder.mutation<Student, { id: string; data: UpdateStudentRequest }>({
      query: ({ id, data }) => {
        const formData = new FormData();
        if (data.username) formData.append('username', data.username);
        if (data.phoneNumber) formData.append('phoneNumber', data.phoneNumber);
        if (data.birthday) formData.append('birthday', data.birthday);
        if (data.educationalStageId) formData.append('educationalStageId', data.educationalStageId);
        if (data.password) formData.append('password', data.password);
        if (data.image) {
          formData.append('image', data.image);
        }

        return {
          url: `/students/${id}`,
          method: 'PUT',
          body: formData,
        };
      },
      transformResponse: (response: { success: boolean; data: Student; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Student', id }, 'Student'],
    }),
    deleteStudent: builder.mutation<void, string>({
      query: (id) => ({
        url: `/students/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Student'],
    }),
    getStudentExams: builder.query<StudentExam[], string>({
      query: (id) => `/students/${String(id).trim()}/exams`,
      transformResponse: (response: { success: boolean; data: StudentExam[]; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Student', id, endpoint: 'exams' }],
    }),
    getStudentMistakes: builder.query<StudentMistake[], string>({
      query: (id) => `/students/${String(id).trim()}/mistakes`,
      transformResponse: (response: { success: boolean; data: StudentMistake[]; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Student', id, endpoint: 'mistakes' }],
    }),
    getStudentPointsHistory: builder.query<StudentPointsHistory[], string>({
      query: (id) => `/students/${String(id).trim()}/points-history`,
      transformResponse: (response: { success: boolean; data: StudentPointsHistory[]; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Student', id, endpoint: 'points-history' }],
    }),
  }),
});

export const {
  useGetAllStudentsQuery,
  useGetStudentByIdQuery,
  useRegisterStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  useGetStudentExamsQuery,
  useGetStudentMistakesQuery,
  useGetStudentPointsHistoryQuery,
} = studentsApi;

