// Страница «О приложении» (доступна без входа)
export default function AboutPage() {
  return (
    <div className="card card-narrow">
      <h1>О приложении</h1>
      <p>
        Task Manager - учебное одностраничное приложение (SPA) для управления списком задач.
        Данные берутся из mock REST API.
      </p>
      <h2>Возможности</h2>
      <ul>
        <li>вход по логину и паролю, токен хранится в localStorage;</li>
        <li>список задач с поиском и фильтрацией;</li>
        <li>создание, редактирование и удаление задач;</li>
        <li>подтверждение удаления в модальном окне.</li>
      </ul>
      <h2>Технологии</h2>
      <p>React, TypeScript, React Router, Context API, Vite, ESLint, Prettier.</p>
    </div>
  );
}
