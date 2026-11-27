interface LoaderProps {
  label?: string;
}

// Индикатор загрузки
export default function Loader({ label = 'Загрузка…' }: LoaderProps) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
