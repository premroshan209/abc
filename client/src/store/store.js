import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import tripSlice from './slices/tripSlice';
import bookingSlice from './slices/bookingSlice';

const store = configureStore({
  reducer: {
    auth: authSlice,
    trips: tripSlice,
    bookings: bookingSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export default store;
