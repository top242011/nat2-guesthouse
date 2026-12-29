/** The red postbox of Soi Post Office: the house mark. */
export function Postbox({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true" focusable="false">
      <path d="M3 10a9 8 0 0 1 18 0z" fill="#8f2c1e" />
      <rect x="3" y="10" width="18" height="17" fill="#b63a27" />
      <rect x="7" y="13" width="10" height="2.4" rx="1.2" fill="#1f1b18" />
      <rect x="8" y="18" width="8" height="5" rx="1" fill="#faf7f2" />
      <rect x="2" y="27" width="20" height="3" rx="1" fill="#1f1b18" />
    </svg>
  );
}
