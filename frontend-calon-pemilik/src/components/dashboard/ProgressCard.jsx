import { useNavigate } from 'react-router-dom';

export function ProgressCard({ stageDescription, percentage, ctaLabel, stage}) {
  const navigate = useNavigate();
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <section className="progress-card" aria-label="Progres roadmap bisnis">
      <div className="progress-card__text">
        <h2>Progres<br />Roadmap Bisnis</h2>
        <p>{stageDescription}</p>
        <button
          className="btn-primary"
          type="button"
          onClick={() => navigate(`/roadmap/tahap/${stage}`)}
        >
          {ctaLabel} <span aria-hidden="true">›</span>
        </button>
      </div>
      <div className="progress-ring">
        <svg viewBox="0 0 110 110" width="110" height="110">
          <circle cx="55" cy="55" r={radius} className="progress-ring__bg" />
          <circle
            cx="55" cy="55" r={radius}
            className="progress-ring__value"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="progress-ring__label">{percentage}%</span>
      </div>
    </section>
  );
}