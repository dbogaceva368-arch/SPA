// Валидация форм на стороне клиента

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 500;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export function validateTask(values: {
  title: string;
  description: string;
}): FieldErrors<'title' | 'description'> {
  const errors: FieldErrors<'title' | 'description'> = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Введите заголовок';
  else if (title.length > TITLE_MAX) errors.title = `Не более ${TITLE_MAX} символов`;
  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Не более ${DESCRIPTION_MAX} символов`;
  }
  return errors;
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function validateLogin(values: {
  email: string;
  password: string;
}): FieldErrors<'email' | 'password'> {
  const errors: FieldErrors<'email' | 'password'> = {};
  if (!values.email.trim()) errors.email = 'Введите email';
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Некорректный email';
  if (!values.password) errors.password = 'Введите пароль';
  return errors;
}
