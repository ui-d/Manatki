interface BrandMarkProps {
  className?: string;
}

/** The three-bar Manatki mark from the marketing home page. Inherits `color`. */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g fill="currentColor">
        <rect
          x="3"
          y="9"
          width="9"
          height="27"
          rx="2"
          transform="rotate(-16 7 22)"
        />
        <rect x="15" y="5" width="9" height="29" rx="2" />
        <rect
          x="27"
          y="9"
          width="9"
          height="27"
          rx="2"
          transform="rotate(16 32 22)"
        />
      </g>
    </svg>
  );
}
