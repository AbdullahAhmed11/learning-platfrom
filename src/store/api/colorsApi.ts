import { baseApi } from './baseApi';

export interface ThemeColors {
  id: string;
  mainColor: string;
  secondColor: string;
  textMainColor: string;
  textSecondColor: string;
  sidebarBg: string;
  sidebarText: string;
  logo: string;
  logoText: string;
  logoTextColor: string;
  createdAt: string;
  updatedAt: string;
}

export interface ColorsResponse {
  success: boolean;
  data: ThemeColors;
  message: string;
}

export interface UpdateColorsRequest {
  mainColor?: string;
  secondColor?: string;
  textMainColor?: string;
  textSecondColor?: string;
  sidebarBg?: string;
  sidebarText?: string;
  logo?: string | File;
  logoText?: string;
  logoTextColor?: string;
}

export const colorsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getColors: builder.query<ThemeColors, void>({
      query: () => '/colors',
      transformResponse: (response: ColorsResponse) => response.data,
      providesTags: ['Color'],
    }),
    updateColors: builder.mutation<ThemeColors, UpdateColorsRequest>({
      query: (data) => {
        const formData = new FormData();
        
        if (data.mainColor) formData.append('mainColor', data.mainColor);
        if (data.secondColor) formData.append('secondColor', data.secondColor);
        if (data.textMainColor) formData.append('textMainColor', data.textMainColor);
        if (data.textSecondColor) formData.append('textSecondColor', data.textSecondColor);
        if (data.sidebarBg) formData.append('sidebarBg', data.sidebarBg);
        if (data.sidebarText) formData.append('sidebarText', data.sidebarText);
        if (data.logoText !== undefined) formData.append('logoText', data.logoText);
        if (data.logoTextColor) formData.append('logoTextColor', data.logoTextColor);
        
        // Handle logo: either File object or URL string
        if (data.logo) {
          if (data.logo instanceof File) {
            formData.append('logo', data.logo);
          } else if (typeof data.logo === 'string' && data.logo.trim() !== '') {
            formData.append('logo', data.logo);
          }
        }
        
        return {
          url: '/colors',
          method: 'PUT',
          body: formData,
          extra: { skipContentType: true }, // Skip Content-Type for formData
        };
      },
      transformResponse: (response: ColorsResponse) => response.data,
      invalidatesTags: ['Color'],
    }),
  }),
});

export const {
  useGetColorsQuery,
  useUpdateColorsMutation,
} = colorsApi;

