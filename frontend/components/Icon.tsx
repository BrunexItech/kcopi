type IconName =
  | "phone"
  | "mail"
  | "map-pin"
  | "clock"
  | "whatsapp"
  | "compass"
  | "shield"
  | "chat"
  | "pencil"
  | "car"
  | "tent"
  | "utensils"
  | "ticket"
  | "sun"
  | "users"
  | "star"
  | "star-filled"
  | "globe"
  | "price-tag"
  | "check"
  | "check-circle"
  | "x"
  | "arrow-left"
  | "arrow-right"
  | "search"
  | "instagram"
  | "tiktok"
  | "facebook"
  | "eye"
  | "eye-off"
  | "bell"
  | "trash"
  | "qr-code"
  | "download"
  | "chevron-down"
  | "wallet";

// A single small, consistent stroke-icon set so nothing on the site needs an
// emoji — every icon shares the same viewBox, weight and line style.
export default function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const stroke = {
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "phone":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4.5 4h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3c0 1-.8 1.8-1.8 1.7C9.9 19.6 4.4 14.1 3.8 6.8 3.7 5.8 4.5 5 5.5 4Z" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <path d="M4 7l8 6 8-6" />
        </svg>
      );
    case "map-pin":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.4" />
        </svg>
      );
    case "clock":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.148-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
          <path d="M12.004 2C6.486 2 2.01 6.476 2.01 11.994c0 2.113.55 4.09 1.51 5.808L2 22l4.323-1.489a9.95 9.95 0 0 0 5.68 1.774h.004c5.517 0 9.993-4.476 9.993-9.994C21.999 6.773 17.523 2.001 12.004 2Zm0 18.18h-.003a8.17 8.17 0 0 1-4.168-1.14l-.3-.178-3.1 1.068.998-3.023-.195-.31a8.166 8.166 0 0 1-1.254-4.351c0-4.53 3.687-8.218 8.226-8.218 2.196 0 4.26.857 5.814 2.412a8.163 8.163 0 0 1 2.408 5.816c0 4.53-3.687 8.173-8.223 8.173Z" />
        </svg>
      );
    case "compass":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M14.8 9.2 13 13l-3.8 1.8L11 11l3.8-1.8Z" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M12 3.5 5 6v5.5c0 4.7 3 7.8 7 9.5 4-1.7 7-4.8 7-9.5V6l-7-2.5Z" />
          <path d="M9 12l2 2 4-4.5" />
        </svg>
      );
    case "chat":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4 5.5h16v10H9l-4 3.5v-3.5H4Z" />
        </svg>
      );
    case "pencil":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4 20l.8-3.8L15.2 5.8a1.5 1.5 0 0 1 2.1 0l1 1a1.5 1.5 0 0 1 0 2.1L7.8 19.2 4 20Z" />
        </svg>
      );
    case "car":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4 16V12l2-4.5h12L20 12v4" />
          <path d="M4 16h16" />
          <circle cx="7.5" cy="16.5" r="1.5" />
          <circle cx="16.5" cy="16.5" r="1.5" />
        </svg>
      );
    case "tent":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M12 4 3 19h18L12 4Z" />
          <path d="M12 10 7.5 19M12 10l4.5 9" />
        </svg>
      );
    case "utensils":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M7 3v7a1.5 1.5 0 0 1-3 0V3M5.5 10V21" />
          <path d="M17 3c-1.4 0-2.5 1.8-2.5 4s1.1 4 2.5 4v10" />
        </svg>
      );
    case "ticket":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 0 0 3V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a1.5 1.5 0 0 0 0-3V9Z" />
          <path d="M9 7v10" strokeDasharray="2 2" />
        </svg>
      );
    case "sun":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
          <circle cx="17" cy="9" r="2.3" />
          <path d="M16 14.3c2.3.4 4 2.2 4 4.7" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M12 3.5l2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.4-4.1 6-.7Z" />
        </svg>
      );
    case "star-filled":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 3.5l2.6 5.5 6 .7-4.4 4.1 1.2 6-5.4-3-5.4 3 1.2-6-4.4-4.1 6-.7Z" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.5 2.3 2.5 15.7 0 17M12 3.5c-2.5 2.3-2.5 15.7 0 17" />
        </svg>
      );
    case "price-tag":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M11 3.5h6a1.5 1.5 0 0 1 1.5 1.5v6L10 19.5 4.5 14 11 3.5Z" />
          <circle cx="15" cy="7.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4.5 12.5l5 5 10-10.5" />
        </svg>
      );
    case "check-circle":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8 12.3l2.6 2.6 5-5.4" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M19.5 19.5 15 15" />
        </svg>
      );
    case "instagram":
      // Instagram's official app-icon gradient (yellow -> orange -> magenta -> purple -> indigo).
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <defs>
            <linearGradient id="ig-brand-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FEDA75" />
              <stop offset="25%" stopColor="#FA7E1E" />
              <stop offset="50%" stopColor="#D62976" />
              <stop offset="75%" stopColor="#962FBF" />
              <stop offset="100%" stopColor="#4F5BD5" />
            </linearGradient>
          </defs>
          <g fill="url(#ig-brand-gradient)">
            <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.36-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.06-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06z" />
            <path d="M12 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" />
            <circle cx="18.406" cy="5.595" r="1.44" />
          </g>
        </svg>
      );
    case "tiktok": {
      // TikTok's official mark: the glyph shape layered in the brand's cyan and
      // magenta over a white base, offset per TikTok's own "glitch" treatment.
      const d =
        "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path d={d} fill="#25F4EE" transform="translate(-0.9,-0.6)" />
          <path d={d} fill="#FE2C55" transform="translate(0.9,0.6)" />
          <path d={d} fill="#FFFFFF" />
        </svg>
      );
    }
    case "facebook":
      // Meta's official Facebook blue.
      return (
        <svg viewBox="0 0 24 24" className={className}>
          <path
            fill="#1877F2"
            d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.92-.374 1.49v1.56h3.344l-.413 3.667h-2.93v7.98H9.101z"
          />
        </svg>
      );
    case "eye":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M2.5 12S5.8 5.5 12 5.5 21.5 12 21.5 12 18.2 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "eye-off":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M3 3l18 18" />
          <path d="M10.6 5.6A10.6 10.6 0 0 1 12 5.5c6.2 0 9.5 6.5 9.5 6.5a14.3 14.3 0 0 1-3.5 4.3M7.4 7.4A14 14 0 0 0 2.5 12S5.8 18.5 12 18.5a9.8 9.8 0 0 0 3.4-.6" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M6 9.5a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6.3H4c.5-.8 2-2.3 2-6.3Z" />
          <path d="M10 19.5a2 2 0 0 0 4 0" />
        </svg>
      );
    case "trash":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M4.5 7h15" />
          <path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2" />
          <path d="M6.5 7l.7 12a2 2 0 0 0 2 1.9h5.6a2 2 0 0 0 2-1.9l.7-12" />
          <path d="M10 11v6M14 11v6" />
        </svg>
      );
    case "qr-code":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
          <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
          <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
          <path d="M14.5 14.5h3v3h-3zM20.5 14.5v3M14.5 20.5h3M20.5 20.5v.01" />
        </svg>
      );
    case "download":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M12 3.5v11" />
          <path d="M8 11l4 4 4-4" />
          <path d="M4.5 16.5v2a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2" />
        </svg>
      );
    case "chevron-down":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M5.5 9l6.5 6.5L18.5 9" />
        </svg>
      );
    case "wallet":
      return (
        <svg viewBox="0 0 24 24" className={className} {...stroke}>
          <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h11A2 2 0 0 1 18.5 7.5v1" />
          <rect x="3.5" y="8.5" width="17" height="11.5" rx="2" />
          <path d="M14.5 14.25h3" />
        </svg>
      );
    default:
      return null;
  }
}
