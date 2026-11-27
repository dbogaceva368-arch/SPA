// Проверка отрисовки компонентов (серверный рендер в строку)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderToString } from 'react-dom/server';
import ConfirmModal from './ConfirmModal';
import Loader from './Loader';
import TaskFilters from './TaskFilters';
import TaskForm from './TaskForm';

describe('компоненты', () => {
  it('Loader показывает подпись и имеет role=status', () => {
    const html = renderToString(<Loader label="Загружаем задачи…" />);
    assert.ok(html.includes('Загружаем задачи…'));
    assert.ok(html.includes('role="status"'));
  });

  it('ConfirmModal: закрыт - ничего не выводит, открыт - диалог с кнопками', () => {
    const props = { title: 'Удалить задачу?', message: 'Без восстановления', onConfirm: () => {}, onCancel: () => {} };
    assert.equal(renderToString(<ConfirmModal open={false} {...props} />), '');
    const html = renderToString(<ConfirmModal open confirmLabel="Удалить" {...props} />);
    assert.ok(html.includes('role="dialog"'));
    assert.ok(html.includes('Удалить задачу?'));
    assert.ok(html.includes('Отмена'));
  });

  it('TaskForm: чекбокс «Выполнена» только при редактировании', () => {
    const base = { submitLabel: 'Сохранить', submitting: false, onSubmit: () => {} };
    assert.ok(!renderToString(<TaskForm {...base} />).includes('Выполнена'));
    const html = renderToString(<TaskForm {...base} showCompleted initial={{ title: 'Купить хлеб', completed: true }} />);
    assert.ok(html.includes('Выполнена'));
    assert.ok(html.includes('Купить хлеб'));
  });

  it('TaskFilters выводит счётчики для каждого фильтра', () => {
    const html = renderToString(
      <TaskFilters search="" filter="active" counts={{ all: 5, active: 3, completed: 2 }} onSearch={() => {}} onFilter={() => {}} />,
    );
    assert.ok(html.includes('Все (5)'));
    assert.ok(html.includes('Невыполненные (3)'));
    assert.ok(html.includes('Выполненные (2)'));
  });
});
