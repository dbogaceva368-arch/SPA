import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DESCRIPTION_MAX, TITLE_MAX, validateLogin, validateTask } from './validation';

describe('validateTask', () => {
  it('пустой заголовок и пробелы не допускаются', () => {
    assert.equal(validateTask({ title: '', description: '' }).title, 'Введите заголовок');
    assert.equal(validateTask({ title: '   ', description: '' }).title, 'Введите заголовок');
  });

  it('слишком длинные заголовок и описание', () => {
    assert.ok(validateTask({ title: 'a'.repeat(TITLE_MAX + 1), description: '' }).title);
    assert.ok(validateTask({ title: 'ok', description: 'a'.repeat(DESCRIPTION_MAX + 1) }).description);
  });

  it('описание необязательно', () => {
    assert.deepEqual(validateTask({ title: 'Задача', description: '' }), {});
  });
});

describe('validateLogin', () => {
  it('проверяет формат email и наличие пароля', () => {
    assert.equal(validateLogin({ email: '', password: '' }).email, 'Введите email');
    assert.equal(validateLogin({ email: 'abc', password: 'x' }).email, 'Некорректный email');
    assert.equal(validateLogin({ email: 'a@b.ru', password: '' }).password, 'Введите пароль');
    assert.deepEqual(validateLogin({ email: 'a@b.ru', password: 'x' }), {});
  });
});
