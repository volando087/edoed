# Edoed Recipes: карта файлов проекта

Этот документ собирает проект в одном месте: какие файлы есть, за что они отвечают и что в них важно знать.  
Это не набор отдельных документаций, а единая карта репозитория.

## Что это за проект

`Edoed Recipes` — это SPA на `React + Vite`, собранное по мотивам `Feature-Sliced Design`.
Приложение показывает локальный каталог рецептов, умеет:

- искать рецепты
- фильтровать их по типу приема пищи
- сортировать каталог
- сохранять избранное в `localStorage`
- открывать страницу деталей рецепта

Данные рецептов не тянутся с внешнего API в рантайме: приложение читает готовый локальный JSON-каталог из `public/data`.

---

## Корень проекта

### `.env`

- Сейчас содержит `VITE_API_BASE_URL=https://dummyjson.com`.
- Исторический остаток от ранней версии проекта, когда каталог шел через API.
- На текущую локальную загрузку каталога уже почти не влияет.

### `.gitignore`

- Стандартные git-исключения для Node/Vite-проекта.

### `eslint.config.js`

- Конфиг ESLint.
- Подключает базовые JS-правила и плагины для React hooks и Vite refresh.
- Игнорирует `dist`.

### `index.html`

- HTML-шаблон Vite.
- Содержит `<div id="root">`, в который монтируется React.

### `package.json`

- Главный манифест проекта.
- Содержит:
  - runtime-зависимости: `react`, `react-dom`, `react-router-dom`, `@tanstack/react-query`, `axios`
  - dev-зависимости для Vite и ESLint
  - скрипты:
    - `npm run dev`
    - `npm run build`
    - `npm run lint`
    - `npm run preview`
    - `npm run generate:catalog`

### `package-lock.json`

- Lock-файл npm.
- Нужен для воспроизводимой установки зависимостей.

### `postcss.config.js`

- Конфиг PostCSS.
- Подготовлен под Tailwind/PostCSS-пайплайн.

### `README.md`

- Сейчас смешивает шаблонный текст Vite и старые архитектурные заметки.
- Русская часть отображается с битой кодировкой.
- Нуждается в отдельной чистке.

### `tailwind.config.js`

- Базовый конфиг Tailwind.
- Tailwind в проекте инициализирован, но реально интерфейс сейчас написан обычным CSS в `src/app/index.css`.

### `vite.config.js`

- Минимальный конфиг Vite.
- Подключает React-плагин.
- Кастомного `base`, alias или сложной сборочной логики пока нет.

### `PROJECT_FILE_MAP.md`

- Этот документ.
- Одна центральная карта проекта.

---

## Папка `public`

### `public/favicon.svg`

- Стандартный Vite favicon.
- Сейчас не связан с food-брендированием приложения.

### `public/icons.svg`

- Шаблонный SVG-спрайт из стартового набора.
- В текущем UI приложения не используется.
- Скорее всего можно удалить после дополнительной проверки.

### `public/data/recipes.catalog.json`

- Основной runtime-источник данных рецептов.
- Большой сгенерированный JSON-каталог, который грузится в браузере через `fetch('/data/recipes.catalog.json')`.
- Содержит уже подготовленные поля для UI:
  - текст рецепта
  - теги
  - meal types
  - рейтинг и число отзывов
  - calories / protein / fat / carbs
  - значения на 100 г
  - доли макронутриентов в калорийности
  - SVG placeholder/image

---

## Папка `scripts`

### `scripts/generate_local_catalog.py`

- Важный инфраструктурный скрипт генерации локального каталога.
- Делает следующее:
  - качает открытые CSV-датасеты рецептов и взаимодействий
  - парсит ингредиенты, шаги, nutrition и теги
  - эвристически определяет `mealTypes`
  - вычисляет `cuisine`, `difficulty`, `summary`
  - пересчитывает белки/жиры/углеводы в граммы
  - оценивает вес блюда и значения на 100 г
  - считает рейтинг и число отзывов
  - генерирует SVG-заглушку под рецепт
  - формирует итоговый `public/data/recipes.catalog.json`

Это ключевой файл всей data-подготовки проекта.

---

## Папка `src`

### `src/main.jsx`

