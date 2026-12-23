import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getOrderByNumberApi } from '../../utils/burger-api';

import type { TOrder } from '@utils-types';

type TOrderInfoState = {
  order: TOrder | null;
  isLoading: boolean;
  error: string | null;
  currentRequestId: string | null;
};

const initialState: TOrderInfoState = {
  order: null,
  isLoading: false,
  error: null,
  currentRequestId: null,
};

export const fetchOrderByNumber = createAsyncThunk<TOrder, number>(
  'orderInfo/fetchOrderByNumber',
  async (number) => {
    const response = await getOrderByNumberApi(number);

    if (!response.success || !response.orders?.length) {
      throw new Error('Заказ не найден');
    }

    return response.orders[0];
  }
);

const orderInfoSlice = createSlice({
  name: 'orderInfo',
  initialState,
  reducers: {
    clearOrderInfo: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.order = null;
        state.currentRequestId = action.meta.requestId;
      })

      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.order = action.payload;
        state.currentRequestId = null;
      })

      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (state.currentRequestId !== action.meta.requestId) return;

        state.isLoading = false;
        state.order = null;
        state.currentRequestId = null;
        state.error = action.error.message ?? 'Не удалось загрузить информацию о заказе';
      });
  },
  selectors: {
    selectOrderInfo: (state) => state.order,
    selectOrderInfoLoading: (state) => state.isLoading,
    selectOrderInfoError: (state) => state.error,
  },
});

export const { clearOrderInfo } = orderInfoSlice.actions;

export const { selectOrderInfo, selectOrderInfoLoading, selectOrderInfoError } =
  orderInfoSlice.selectors;

export default orderInfoSlice.reducer;
