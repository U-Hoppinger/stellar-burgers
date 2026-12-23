import { OrderInfoUI, Preloader } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { selectIngredients } from '../../services/slices/ingredientsSlice';
import {
  clearOrderInfo,
  fetchOrderByNumber,
  selectOrderInfo,
  selectOrderInfoError,
  selectOrderInfoLoading,
} from '../../services/slices/orderInfoSlice';
import { useDispatch, useSelector } from '../../services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { number } = useParams<{ number: string }>();

  const orderNumber = Number(number);

  const ingredients = useSelector(selectIngredients);
  const orderData = useSelector(selectOrderInfo);
  const isLoading = useSelector(selectOrderInfoLoading);
  const error = useSelector(selectOrderInfoError);

  useEffect(() => {
    if (!Number.isSafeInteger(orderNumber) || orderNumber <= 0) {
      return;
    }

    const request = dispatch(fetchOrderByNumber(orderNumber));

    return (): void => {
      request.abort();
      dispatch(clearOrderInfo());
    };
  }, [dispatch, orderNumber]);

  const orderInfo = useMemo(() => {
    if (!orderData || orderData.number !== orderNumber || !ingredients.length) {
      return null;
    }

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);

          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients, orderNumber]);

  if (!Number.isSafeInteger(orderNumber) || orderNumber <= 0) {
    return <p className="text text_type_main-medium">Некорректный номер заказа</p>;
  }

  if (error) {
    return (
      <p className="text text_type_main-medium">
        Не удалось загрузить информацию о заказе: {error}
      </p>
    );
  }

  if (isLoading || !orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
