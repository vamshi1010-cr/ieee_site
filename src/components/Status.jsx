/* Loading, empty and error messages share one look. */
export default function Status({ children, onRetry }) {
  return (
    <div className="status" role="status">
      <p>{children}</p>
      {onRetry && (
        <button className="btn btn--line" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
