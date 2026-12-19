interface SlitMarkProps {
  className?: string;
}

export function SlitMark({className = 'w-4 h-4'}: SlitMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="0" y="0" width="14" height="24" fill="currentColor" />
      <rect x="17" y="0" width="7" height="24" fill="currentColor" />
    </svg>
  );
}
