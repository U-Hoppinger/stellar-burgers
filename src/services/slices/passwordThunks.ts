import { forgotPasswordApi, resetPasswordApi } from '@api';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const forgotPassword = createAsyncThunk(
  'user/forgotPassword',
  async (email: string) => {
    return await forgotPasswordApi({ email });
  }
);

export const resetPassword = createAsyncThunk(
  'user/resetPassword',
  async (data: { password: string; token: string }) => {
    return await resetPasswordApi(data);
  }
);
