import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { Preloader } from '@ui';
import { clsx } from 'clsx';
import { useEffect } from 'react';
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import {
  fetchIngredients,
  selectIngredients,
  selectIngredientsError,
  selectIngredientsLoading,
} from '../../services/slices/ingredientsSlice';
import {
  checkUserAuth,
  selectIsAuthenticated,
  selectIsAuthChecked,
} from '../../services/slices/userSlice';
import { useDispatch, useSelector } from '../../services/store';

import type { Location } from 'react-router-dom';

import '../../index.css';

import styles from './app.module.css';

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();

  useEffect(() => {
    void dispatch(fetchIngredients());
    void dispatch(checkUserAuth());
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <RouteComponent />
    </div>
  );
};

export default App;

const IngredientsLayout = (): React.JSX.Element => {
  const ingredients = useSelector(selectIngredients);
  const isLoading = useSelector(selectIngredientsLoading);
  const error = useSelector(selectIngredientsError);

  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return (
      <p className={clsx(styles.message, 'text text_type_main-medium')}>
        Не удалось загрузить ингредиенты: {error}
      </p>
    );
  }

  if (!ingredients.length) {
    return (
      <p className={clsx(styles.message, 'text text_type_main-medium')}>
        Нет ингредиентов
      </p>
    );
  }

  return <Outlet />;
};

const ProtectedRoute = (): React.JSX.Element => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAuthChecked = useSelector(selectIsAuthChecked);

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

const GuestRoute = (): React.JSX.Element => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAuthChecked = useSelector(selectIsAuthChecked);

  const state = location.state as {
    from?: Location;
  } | null;

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (isAuthenticated) {
    const from = state?.from;

    return (
      <Navigate
        to={
          from
            ? {
                pathname: from.pathname,
                search: from.search,
                hash: from.hash,
              }
            : '/'
        }
        replace
      />
    );
  }

  return <Outlet />;
};

const IngredientPage = (): React.JSX.Element => (
  <main className={styles.detailPageWrap}>
    <h1 className={clsx(styles.detailHeader, 'text text_type_main-large')}>
      Детали ингредиента
    </h1>
    <IngredientDetails />
  </main>
);

const OrderPage = (): React.JSX.Element => {
  const { number } = useParams();

  return (
    <main className={styles.detailPageWrap}>
      <h1 className={clsx(styles.detailHeader, 'text text_type_digits-default')}>
        #{number}
      </h1>
      <OrderInfo />
    </main>
  );
};

const OrderModal = ({ onClose }: { onClose: () => void }): React.JSX.Element => {
  const { number } = useParams();

  return (
    <Modal title={`#${number}`} onClose={onClose}>
      <OrderInfo />
    </Modal>
  );
};

const RouteComponent = (): React.JSX.Element => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = location.state as {
    background?: Location;
  } | null;

  const background = state?.background;

  const handleModalClose = (): void => {
    void navigate(-1);
  };

  return (
    <>
      <Routes location={background ?? location}>
        <Route element={<IngredientsLayout />}>
          <Route path="/" element={<ConstructorPage />} />
          <Route path="/feed" element={<Feed />} />

          <Route path="/ingredients/:id" element={<IngredientPage />} />

          <Route path="/feed/:number" element={<OrderPage />} />
        </Route>

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />

          <Route element={<IngredientsLayout />}>
            <Route path="/profile/orders" element={<ProfileOrders />} />
            <Route path="/profile/orders/:number" element={<OrderPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound404 />} />
      </Routes>

      {background && (
        <Routes>
          <Route element={<IngredientsLayout />}>
            <Route
              path="/ingredients/:id"
              element={
                <Modal title="Детали ингредиента" onClose={handleModalClose}>
                  <IngredientDetails />
                </Modal>
              }
            />

            <Route
              path="/feed/:number"
              element={<OrderModal onClose={handleModalClose} />}
            />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<IngredientsLayout />}>
              <Route
                path="/profile/orders/:number"
                element={<OrderModal onClose={handleModalClose} />}
              />
            </Route>
          </Route>
        </Routes>
      )}
    </>
  );
};
