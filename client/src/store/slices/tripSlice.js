import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = '/api/trips';

// Search trips
export const searchTrips = createAsyncThunk('trips/search', async (searchParams, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/search`, { params: searchParams });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Search failed');
  }
});

// Get trip by ID
export const getTripById = createAsyncThunk('trips/getById', async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch trip');
  }
});

// Get popular destinations
export const getPopularDestinations = createAsyncThunk('trips/popular', async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(`${API_URL}/destinations/popular`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch destinations');
  }
});

const tripSlice = createSlice({
  name: 'trips',
  initialState: {
    searchResults: [],
    selectedTrip: null,
    popularDestinations: [],
    loading: false,
    error: null,
    searchParams: {}
  },
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearSelectedTrip: (state) => {
      state.selectedTrip = null;
    },
    setSearchParams: (state, action) => {
      state.searchParams = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Search trips
      .addCase(searchTrips.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchTrips.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchTrips.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      // Get trip by ID
      .addCase(getTripById.pending, (state) => {
        state.loading = true;
      })
      .addCase(getTripById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTrip = action.payload;
      })
      .addCase(getTripById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get popular destinations
      .addCase(getPopularDestinations.fulfilled, (state, action) => {
        state.popularDestinations = action.payload;
      });
  }
});

export const { clearSearchResults, clearSelectedTrip, setSearchParams, clearError } = tripSlice.actions;
export default tripSlice.reducer;
