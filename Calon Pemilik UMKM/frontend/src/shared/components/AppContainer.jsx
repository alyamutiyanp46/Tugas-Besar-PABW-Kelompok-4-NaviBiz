export function AppContainer({ children, white = false, className = '' }) {
  return (
    <div className="nb-app-wrapper">
      <div className={`nb-app-container ${white ? 'nb-app-container--white' : ''} ${className}`.trim()}>
        {children}
      </div>
    </div>
  );
}
