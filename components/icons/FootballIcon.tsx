
import React from 'react';

export const FootballIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93s3.05-7.44 7-7.93v15.86zm2-15.86c1.03.13 2 .45 2.87.93L15 8h-3V4.07zm0 5.93H15l.87-3.07c.82.72 1.5 1.62 1.94 2.66L15 10h-3v-2zm0 4H15l2.81.59c-.48 1.13-1.18 2.1-2.06 2.87L15 14h-3v-2zm-5-4h3V8h-3l-.87 3.07zM8.13 4.93L9 8h3V4.07C10.97 4.21 10.03 4.5 9.13 4.93zM4.26 14.59L7 14h3v2H7l-2.74-.59c.07-.15.14-.3.2-.46zm0-5.18L7 10H4.2c-.06-.16-.13-.31-.2-.46L7 12H4.26zM9.13 19.07c.9.43 1.84.72 2.87.86V16h-3l-1.87 3.07z" />
  </svg>
);
