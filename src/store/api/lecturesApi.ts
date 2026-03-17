import { baseApi } from './baseApi';

export interface Lecture {
  id: string;
  name: string;
  description?: string;
  startAt: string;
  endAt: string;
  educationalMaterialId: string;
  educationalMaterial?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  subMaterialId?: string;
  subMaterial?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  educationalStageId: string;
  educationalStage?: {
    id: string;
    nameAr: string;
    nameEn: string;
  };
  videoLink?: string;
  attachmentFile?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLectureRequest {
  name: string;
  description?: string;
  startAt: string;
  endAt: string;
  educationalMaterialId: string;
  subMaterialId?: string;
  educationalStageId: string;
  videoLink?: string;
  attachmentFile?: File | null;
}

export interface UpdateLectureRequest {
  name?: string;
  description?: string;
  startAt?: string;
  endAt?: string;
  educationalMaterialId?: string;
  subMaterialId?: string;
  educationalStageId?: string;
  videoLink?: string;
  attachmentFile?: File | null;
}

export const lecturesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllLectures: builder.query<Lecture[], void>({
      query: () => '/lectures',
      transformResponse: (response: { success: boolean; data: Lecture[]; message?: string }) => response.data,
      providesTags: ['Lecture'],
    }),
    getLectureById: builder.query<Lecture, string>({
      query: (id) => `/lectures/${id}`,
      transformResponse: (response: { success: boolean; data: Lecture; message?: string }) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Lecture', id }],
    }),
    getLecturesBySubMaterialId: builder.query<Lecture[], string>({
      query: (subMaterialId) => `/sub-materials/${subMaterialId}/lectures`,
      transformResponse: (response: { success: boolean; data: Lecture[]; message?: string }) => response.data,
      providesTags: (_result, _error, subMaterialId) => [
        { type: 'Lecture', id: `sub-material-${subMaterialId}` },
      ],
    }),
    createLecture: builder.mutation<Lecture, CreateLectureRequest>({
      query: (body) => {
        const formData = new FormData();
        formData.append('name', body.name);
        if (body.description) formData.append('description', body.description);
        formData.append('startAt', body.startAt);
        formData.append('endAt', body.endAt);
        formData.append('educationalMaterialId', body.educationalMaterialId);
        if (body.subMaterialId) formData.append('subMaterialId', body.subMaterialId);
        formData.append('educationalStageId', body.educationalStageId);
        if (body.videoLink) formData.append('videoLink', body.videoLink);
        if (body.attachmentFile) formData.append('attachmentFile', body.attachmentFile);

        return {
          url: '/lectures',
          method: 'POST',
          body: formData,
          extra: { skipContentType: true },
        };
      },
      transformResponse: (response: { success: boolean; data: Lecture; message?: string }) => response.data,
      invalidatesTags: ['Lecture'],
    }),
    updateLecture: builder.mutation<Lecture, { id: string; data: UpdateLectureRequest }>({
      query: ({ id, data }) => {
        const formData = new FormData();
        if (data.name) formData.append('name', data.name);
        if (data.description !== undefined) formData.append('description', data.description || '');
        if (data.startAt) formData.append('startAt', data.startAt);
        if (data.endAt) formData.append('endAt', data.endAt);
        if (data.educationalMaterialId) formData.append('educationalMaterialId', data.educationalMaterialId);
        if (data.subMaterialId !== undefined) {
          formData.append('subMaterialId', data.subMaterialId || '');
        }
        if (data.educationalStageId) formData.append('educationalStageId', data.educationalStageId);
        if (data.videoLink !== undefined) formData.append('videoLink', data.videoLink || '');
        if (data.attachmentFile) formData.append('attachmentFile', data.attachmentFile);

        return {
          url: `/lectures/${id}`,
          method: 'PUT',
          body: formData,
          extra: { skipContentType: true },
        };
      },
      transformResponse: (response: { success: boolean; data: Lecture; message?: string }) => response.data,
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Lecture', id }, 'Lecture'],
    }),
    deleteLecture: builder.mutation<void, string>({
      query: (id) => ({
        url: `/lectures/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Lecture'],
    }),
  }),
});

export const {
  useGetAllLecturesQuery,
  useGetLectureByIdQuery,
  useGetLecturesBySubMaterialIdQuery,
  useCreateLectureMutation,
  useUpdateLectureMutation,
  useDeleteLectureMutation,
} = lecturesApi;

