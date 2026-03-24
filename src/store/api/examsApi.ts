import { baseApi } from './baseApi';

export type ExamQuestionType = 'individual' | 'partial';

export interface ExamIndividualQuestion {
  type: 'individual';
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
  correctAnswerReason?: string;
}

export interface ExamPartialSubQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
  correctAnswerReason?: string;
}

export interface ExamPartialQuestion {
  type: 'partial';
  passage: string;
  subQuestions: ExamPartialSubQuestion[];
}

export type ExamQuestionItem = ExamIndividualQuestion | ExamPartialQuestion;

/** Legacy flat question (for backward compat / simple use) */
export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  points: number;
}

export interface Exam {
  id: string;
  title: string;
  description?: string;
  duration: number;
  totalPoints: number;
  questions: ExamQuestionItem[];
  educationalMaterialId: string;
  subMaterialId: string;
  planId?: string;
  isPaid: boolean;
  price?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateExamRequest {
  title: string;
  description?: string;
  duration: number;
  totalPoints: number;
  questions: ExamQuestionItem[];
  educationalMaterialId: string;
  subMaterialId: string;
  planId?: string;
  isPaid?: boolean;
  price?: number;
}

export interface UpdateExamRequest {
  title?: string;
  description?: string;
  duration?: number;
  totalPoints?: number;
  questions?: ExamQuestionItem[];
  educationalMaterialId?: string;
  subMaterialId?: string;
  planId?: string | null;
  isPaid?: boolean;
  price?: number;
}

export interface GetExamsParams {
  planId?: string;
  educationalMaterialId?: string;
  subMaterialId?: string;
}

/** Flatten exam questions to a list of { question, options, correctAnswer, points } for display/answers */
export function flattenExamQuestions(questions: ExamQuestionItem[]): Array<{ question: string; options: string[]; correctAnswer: number; points: number }> {
  const flat: Array<{ question: string; options: string[]; correctAnswer: number; points: number }> = [];
  for (const q of questions) {
    const type = q.type || 'individual';
    if (type === 'individual') {
      const ind = q as ExamIndividualQuestion;
      flat.push({ question: ind.question, options: ind.options, correctAnswer: ind.correctAnswer, points: ind.points });
    } else {
      const part = q as ExamPartialQuestion;
      for (const sq of part.subQuestions || []) {
        flat.push({ question: sq.question, options: sq.options, correctAnswer: sq.correctAnswer, points: sq.points });
      }
    }
  }
  return flat;
}

export interface SolveExamRequest {
  answers: number[]; // Array of selected answer indices, -1 for unanswered questions
}

export interface ExamAnswer {
  questionIndex: number;
  selectedAnswer: number;
  isCorrect: boolean;
  pointsEarned: number;
  correctAnswer: number;
  question: string;
  options: string[];
  correctAnswerReason?: string;
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  totalScore: number;
  totalPoints: number;
  percentage: number;
  answers: ExamAnswer[];
  submittedAt: string;
  createdAt: string;
}

export interface SolveExamResponse {
  result: ExamResult;
}

export const examsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllExams: builder.query<Exam[], GetExamsParams | void>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params?.planId) searchParams.append('planId', params.planId);
        if (params?.educationalMaterialId) searchParams.append('educationalMaterialId', params.educationalMaterialId);
        if (params?.subMaterialId) searchParams.append('subMaterialId', params.subMaterialId);
        const queryString = searchParams.toString();
        return `/exams${queryString ? `?${queryString}` : ''}`;
      },
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (result, _error, arg) =>
        result ? [...result.map((e) => ({ type: 'Exam' as const, id: e.id })), { type: 'Exam', id: arg?.planId ?? 'LIST' }] : ['Exam'],
    }),
    getExamById: builder.query<Exam, string>({
      query: (id) => `/exams/${id}`,
      transformResponse: (response: { success: boolean; data: Exam; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Exam', id }],
    }),
    createExam: builder.mutation<Exam, CreateExamRequest>({
      query: (body) => ({
        url: '/exams',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Exam'],
    }),
    updateExam: builder.mutation<Exam, { id: string; data: UpdateExamRequest }>({
      query: ({ id, data }) => ({
        url: `/exams/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Exam', id }],
    }),
    deleteExam: builder.mutation<void, string>({
      query: (id) => ({
        url: `/exams/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Exam'],
    }),
    deleteExamsBulk: builder.mutation<{ deletedCount: number }, { ids: string[] }>({
      query: ({ ids }) => ({
        url: '/exams/bulk-delete',
        method: 'DELETE',
        body: { ids },
      }),
      invalidatesTags: ['Exam'],
    }),
    solveExam: builder.mutation<SolveExamResponse, { id: string; data: SolveExamRequest }>({
      query: ({ id, data }) => ({
        url: `/exams/${id}/solve`,
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: { success: boolean; data: SolveExamResponse; message?: string }) => response.data,
    }),
    getFreeExams: builder.query<Exam[], void>({
      query: () => '/exams/catalog/free',
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (result) =>
        result ? [...result.map((e) => ({ type: 'Exam' as const, id: e.id })), { type: 'Exam', id: 'CATALOG_FREE' }] : ['Exam'],
    }),
    getPaidExams: builder.query<Exam[], void>({
      query: () => '/exams/catalog/paid',
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (result) =>
        result ? [...result.map((e) => ({ type: 'Exam' as const, id: e.id })), { type: 'Exam', id: 'CATALOG_PAID' }] : ['Exam'],
    }),
    getBuiltExams: builder.query<Exam[], void>({
      query: () => '/exams/catalog/built',
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (result) =>
        result ? [...result.map((e) => ({ type: 'Exam' as const, id: e.id })), { type: 'Exam', id: 'CATALOG_BUILT' }] : ['Exam'],
    }),
    getPlanExams: builder.query<Exam[], void>({
      query: () => '/exams/catalog/plan',
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (result) =>
        result ? [...result.map((e) => ({ type: 'Exam' as const, id: e.id })), { type: 'Exam', id: 'CATALOG_PLAN' }] : ['Exam'],
    }),
    getStudentFreeExams: builder.query<Exam[], string>({
      query: (studentId) => `/students/${String(studentId).trim()}/exams/free`,
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (_result, _error, studentId) => [{ type: 'Exam', id: `STUDENT_${studentId}_FREE` }],
    }),
    getStudentPaidExams: builder.query<Exam[], string>({
      query: (studentId) => `/students/${String(studentId).trim()}/exams/paid`,
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (_result, _error, studentId) => [{ type: 'Exam', id: `STUDENT_${studentId}_PAID` }],
    }),
    getStudentPlanExams: builder.query<Exam[], string>({
      query: (studentId) => `/students/${String(studentId).trim()}/exams/plan`,
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (_result, _error, studentId) => [{ type: 'Exam', id: `STUDENT_${studentId}_PLAN` }],
    }),
    getStudentBuiltExams: builder.query<Exam[], string>({
      query: (studentId) => `/students/${String(studentId).trim()}/exams/built`,
      transformResponse: (response: { success: boolean; data: Exam[]; message?: string }) => response.data,
      providesTags: (_result, _error, studentId) => [{ type: 'Exam', id: `STUDENT_${studentId}_BUILT` }],
    }),
  }),
});

export const {
  useGetAllExamsQuery,
  useGetExamByIdQuery,
  useCreateExamMutation,
  useUpdateExamMutation,
  useDeleteExamMutation,
  useDeleteExamsBulkMutation,
  useSolveExamMutation,
  useGetFreeExamsQuery,
  useGetPaidExamsQuery,
  useGetBuiltExamsQuery,
  useGetPlanExamsQuery,
  useGetStudentFreeExamsQuery,
  useGetStudentPaidExamsQuery,
  useGetStudentPlanExamsQuery,
  useGetStudentBuiltExamsQuery,
} = examsApi;