- Точка входа React-приложения.
- Создает `QueryClient` для `react-query`.
- Подключает глобальные стили `src/app/index.css`.
- Оборачивает приложение в:
  - `QueryClientProvider`
  - `AppRouter`
  - `React.StrictMode`

### `src/App.css`

- Старый шаблонный CSS из стартового Vite-проекта.
- В текущем приложении не используется.
- Можно считать артефактом, который просится на удаление.

---

## Слой `src/app`

### `src/app/App.jsx`

- Корневой React-компонент приложения.
- Собирает:
  - фоновой декоративный pattern
  - шапку
  - роуты страниц
- Через `useFavorites()` получает количество избранных рецептов для header.

### `src/app/index.css`

- Главный файл визуального слоя проекта.
- Здесь сосредоточена почти вся стилизация:
  - цветовая система
  - layout
  - карточки рецептов
  - topbar
  - формы
  - detail page
  - nutrition-блоки
  - анимированный фоновый food-pattern

Если смотреть на проект как на UI-продукт, это один из самых важных файлов.

### `src/app/providers/router.jsx`

- Тонкая обертка над `BrowserRouter`.
- Нужна для изоляции роутера в слое `app`.

---

## Слой `src/pages`

Это слой целых страниц, в который собирается логика из features/widgets/entities.

### `src/pages/home/index.js`

- Реэкспорт главной страницы.

### `src/pages/home/ui/HomePage.jsx`

- Главная страница каталога.
- Один из ключевых файлов приложения.
- Делает следующее:
  - загружает рецепты через `react-query`
  - читает `q`, `meal`, `sort` из URL
  - нормализует query-параметры
  - применяет поиск
  - применяет фильтр по meal type
  - применяет сортировку
  - отрисовывает search panel, tabs и список рецептов
  - показывает loading/error/empty states

### `src/pages/favorites/index.js`

- Реэкспорт страницы избранного.

### `src/pages/favorites/ui/FavoritesPage.jsx`

- Страница сохраненных рецептов.
- Получает `favoriteIds` из localStorage-хука.
- Загружает весь каталог, затем фильтрует рецепты только по сохраненным id.
- Показывает:
  - пустое состояние
  - loading/error
  - список избранных рецептов

### `src/pages/recipe-details/index.js`

- Реэкспорт страницы деталей рецепта.

### `src/pages/recipe-details/ui/RecipeDetailsPage.jsx`

- Страница одного рецепта.
- Берет `id` из URL.
- Загружает рецепт через `getRecipeById`.
- Показывает:
  - backlink
  - крупный nutrition-блок
  - подробную информацию о рецепте

---

## Слой `src/widgets`

Widgets — это крупные композиционные блоки, которые собирают features или entities в осмысленные секции интерфейса.

### `src/widgets/header/index.js`

- Реэкспорт виджета header.

### `src/widgets/header/ui/Header.jsx`

- Верхняя шапка приложения.
- Содержит бренд, навигацию и счетчик избранного.

### `src/widgets/meal-type-tabs/index.js`

- Реэкспорт meal type tabs.

### `src/widgets/meal-type-tabs/ui/MealTypeTabs.jsx`

- Очень тонкая обертка над feature `MealTypeFilter`.
- По сути адаптер уровня widget.

### `src/widgets/recipe-list/index.js`

- Реэкспорт списка рецептов.

### `src/widgets/recipe-list/ui/RecipeList.jsx`

- Отрисовывает сетку карточек рецептов.
- Либо показывает empty-state, если список пустой.

### `src/widgets/search-panel/index.js`

- Реэкспорт панели поиска.

### `src/widgets/search-panel/ui/SearchPanel.jsx`

- Верхняя управляющая панель каталога.
- Собирает:
  - search input
  - reset/clear действия
  - select сортировки
  - подпись с числом найденных рецептов

---

## Слой `src/features`

Features — это отдельные пользовательские действия и прикладная логика.

### `src/features/filter-by-meal-type/index.js`

- Реэкспорт feature meal-type filter.

### `src/features/filter-by-meal-type/model/useMealTypeFilter.js`

- Вычисляет доступные meal types из рецептов.
- Нормализует выбранный meal type.
- Возвращает уже отфильтрованный список рецептов.

### `src/features/filter-by-meal-type/ui/MealTypeFilter.jsx`

