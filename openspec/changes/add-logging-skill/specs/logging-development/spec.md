# Spec Delta

## Purpose

Обеспечить полезную диагностику при разработке и review логирования с явным
выбором безопасных сообщений и контекста, включая приложения без мониторинга.

## ADDED Requirements

### Requirement: Useful diagnostics from explicitly selected data
Общий proposed стандарт и skill SHALL сохранять понятные module/operation и доступный stage/status, выбирая поля до вывода. Они MUST проверять происхождение строк и метаданных, исключать секреты и персональные данные, не обещая универсального маскирования. Используется существующий logger проекта с явным владельцем записи ошибки.

#### Scenario: Log an unsuccessful login or request
- **WHEN** вход содержит credentials, headers, body и URL с query
- **THEN** пример выводит известное сообщение операции и только выбранный допустимый method/status, без исходных чувствительных данных
- **AND** создание ошибки не смешивается с её выводом, а одна ошибка не логируется повторно на каждом уровне

#### Scenario: Classify an unknown exception
- **WHEN** исключение или его nested cause содержит секрет в message, name либо stack
- **THEN** диагностика использует фиксированную допустимую категорию или unknown, без копирования произвольных полей/объектов
- **AND** отсутствующий контекст не заменяется dump-ом request/response/state/payload

### Requirement: Checked logging examples and store boundaries
Skill SHALL разделять общие правила и TypeScript examples с путями файлов, парами bad/good и ожидаемым выводом. Примеры MUST использовать проверенные public API и синтетические данные, сохранять onError как точку расширения store и явно выбирать поля для каждого варианта StoreError.

#### Scenario: Redirect with a sensitive destination
- **WHEN** destination содержит токен в query, а причина является произвольным исключением
- **THEN** пример показывает одно сообщение операции и выбранную категорию cause, без destination или произвольного Error
- **AND** output checks охватывают все аргументы console, включая вложенные значения и форматирующий префикс

#### Scenario: Observe store failures
- **WHEN** получены readState/reducer/writeState/effect/reset/dispatch failures
- **THEN** исходный failure остаётся доступен onError, а вывод содержит только выбранный kind и известные безопасные labels
- **AND** reset/dispatch не требуют action; untrusted path, неизвестные labels и payload не выводятся
- **AND** skill отличает API result actions от infrastructure reporting и не меняет завершение dispatch

### Requirement: Behavioral verification and honest compatibility
Skill MUST проверяться независимым evaluator на одинаковых исходных заданиях до и после подключения. Успех SHALL требовать сохранённой диагностики и отсутствия synthetic canary secrets в выводе. Примеры SHALL сверяться с реальными опубликованными артефактами, без выдуманных exports или молчаливого обновления потребителя.

#### Scenario: Compare representative work
- **WHEN** агент отлаживает failed login, effect failure и redirect с токеном в query
- **THEN** evidence содержит исходные задания, фактические результаты до/после и проверки полезных полей/утечек
- **AND** успешный baseline не выдаётся за провал и не утверждается улучшение без наблюдаемых различий

#### Scenario: Required logging capability is unavailable
- **WHEN** нужный logger/public export или совместимый артефакт недоступен
- **THEN** агент сообщает incomplete и необходимый prerequisite, сохраняя различие local example API и библиотечного экспорта
- **AND** общие правила остаются применимы без внешнего мониторинга, FC или конкретного языка
