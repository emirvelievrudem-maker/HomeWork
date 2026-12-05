export function Icon({ name, size = 20, strokeWidth = 1.7, className = '' }) {
  const paths = {
    cart: (
      <>
        <path d="M3 4h2.1l1.3 9.1a2 2 0 0 0 2 1.7h7.9a2 2 0 0 0 1.9-1.4L20 7H6" />
        <circle cx="9.2" cy="19.2" r="1.1" />
        <circle cx="17" cy="19.2" r="1.1" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    arrowLeft: <path d="M19 12H5m5-5-5 5 5 5" />,
    trash: (
      <>
        <path d="M4 7h16M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
        <path d="m6.5 7 .8 12.1a1.8 1.8 0 0 0 1.8 1.7h5.8a1.8 1.8 0 0 0 1.8-1.7L17.5 7" />
        <path d="M10 11v5.5M14 11v5.5" />
      </>
    ),
    check: <path d="m5 12.5 4.2 4.2L19 6.8" />,
    bean: (
      <>
        <path d="M12 3.5c4.5 0 8 3.5 8 8.5s-3.5 8.5-8 8.5S4 17 4 12s3.5-8.5 8-8.5Z" />
        <path d="M12 5c-2.7 3.7-2.7 10.3 0 14" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    refresh: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M18.3 16.4A8 8 0 1 1 20 12" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.3" />
        <path d="m15.5 15.5 4 4" />
      </>
    ),
    box: (
      <>
        <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
        <path d="m4.3 7.6 7.7 4.5 7.7-4.5M12 12.1V21" />
      </>
    ),
    orders: (
      <>
        <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5M8 12h7M8 16h7" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="3.6" />
        <path d="M4.8 20c.6-3.5 3.5-5.4 7.2-5.4s6.6 1.9 7.2 5.4" />
      </>
    ),
    phone: (
      <path d="M7.4 3.8 9.5 8a1.8 1.8 0 0 1-.4 2.1l-1.2 1.1a15.4 15.4 0 0 0 4.9 4.9l1.1-1.2a1.8 1.8 0 0 1 2.1-.4l4.2 2.1a1.8 1.8 0 0 1 1 1.9l-.4 2.1a1.8 1.8 0 0 1-1.9 1.4C10.5 21.4 2.6 13.5 2 5.1A1.8 1.8 0 0 1 3.4 3.2l2.1-.4a1.8 1.8 0 0 1 1.9 1Z" />
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3.8 6.5 8.2 6 8.2-6" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5.4-8 11-8 11s-8-5.6-8-11a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.6" />
      </>
    ),
    logout: (
      <>
        <path d="M10 4H5a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 5 20h5" />
        <path d="M14 8l4 4-4 4M8 12h10" />
      </>
    ),
    grid: (
      <>
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    spark: (
      <path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" />
    ),
    edit: (
      <>
        <path d="M13.5 5.5 18.5 10.5M4 20l4.3-.9L20 7.4a1.8 1.8 0 0 0 0-2.5l-1-1a1.8 1.8 0 0 0-2.5 0L4.9 15.7 4 20Z" />
      </>
    ),
    eye: (
      <>
        <path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.8" />
      </>
    ),
  };

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || null}
    </svg>
  );
}
