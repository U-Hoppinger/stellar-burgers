import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import {
  fetchProfileOrders,
  selectProfileOrders,
  selectProfileOrdersError,
  selectProfileOrdersLoading,
} from '../../services/slices/profileOrdersSlice';
import { useDispatch, useSelector } from '../../services/store';

const ORDERS_UPDATE_INTERVAL = 5000;

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const orders = useSelector(selectProfileOrders);
  const isLoading = useSelector(selectProfileOrdersLoading);
  const error = useSelector(selectProfileOrdersError);

  useEffect(() => {
    const loadOrders = (): void => {
      if (document.visibilityState === 'visible') {
        void dispatch(fetchProfileOrders());
      }
    };

    loadOrders();

    const intervalId = window.setInterval(loadOrders, ORDERS_UPDATE_INTERVAL);

    document.addEventListener('visibilitychange', loadOrders);

    return (): void => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', loadOrders);
    };
  }, [dispatch]);

  if (isLoading && !orders.length) {
    return <Preloader />;
  }

  return (
    <>
      <ProfileOrdersUI orders={orders} />

      {error && (
        <p className="text text_type_main-default text_color_error" role="alert">
          {error}
        </p>
      )}
    </>
  );
};
