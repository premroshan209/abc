import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = '/api/bookings';
const PAYMENT_URL = '/api/payment';

// Create booking
export const createBooking = createAsyncThunk('bookings/create', async (bookingData, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.post(API_URL, bookingData, config);
    toast.success('Booking created successfully');
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Booking failed');
    return rejectWithValue(error.response?.data?.message || 'Booking failed');
  }
});

// Get user bookings
export const getUserBookings = createAsyncThunk('bookings/getUserBookings', async (_, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.get(`${API_URL}/my-bookings`, config);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch bookings');
  }
});

// Get booking by ID
export const getBookingById = createAsyncThunk('bookings/getById', async (id, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.get(`${API_URL}/${id}`, config);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch booking');
  }
});

// Cancel booking
export const cancelBooking = createAsyncThunk('bookings/cancel', async (id, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.put(`${API_URL}/${id}/cancel`, {}, config);
    toast.success('Booking cancelled successfully');
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Cancellation failed');
    return rejectWithValue(error.response?.data?.message || 'Cancellation failed');
  }
});

// Create payment order
export const createPaymentOrder = createAsyncThunk('bookings/createPaymentOrder', async (bookingId, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.post(`${PAYMENT_URL}/create-order`, { bookingId }, config);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Payment order creation failed');
  }
});

// Verify payment
export const verifyPayment = createAsyncThunk('bookings/verifyPayment', async (paymentData, { getState, rejectWithValue }) => {
  try {
    const { auth } = getState();
    const config = {
      headers: { Authorization: `Bearer ${auth.token}` }
    };
    const response = await axios.post(`${PAYMENT_URL}/verify-payment`, paymentData, config);
    toast.success('Payment successful');
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || 'Payment verification failed');
    return rejectWithValue(error.response?.data?.message || 'Payment verification failed');
  }
});

const bookingSlice = createSlice({
  name: 'bookings',
  initialState: {
    bookings: [],
    currentBooking: null,
    paymentOrder: null,
    loading: false,
    error: null
  },
  reducers: {
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    clearPaymentOrder: (state) => {
      state.paymentOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Create booking
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBooking = action.payload;
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get user bookings
      .addCase(getUserBookings.fulfilled, (state, action) => {
        state.bookings = action.payload;
      })
      // Get booking by ID
      .addCase(getBookingById.fulfilled, (state, action) => {
        state.currentBooking = action.payload;
      })
      // Cancel booking
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.bookings = state.bookings.map(booking =>
          booking._id === action.payload._id ? action.payload : booking
        );
        if (state.currentBooking && state.currentBooking._id === action.payload._id) {
          state.currentBooking = action.payload;
        }
      })
      // Create payment order
      .addCase(createPaymentOrder.fulfilled, (state, action) => {
        state.paymentOrder = action.payload;
      })
      // Verify payment
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.currentBooking = action.payload.booking;
        state.paymentOrder = null;
      });
  }
});

export const { clearCurrentBooking, clearPaymentOrder, clearError } = bookingSlice.actions;
export default bookingSlice.reducer;
