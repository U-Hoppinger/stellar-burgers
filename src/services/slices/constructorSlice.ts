import { createSlice, nanoid } from '@reduxjs/toolkit';

import type { PayloadAction } from '@reduxjs/toolkit';
import type {
  TConstructorIngredient,
  TConstructorState,
  TIngredient,
} from '@utils-types';

const initialState: TConstructorState = {
  bun: null,
  ingredients: [],
};

const constructorSlice = createSlice({
  name: 'burgerConstructor',
  initialState,
  reducers: {
    addIngredient: {
      reducer: (state, action: PayloadAction<TConstructorIngredient>) => {
        if (action.payload.type === 'bun') {
          state.bun = action.payload;
        } else {
          state.ingredients.push(action.payload);
        }
      },
      prepare: (ingredient: TIngredient) => ({
        payload: {
          ...ingredient,
          id: nanoid(),
        },
      }),
    },

    removeIngredient: (state, action: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter(
        (ingredient) => ingredient.id !== action.payload
      );
    },

    moveIngredient: (
      state,
      action: PayloadAction<{
        from: number;
        to: number;
      }>
    ) => {
      const { from, to } = action.payload;

      if (
        from < 0 ||
        to < 0 ||
        from >= state.ingredients.length ||
        to >= state.ingredients.length ||
        from === to
      ) {
        return;
      }

      const [ingredient] = state.ingredients.splice(from, 1);

      state.ingredients.splice(to, 0, ingredient);
    },

    clearConstructor: () => initialState,
  },

  selectors: {
    selectConstructorItems: (state) => state,

    selectConstructorBun: (state) => state.bun,

    selectConstructorIngredients: (state) => state.ingredients,

    selectConstructorPrice: (state) => {
      const bunPrice = state.bun ? state.bun.price * 2 : 0;

      const ingredientsPrice = state.ingredients.reduce(
        (total, ingredient) => total + ingredient.price,
        0
      );

      return bunPrice + ingredientsPrice;
    },
  },
});

export const { addIngredient, removeIngredient, moveIngredient, clearConstructor } =
  constructorSlice.actions;

export const {
  selectConstructorItems,
  selectConstructorBun,
  selectConstructorIngredients,
  selectConstructorPrice,
} = constructorSlice.selectors;

export default constructorSlice.reducer;
