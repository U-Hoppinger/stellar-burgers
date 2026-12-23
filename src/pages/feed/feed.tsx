import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import {
  fetchFeeds,
  selectFeedError,
  selectFeedLoading,
  selectFeedOrders,
} from '../../services/slices/feedSlice';
import { useDispatch, useSelector } from '../../services/store';

const FEED_UPDATE_INTERVAL = 5000;

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const orders = useSelector(selectFeedOrders);
  const isLoading = useSelector(selectFeedLoading);
  const error = useSelector(selectFeedError);

  useEffect(() => {
    const loadFeeds = (): void => {
      if (document.visibilityState === 'visible') {
        void dispatch(fetchFeeds());
      }
    };

    loadFeeds();

    const intervalId = window.setInterval(loadFeeds, FEED_UPDATE_INTERVAL);

    document.addEventListener('visibilitychange', loadFeeds);

    return (): void => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', loadFeeds);
    };
  }, [dispatch]);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };

  if (isLoading && !orders.length) {
    return <Preloader />;
  }

  if (error && !orders.length) {
    return (
      <div>
        <p className="text text_type_main-medium">Не удалось загрузить ленту заказов</p>
        <button type="button" onClick={handleGetFeeds}>
          Повторить попытку
        </button>
      </div>
    );
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
