### Пользователь

Этап 2: профиль по SPEC (форма, валидация, возраст, знак зодиака, интересы) и сохранение store в localStorage. Тесты на возраст, границы знаков и валидацию.

### Copilot

План: сначала сверю требования в `docs/SPEC.md` и текущие паттерны приложения, затем добавлю модель профиля, форму с вычисляемыми возрастом/знаком, интересы и сохранение Redux store; покрою расчёты и валидацию тестами. Ожидаемые файлы: профиль в `src/features/profile/{model,lib,ui}`, `src/app` для persistence и связанные тесты.

Требования подтверждены: дата рождения должна быть реальной, не будущей и не старше 120 лет; профиль включает имя, дату и интересы, а возраст и знак вычисляются. Сейчас добавляю `profile` slice, чистые функции даты/валидации, форму в плитке профиля и версионированное сохранение Redux-состояния; для интересов использую фиксированный набор русскоязычных тем. Файлы: `src/features/profile/lib/profile.ts` и тест, `src/features/profile/model/profileSlice.ts`, `src/features/profile/ui/ProfileForm.tsx` и CSS, `src/app/persistence.ts`, `src/app/store.ts`, `src/pages/Dashboard/DashboardPage.tsx`.

Сборка прошла, но один тест выявил ошибку в ожидаемой границе: дата за день до 120-летия всё ещё означает ровно 120 лет. Поправлю проверку на возраст 121 год и заодно сделаю форму корректной для русских окончаний возраста; затем повторно прогоню build и tests.

Этап 2 готов: добавлены форма профиля, проверка даты рождения, вычисление возраста и знака зодиака, выбор интересов и сохранение состояния с версией схемы в `localStorage`. Остальные плитки дашборда оставлены без изменений.

Основные файлы: [ProfileForm.tsx](/Users/istore/Desktop/my-dashboard/src/features/profile/ui/ProfileForm.tsx), [profile.ts](/Users/istore/Desktop/my-dashboard/src/features/profile/lib/profile.ts), [persistence.ts](/Users/istore/Desktop/my-dashboard/src/app/persistence.ts), [store.ts](/Users/istore/Desktop/my-dashboard/src/app/store.ts). Тесты возраста, границ знаков и валидации — в [profile.test.ts](/Users/istore/Desktop/my-dashboard/src/features/profile/lib/profile.test.ts).

Проверки прошли: `npm run build` и `npm test` — 5 тестов успешно.

**Проверка вручную:** запустите `npm run dev`, заполните профиль и сохраните его. Проверьте возраст и знак, затем перезагрузите страницу — данные должны сохраниться. Ошибочную или будущую дату форма не примет.

Самостоятельно выбрал фиксированный список интересов; имя необязательно, интересы можно не отмечать.