- UI для кнопок-фильтров по типу приема пищи.

### `src/features/search-recipes/index.js`

- Реэкспорт feature поиска.

### `src/features/search-recipes/model/useRecipeSearch.js`

- Простая клиентская фильтрация по текстовому запросу.
- Ищет по:
  - названию
  - кухне
  - сложности
  - тегам
  - meal types

### `src/features/search-recipes/ui/SearchInput.jsx`

- UI поля поиска и кнопок `Clear` / `Reset all`.

### `src/features/sort-recipes/index.js`

- Реэкспорт feature сортировки.

### `src/features/sort-recipes/model/sortRecipes.js`

- Сортирует массив рецептов по выбранному правилу.
- Поддерживает:
  - `rating_desc`
  - `protein_desc`
  - `title_asc`
  - `calories_asc`

### `src/features/sort-recipes/ui/SortSelect.jsx`

- Выпадающий список сортировки.

### `src/features/toggle-favorite/index.js`

- Реэкспорт feature избранного.

### `src/features/toggle-favorite/model/useFavorites.js`

- Один из самых важных прикладных файлов.
- Реализует хранение избранного через `localStorage`.
- Использует `useSyncExternalStore`, чтобы состояние было реактивным и устойчивым к refresh/storage events.
- Умеет:
  - читать список id
  - кэшировать snapshot
  - подписываться на изменения
  - переключать избранное
  - очищать избранное

### `src/features/toggle-favorite/ui/FavoriteButton.jsx`

- Кнопка сердечка для добавления/удаления рецепта из избранного.

---

## Слой `src/entities`

Entities — это слой бизнес-сущностей. Здесь это сущность рецепта.

### `src/entities/recipe/index.js`

- Публичный barrel-файл сущности recipe.
- Реэкспортирует API, mapper и UI-компоненты.

### `src/entities/recipe/api/recipeApi.js`

- Локальный data-access слой для рецептов.
- В рантайме:
  - один раз грузит `/data/recipes.catalog.json`
  - кэширует promise на модульном уровне
  - отдает список рецептов
  - умеет находить рецепт по `id`

### `src/entities/recipe/lib/mapRecipeData.js`

- Mapper между сырым JSON-каталогом и внутренней моделью рецепта для UI.
- Гарантирует более стабильную форму данных:
  - массивы
  - дефолты
  - nutrition-поля
  - per-100g поля
  - summary

### `src/entities/recipe/ui/RecipeCard.jsx`

- Карточка рецепта в каталоге.
- Показывает:
  - cuisine / meal type
  - название
  - сердечко
  - nutrition-блок
  - badges
  - ссылку на детали
  - reviews

### `src/entities/recipe/ui/RecipeInfo.jsx`

- Основной правый контент на detail page.
- Показывает:
  - заголовок и summary
  - favorite button
  - badges
  - stats-grid
  - nutrition note
  - ingredients
  - steps

### `src/entities/recipe/ui/MacroBreakdown.jsx`

- Один из самых сложных UI-файлов проекта.
- Рисует nutrition-визуализацию:
  - donut chart по вкладу БЖУ в калорийность
  - сводку веса и калорий блюда
  - compact-версию для карточки
  - full-версию для details

### `src/entities/recipe/ui/RecipeCard.next.jsx`

- Похоже на промежуточный или старый вариант карточки рецепта.
- В рабочий поток сейчас не подключен.
- Нужен либо как reference, либо на удаление после ревизии.

---

## Слой `src/shared`

Shared — это фундамент: примитивы, хелперы, константы и низкоуровневые утилиты.

### `src/shared/index.js`

- Barrel-файл shared-слоя.
- Реэкспортирует базовые UI-компоненты и `cn`.

### `src/shared/api/client.js`

- Настроенный `axios`-клиент с interceptor-обработкой ошибок.
- Сейчас фактически не участвует в загрузке рецептов, потому что каталог локальный.
- Исторический слой под API-версию приложения.

### `src/shared/api/data/recipes.catalog.json`

- Внутренний JSON-каталог внутри `src`.
- Сейчас выглядит как дубликат `public/data/recipes.catalog.json`.
- В рантайме не используется.
- Это явный кандидат на cleanup, если содержимое совпадает с публичным каталогом.

### `src/shared/hooks/useDebounce.js`

