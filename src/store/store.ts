import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi';

// Import API slices to ensure they're registered
import './api/authApi';
import './api/usersApi';
import './api/countriesApi';
import './api/citiesApi';
import './api/educationalStagesApi';
import './api/educationalMaterialsApi';
import './api/qualityOfEducationsApi';
import './api/colorsApi';
import './api/questionsApi';
import './api/examPurchasesApi';
import './api/examBuildsApi';
import './api/examBuildRequestsApi';
import './api/plansApi';
import './api/planPurchasesApi';
import './api/tabsConfigApi';
import './api/newsApi';
import './api/commonExamMistakesApi';
import './api/referralUsesApi';
import './api/challengesApi';
import './api/paymentWalletsApi';
import './api/chaptersApi';

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Disable serializable check for RTK Query
      serializableCheck: {
        ignoredActions: [
          // Ignore these action types
          'api/executeQuery/pending',
          'api/executeQuery/fulfilled',
          'api/executeQuery/rejected',
        ],
      },
    }).concat(baseApi.middleware),
  // Enable Redux DevTools in development
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

