/** Two-line lettering inspired by the Futures Entertainment wordmark. */
export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`fm-brand-wordmark ${className}`}>
      <span className="fm-brand-wordmark-primary">Futures</span>{" "}
      <span className="fm-brand-wordmark-secondary">Medialab</span>
    </span>
  );
}
