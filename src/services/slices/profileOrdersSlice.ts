import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getOrdersApi } from '../../utils/burger-api';
import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type TProfileOrdersState = {
  orders: TOrder[];
  isLoading: boolean;
  error: string | null;
  currentRequestId: string | null;
};

const initialState: TProfileOrdersState = {
  orders: [],
  isLoading: false,
  error: null,
  currentRequestId: null,
};

export const fetchProfileOrders = createAsyncThunk<
  TOrder[],
  void,
  {
    state: { profileOrders: TProfileOrdersState };
  }
>(
  'profileOrders/fetchProfileOrders',
  async () => {
    const orders = await getOrdersApi();

    return [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },
  {
    condition: (_, { getState }) => {
      const { isLoading } = getState().profileOrders;

      return !isLoading;
    },
  }
);

const profileOrdersSlice = createSlice({
  name: 'profileOrders',
  initialState,
  reducers: {
    clearProfileOrders: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfileOrders.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.currentRequestId = action.meta.requestId;
      })

      .addCase(fetchProfileOrders.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.orders = action.payload;
        state.currentRequestId = null;
      })

      .addCase(fetchProfileOrders.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.currentRequestId = null;
        state.error = action.error.message ?? 'Не удалось загрузить историю заказов';
      })

      .addCase(logoutUser.pending, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(logoutUser.rejected, () => initialState);
  },
  selectors: {
    selectProfileOrders: (state) => state.orders,
    selectProfileOrdersLoading: (state) => state.isLoading,
    selectProfileOrdersError: (state) => state.error,
  },
});

export const { clearProfileOrders } = profileOrdersSlice.actions;

export const {
  selectProfileOrders,
  selectProfileOrdersLoading,
  selectProfileOrdersError,
} = profileOrdersSlice.selectors;

export default profileOrdersSlice.reducer;
