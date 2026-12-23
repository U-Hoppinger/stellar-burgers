import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getFeedsApi } from '../../utils/burger-api';

import type { PayloadAction } from '@reduxjs/toolkit';
import type { TFeedState, TOrdersData } from '@utils-types';

const initialState: TFeedState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null,
};

export const fetchFeeds = createAsyncThunk<
  TOrdersData,
  void,
  {
    state: { feed: TFeedState };
  }
>(
  'feed/fetchFeeds',
  async () => {
    const response = await getFeedsApi();

    return {
      orders: response.orders,
      total: response.total,
      totalToday: response.totalToday,
    };
  },
  {
    condition: (_, { getState }) => {
      const { isLoading } = getState().feed;

      return !isLoading;
    },
  }
);

const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {
    updateFeed: (state, action: PayloadAction<TOrdersData>) => {
      state.orders = action.payload.orders;
      state.total = action.payload.total;
      state.totalToday = action.payload.totalToday;
      state.error = null;
    },

    clearFeedError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })

      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })

      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить ленту заказов';
      });
  },
  selectors: {
    selectFeedOrders: (state) => state.orders,
    selectFeedTotal: (state) => state.total,
    selectFeedTotalToday: (state) => state.totalToday,
    selectFeedLoading: (state) => state.isLoading,
    selectFeedError: (state) => state.error,
  },
});

export const { updateFeed, clearFeedError } = feedSlice.actions;

export const {
  selectFeedOrders,
  selectFeedTotal,
  selectFeedTotalToday,
  selectFeedLoading,
  selectFeedError,
} = feedSlice.selectors;

export default feedSlice.reducer;
