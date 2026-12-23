import { BurgerConstructorUI } from '@ui';

import {
  selectConstructorItems,
  selectConstructorPrice,
} from '../../services/slices/constructorSlice';
import { useSelector } from '../../services/store';

import type { TOrder } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element => {
  const constructorItems = useSelector(selectConstructorItems);
  const price = useSelector(selectConstructorPrice);

  const orderRequest = false;
  const orderModalData: TOrder | null = null;

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest) return;
    // TODO: Подключить оформление заказа
  };

  const closeOrderModal = (): void => {
    // TODO: Подключить закрытие модального окна заказа
  };

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};
