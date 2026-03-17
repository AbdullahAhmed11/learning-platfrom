import { baseApi } from './baseApi';

export interface TabItem {
  key: string;
  titleAr: string;
  titleEn: string;
  icon: string;
  order: number;
  isVisible: boolean;
}

export interface TabsConfigResponse {
  id: string;
  tabs: TabItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateTabsRequest {
  tabs: TabItem[];
}

export const tabsConfigApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTabsConfig: builder.query<TabsConfigResponse, void>({
      query: () => '/tabs-config',
      transformResponse: (response: { success: boolean; data: TabsConfigResponse; message?: string }) =>
        response.data,
      providesTags: ['TabsConfig'],
    }),
    updateTabsConfig: builder.mutation<TabsConfigResponse, UpdateTabsRequest>({
      query: (body) => ({
        url: '/tabs-config',
        method: 'PUT',
        body,
      }),
      transformResponse: (response: { success: boolean; data: TabsConfigResponse; message?: string }) =>
        response.data,
      invalidatesTags: ['TabsConfig'],
    }),
  }),
});

export const {
  useGetTabsConfigQuery,
  useUpdateTabsConfigMutation,
} = tabsConfigApi;