- Универсальный debounce-hook.
- В текущем UI пока не используется, но полезен как заготовка под отложенный поиск.

### `src/shared/lib/cn.js`

- Простейший helper для склейки className-строк.

### `src/shared/lib/constants.js`

- Центральные константы приложения.
- Содержит:
  - маршруты
  - дефолтный meal type
  - дефолтную сортировку
  - query param keys
  - список вариантов сортировки
  - ключи/ивенты для localStorage favorites

### `src/shared/ui/badge.jsx`

- Примитив badge.

### `src/shared/ui/button.jsx`

- Примитив кнопки.
- Поддерживает `variant`.

### `src/shared/ui/input.jsx`

- Примитив input.

### `src/shared/ui/loader.jsx`

- Простой loader с подписью и анимированной точкой.

---

## Как течет данные по приложению

### Каталог рецептов

Поток такой:

1. `HomePage.jsx` вызывает `getRecipes()`.
2. `recipeApi.js` грузит `public/data/recipes.catalog.json`.
3. `mapRecipeData.js` приводит объекты к UI-модели.
4. `HomePage.jsx` применяет:
   - поиск
   - meal-type filter
   - сортировку
5. `RecipeList.jsx` рисует сетку карточек.
6. `RecipeCard.jsx` показывает краткое summary каждого рецепта.

### Избранное

Поток такой:

1. Любая карточка или detail page вызывает `toggleFavorite`.
2. `useFavorites.js` обновляет `localStorage`.
3. Хук рассылает событие обновления.
4. Header, карточки и Favorites page синхронно получают новое состояние.

### Детали рецепта

Поток такой:

1. `RecipeDetailsPage.jsx` берет `id` из URL.
2. `getRecipeById(id)` ищет нужный рецепт в локальном каталоге.
3. `RecipeInfo.jsx` и `MacroBreakdown.jsx` показывают подробную раскладку.

---

## Что в проекте уже хорошо

- Понятная FSD-подобная структура.
- Каталог работает без обязательного бэкенда.
- Есть URL-backed состояние на главной странице.
- Избранное переживает refresh.
- Есть генератор локальных данных.
- UI уже ушел от шаблонного вида к более узнаваемому food-style.

---

## Что выглядит как техдолг или артефакт

### Явные кандидаты на ревизию

- `src/App.css` — шаблонный и неиспользуемый файл.
- `src/entities/recipe/ui/RecipeCard.next.jsx` — запасной или старый вариант карточки.
- `src/shared/api/client.js` — остался от API-подхода, сейчас не на критическом пути.
- `src/shared/api/data/recipes.catalog.json` — похоже на дубликат рабочего каталога из `public/data`.
- `.env` с `VITE_API_BASE_URL` — уже не отражает текущую runtime-модель проекта.
- `README.md` — устарел и плохо читается из-за кодировки.

---

## Быстрый список самых важных файлов

Если нужно быстро понять проект, сначала открывай их:

- `package.json`
- `scripts/generate_local_catalog.py`
- `src/main.jsx`
- `src/app/App.jsx`
- `src/app/index.css`
- `src/pages/home/ui/HomePage.jsx`
- `src/entities/recipe/api/recipeApi.js`
- `src/entities/recipe/lib/mapRecipeData.js`
- `src/entities/recipe/ui/RecipeCard.jsx`
- `src/entities/recipe/ui/MacroBreakdown.jsx`
- `src/features/toggle-favorite/model/useFavorites.js`
- `src/shared/lib/constants.js`
- `public/data/recipes.catalog.json`

---

## Итог

Сейчас проект — это уже не просто каркас, а рабочий фронтенд-MVP рецептов с локальным nutrition-каталогом, URL-состоянием и сохранением избранного.  
Главная архитектурная ось проекта:

- `pages` собирают сценарии
- `widgets` компонуют крупные блоки
- `features` дают пользовательские действия
- `entities/recipe` держит доменную модель
- `shared` дает фундамент
- `scripts` готовят данные
- `public/data` отдает готовый каталог в браузер

Если понадобится, следующим шагом можно сделать вторую версию этого документа: уже не просто карту файлов, а `maintenance guide` с разделами “что безопасно удалять”, “где расширять функциональность” и “куда добавлять новый код”.
