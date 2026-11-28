## ADDED Requirements

### Requirement: Path-aware validation and presentation errors
Пример skill SHALL показывать проверку недоверенного API ответа перед mapping и использование appErrors в чистом presenter. AppError paths MUST сохраняться явно без скрытого wire-to-form переименования.

#### Scenario: Invalid response retains field path
- **WHEN** response validator отклоняет поле пользователя или элемент коллекции
- **THEN** error action/state сохраняет AppError path, запрос не считается business success и последующая success-навигация не выполняется

#### Scenario: Present errors by field or form
- **WHEN** ошибки содержат точные пути, дочерние пути, строковый индекс массива и form-level []
- **THEN** пример различает exact/prefix, выбирает нужное сообщение и явно обрабатывает отсутствие совпадения
- **AND** reducer tests остаются чистыми state/action→state/effects с фабриками, app/browser checks проверяют исполнение отдельно
