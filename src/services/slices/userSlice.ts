import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';

import {
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  updateUserApi,
} from '../../utils/burger-api';
import { deleteCookie, getCookie, setCookie } from '../../utils/cookie';

import type { TLoginData, TRegisterData } from '../../utils/burger-api';
import type { TUser } from '@utils-types';

type TUserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isLoading: boolean;
  error: string | null;
};

const initialState: TUserState = {
  user: null,
  isAuthChecked: false,
  isLoading: false,
  error: null,
};

const saveTokens = (accessToken: string, refreshTokenValue: string): void => {
  setCookie('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshTokenValue);
};

const clearTokens = (): void => {
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
};

export const registerUser = createAsyncThunk<TUser, TRegisterData>(
  'user/register',
  async (data) => {
    const response = await registerUserApi(data);

    saveTokens(response.accessToken, response.refreshToken);

    return response.user;
  }
);

export const loginUser = createAsyncThunk<TUser, TLoginData>(
  'user/login',
  async (data) => {
    const response = await loginUserApi(data);

    saveTokens(response.accessToken, response.refreshToken);

    return response.user;
  }
);

export const checkUserAuth = createAsyncThunk<
  TUser | null,
  void,
  {
    state: { user: TUserState };
  }
>(
  'user/checkAuth',
  async () => {
    const accessToken = getCookie('accessToken');
    const storedRefreshToken = localStorage.getItem('refreshToken');

    if (!accessToken && !storedRefreshToken) {
      return null;
    }

    if (!accessToken && storedRefreshToken) {
      await refreshToken();
    }

    const response = await getUserApi();

    if (!response.success) {
      throw new Error('Не удалось получить данные пользователя');
    }

    return response.user;
  },
  {
    condition: (_, { getState }) => {
      const { isLoading, isAuthChecked } = getState().user;

      return !isLoading && !isAuthChecked;
    },
  }
);

export const updateUser = createAsyncThunk<TUser, Partial<TRegisterData>>(
  'user/update',
  async (data) => {
    const response = await updateUserApi(data);

    if (!response.success) {
      throw new Error('Не удалось обновить данные пользователя');
    }

    return response.user;
  }
);

export const logoutUser = createAsyncThunk<void, void>('user/logout', async () => {
  try {
    await logoutApi();
  } finally {
    clearTokens();
  }
});

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthChecked = true;
        state.isLoading = false;
      })

      .addCase(checkUserAuth.rejected, (state, action) => {
        state.user = null;
        state.isAuthChecked = true;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка проверки авторизации';
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthChecked = true;
        state.isLoading = false;
        state.error = null;
      })

      .addCase(logoutUser.rejected, (state, action) => {
        state.user = null;
        state.isAuthChecked = true;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка выхода из аккаунта';
      })

      .addMatcher(
        isAnyOf(
          registerUser.pending,
          loginUser.pending,
          checkUserAuth.pending,
          updateUser.pending,
          logoutUser.pending
        ),
        (state) => {
          state.isLoading = true;
          state.error = null;
        }
      )

      .addMatcher(
        isAnyOf(registerUser.fulfilled, loginUser.fulfilled, updateUser.fulfilled),
        (state, action) => {
          state.user = action.payload;
          state.isAuthChecked = true;
          state.isLoading = false;
          state.error = null;
        }
      )

      .addMatcher(
        isAnyOf(registerUser.rejected, loginUser.rejected, updateUser.rejected),
        (state, action) => {
          state.isLoading = false;
          state.error = action.error.message ?? 'Ошибка выполнения запроса';
        }
      );
  },
  selectors: {
    selectUser: (state) => state.user,
    selectIsAuthenticated: (state) => Boolean(state.user),
    selectIsAuthChecked: (state) => state.isAuthChecked,
    selectUserLoading: (state) => state.isLoading,
    selectUserError: (state) => state.error,
  },
});

export const { clearUserError } = userSlice.actions;

export const {
  selectUser,
  selectIsAuthenticated,
  selectIsAuthChecked,
  selectUserLoading,
  selectUserError,
} = userSlice.selectors;

export default userSlice.reducer;
