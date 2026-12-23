import { createSelector } from '@reduxjs/toolkit';
import { OrderCardUI } from '@ui';
import { memo, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { selectIngredients } from '../../services/slices/ingredientsSlice';
import { useSelector } from '../../services/store';

import type { OrderCardProps } from './type';
import type { TIngredient } from '@utils-types';

const maxIngredients = 6;

const selectIngredientsMap = createSelector(
  [selectIngredients],
  (ingredients) => new Map(ingredients.map((ingredient) => [ingredient._id, ingredient]))
);

export const OrderCard = memo(function OrderCard({
  order,
}: OrderCardProps): React.JSX.Element | null {
  const location = useLocation();

  const ingredientsMap = useSelector(selectIngredientsMap);

  const orderInfo = useMemo(() => {
    if (!ingredientsMap.size) return null;

    const ingredientsInfo = order.ingredients
      .map((id) => ingredientsMap.get(id))
      .filter((ingredient): ingredient is TIngredient => ingredient !== undefined);

    const total = ingredientsInfo.reduce((acc, item) => acc + item.price, 0);

    const ingredientsToShow = ingredientsInfo.slice(0, maxIngredients);

    const remains = Math.max(ingredientsInfo.length - maxIngredients, 0);

    const date = new Date(order.createdAt);

    return {
      ...order,
      ingredientsInfo,
      ingredientsToShow,
      remains,
      total,
      date,
    };
  }, [order, ingredientsMap]);

  if (!orderInfo) return null;

  return (
    <OrderCardUI
      orderInfo={orderInfo}
      maxIngredients={maxIngredients}
      locationState={{ background: location }}
    />
  );
});
