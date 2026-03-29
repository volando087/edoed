# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


Для React-приложения по поиску рецептов идеально подойдет Feature-Sliced Design (FSD). Она разделяет код по смыслу и ответственности, что делает проект понятным и легким в поддержке.
Структура папок (FSD)

app/: Инициализация приложения (провайдеры, глобальные стили, роутинг) [1].
pages/: Целые страницы (Главная, Поиск, Страница рецепта). Собирают логику из нижележащих слоев [1, 2].
widgets/: Крупные самостоятельные блоки (Шапка с поиском, Сетка рецептов, Форма фильтров) [1, 2].
features/: Пользовательские действия (Поиск по названию, Фильтрация по типу еды, Добавление в избранное) [1, 2].
entities/: Бизнес-сущности (Рецепт, Ингредиент, Пользователь). Здесь лежат карточки рецептов и логика работы с их данными [1, 2].
shared/: Переиспользуемый «фундамент» (UI-кит: кнопки, инпуты; API-клиент; вспомогательные функции) [1, 2].

Основные фишки архитектуры
Типизация приемов пищи: В слое entities/recipe создаем перечисление (Enum) для MealType (Breakfast, Lunch, Dinner, Snack), чтобы фильтрация была строгой и надежной.
Стейт-менеджмент:
Zustand или Redux Toolkit для хранения избранного и глобальных настроек.
React Query (TanStack Query) для кеширования рецептов и обработки загрузки/ошибок при запросах к API.
Модульность: Если завтра вы захотите добавить «Планировщик меню», это будет новая папка в features, которая не сломает текущий поиск.