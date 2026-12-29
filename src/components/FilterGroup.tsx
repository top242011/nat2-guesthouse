"use client";
import { useState } from "react";

type Props = {
  label: string;
  options: { value: string; label: string }[];
  /** "Room types shown: {count}", with the count of each option */
  status?: { template: string; counts: Record<string, number> };
  children: React.ReactNode;
};

/**
 * Chips that only hide what is already in the HTML: the choice is written to
 * data-filter and CSS does the hiding. Without JavaScript the chips are not
 * shown and everything stays visible.
 */
export function FilterGroup({ label, options, status, children }: Props) {
  const [active, setActive] = useState(options[0].value);
  return (
    <div data-filter={active}>
      <div role="group" aria-label={label} className="chips js-only">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className="chip"
            aria-pressed={active === option.value}
            onClick={() => setActive(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {status && (
        <p role="status" className="chips-status js-only">
          {status.template.replace("{count}", String(status.counts[active]))}
        </p>
      )}
      {children}
    </div>
  );
}
