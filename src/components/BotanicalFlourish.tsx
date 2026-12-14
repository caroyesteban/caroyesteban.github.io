import React from 'react';

interface BotanicalFlourishProps {
  className?: string;
}

export function BotanicalDivider({ className = '' }: BotanicalFlourishProps) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-gold/50" />
      <svg
        width="28"
        height="18"
        viewBox="0 0 28 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-gold shrink-0"
      >
        <path
          d="M14 16C14 11 10.5 6.5 4 5.5C6.5 10.5 10 13.5 14 16Z"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 16C14 11 17.5 6.5 24 5.5C21.5 10.5 18 13.5 14 16Z"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 16V2.5"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="14" cy="2" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-gold/50" />
    </div>
  );
}

export function BotanicalSprig({ className = '' }: BotanicalFlourishProps) {
  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 106C38 82 62 56 102 18"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M42 78C36 64 40 52 51 44C54 58 51 70 42 78Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M42 78C56 82 68 78 76 68C62 65 50 68 42 78Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M66 54C61 42 64 31 74 24C76 36 74 46 66 54Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M66 54C78 57 88 54 96 45C84 43 74 45 66 54Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M24 96C19 86 22 76 30 70C32 80 30 89 24 96Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
    </svg>
  );
}
