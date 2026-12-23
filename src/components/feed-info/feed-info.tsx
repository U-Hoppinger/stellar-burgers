import { FeedInfoUI } from '@ui';
import { useMemo } from 'react';

import { useSelector } from '../../services/store';

import type { TOrder } from '@utils-types';

const getOrders = (orders: TOrder[], status: string): number[] =>
  orders
    .filter((item) => item.status === status)
    .map((item) => item.number)
    .slice(0, 20);

export const FeedInfo = (): React.JSX.Element => {
  const feed = useSelector((state) => state.feed);

  const readyOrders = useMemo(() => getOrders(feed.orders, 'done'), [feed.orders]);

  const pendingOrders = useMemo(() => getOrders(feed.orders, 'pending'), [feed.orders]);

  return (
    <FeedInfoUI readyOrders={readyOrders} pendingOrders={pendingOrders} feed={feed} />
  );
};
