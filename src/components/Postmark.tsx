/** A walking time, stamped like a postmark. */
export function Postmark({ minutes, unit }: { minutes: string; unit: string }) {
  return (
    <span className="postmark" aria-hidden="true">
      <strong>{minutes}</strong>
      <span>{unit}</span>
    </span>
  );
}
