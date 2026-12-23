import { Preloader } from '@ui';
import { ProfileUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';

import {
  clearUserError,
  selectUser,
  selectUserError,
  selectUserLoading,
  updateUser,
} from '../../services/slices/userSlice';
import { useDispatch, useSelector } from '../../services/store';

import type { TRegisterData } from '../../utils/burger-api';

export const Profile = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const user = useSelector(selectUser);
  const isLoading = useSelector(selectUserLoading);
  const error = useSelector(selectUserError);

  const [formValue, setFormValue] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
  });

  useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setFormValue({
        name: user.name,
        email: user.email,
        password: '',
      });
    }
  }, [user]);

  const isFormChanged =
    formValue.name !== user?.name ||
    formValue.email !== user?.email ||
    formValue.password.length > 0;

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();

    if (!user || isLoading || !isFormChanged) return;

    const updatedData: Partial<TRegisterData> = {};

    if (formValue.name.trim() !== user.name) {
      updatedData.name = formValue.name.trim();
    }

    if (formValue.email.trim() !== user.email) {
      updatedData.email = formValue.email.trim();
    }

    if (formValue.password) {
      updatedData.password = formValue.password;
    }

    if (Object.keys(updatedData).length === 0) {
      setFormValue({
        name: user.name,
        email: user.email,
        password: '',
      });

      return;
    }

    void dispatch(updateUser(updatedData));
  };

  const handleCancel = (e: SyntheticEvent): void => {
    e.preventDefault();

    if (!user) return;

    setFormValue({
      name: user.name,
      email: user.email,
      password: '',
    });

    dispatch(clearUserError());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;

    setFormValue((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  if (!user || isLoading) {
    return <Preloader />;
  }

  return (
    <>
      <ProfileUI
        formValue={formValue}
        isFormChanged={isFormChanged}
        handleCancel={handleCancel}
        handleSubmit={handleSubmit}
        handleInputChange={handleInputChange}
      />

      {error && (
        <p className="text text_type_main-default text_color_error" role="alert">
          {error}
        </p>
      )}
    </>
  );
};
