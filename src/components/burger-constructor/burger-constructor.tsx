import { BurgerConstructorUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  clearConstructor,
  selectConstructorItems,
  selectConstructorPrice,
} from '../../services/slices/constructorSlice';
import {
  clearOrder,
  createOrder,
  selectOrderError,
  selectOrderModalData,
  selectOrderRequest,
} from '../../services/slices/orderSlice';
import {
  selectIsAuthenticated,
  selectIsAuthChecked,
} from '../../services/slices/userSlice';
import { useDispatch, useSelector } from '../../services/store';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const constructorItems = useSelector(selectConstructorItems);
  const price = useSelector(selectConstructorPrice);

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAuthChecked = useSelector(selectIsAuthChecked);

  const orderRequest = useSelector(selectOrderRequest);
  const orderModalData = useSelector(selectOrderModalData);
  const orderError = useSelector(selectOrderError);

  const onOrderClick = (): void => {
    if (!isAuthChecked || orderRequest) return;

    if (!isAuthenticated) {
      void navigate('/login', {
        state: { from: location },
      });

      return;
    }

    const { bun, ingredients } = constructorItems;

    if (!bun) return;

    const ingredientIds = [
      bun._id,
      ...ingredients.map((ingredient) => ingredient._id),
      bun._id,
    ];

    void dispatch(createOrder(ingredientIds)).then((result) => {
      if (createOrder.fulfilled.match(result)) {
        dispatch(clearConstructor());
      }
    });
  };

  const closeOrderModal = (): void => {
    dispatch(clearOrder());
  };

  return (
    <>
      <BurgerConstructorUI
        price={price}
        orderRequest={orderRequest}
        constructorItems={constructorItems}
        orderModalData={orderModalData}
        onOrderClick={onOrderClick}
        closeOrderModal={closeOrderModal}
      />

      {orderError && (
        <p className="text text_type_main-default text_color_error" role="alert">
          {orderError}
        </p>
      )}
    </>
  );
};
