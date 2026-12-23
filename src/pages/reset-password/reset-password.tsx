import { resetPasswordApi } from '@api';
import { Preloader } from '@ui';
import { ResetPasswordUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

export const ResetPassword = (): React.JSX.Element => {
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    if (isLoading || !password || !token.trim()) return;

    setError(null);
    setIsLoading(true);

    void resetPasswordApi({
      password,
      token: token.trim(),
    })
      .then(() => {
        localStorage.removeItem('resetPassword');
        void navigate('/login', { replace: true });
      })
      .catch((err: Error) => {
        setError(err);
        setIsLoading(false);
      });
  };

  if (localStorage.getItem('resetPassword') !== 'true') {
    return <Navigate to="/forgot-password" replace />;
  }

  if (isLoading) {
    return <Preloader />;
  }

  return (
    <ResetPasswordUI
      errorText={error?.message}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
