import React from "react";

/* أيقونات فيكتور مخصصة بألوان دافئة ومصقولة لتطبيق حضانة احترافي */
export function NavIcon({ name, size = 28 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
    className: "nav-svg",
  };

  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M8 22L24 9L40 22V39C40 40.7 38.7 42 37 42H11C9.3 42 8 40.7 8 39V22Z" fill="#FFE0B2" stroke="#E2871B" strokeWidth="3" strokeLinejoin="round" />
          <path d="M5 23L24 7L43 23" stroke="#F06543" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="19" y="27" width="10" height="15" rx="5" fill="#F0A03C" stroke="#B86214" strokeWidth="2.5" />
          <circle cx="24" cy="18" r="3" fill="#FFF" stroke="#E2871B" strokeWidth="2" />
        </svg>
      );
    case "levels":
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="19" fill="#FF6B6B" />
          <circle cx="24" cy="24" r="13" fill="#FFF" />
          <circle cx="24" cy="24" r="7" fill="#FFD166" />
          <circle cx="24" cy="24" r="3" fill="#E23B3B" />
          <path d="M35 13L25 23" stroke="#2F7FD6" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M35 8L36 12L40 13L35 16L32 13L35 8Z" fill="#2F7FD6" />
        </svg>
      );
    case "games":
      return (
        <svg {...props}>
          <rect x="6" y="13" width="36" height="24" rx="12" fill="#8A54D6" stroke="#5F2FA8" strokeWidth="2.8" />
          <path d="M16 21V29M12 25H20" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="22" r="2.6" fill="#FFD166" />
          <circle cx="36" cy="26" r="2.6" fill="#6BD6A0" />
          <circle cx="28" cy="26" r="2.6" fill="#FF8FAB" />
          <circle cx="32" cy="30" r="2.6" fill="#6BB7FF" />
        </svg>
      );
    case "daily":
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="11" fill="#FFD166" stroke="#F08C2B" strokeWidth="2.8" />
          <path d="M24 5V10M24 38V43M5 24H10M38 24H43M10.6 10.6L14.2 14.2M33.8 33.8L37.4 37.4M37.4 10.6L33.8 14.2M14.2 33.8L10.6 37.4" stroke="#F0A03C" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="20.5" cy="22.5" r="1.6" fill="#4A2C10" />
          <circle cx="27.5" cy="22.5" r="1.6" fill="#4A2C10" />
          <path d="M20.5 27C21.8 28.8 26.2 28.8 27.5 27" stroke="#4A2C10" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "menu":
      return (
        <svg {...props}>
          <circle cx="24" cy="25" r="16" fill="#FFF" stroke="#3AA64B" strokeWidth="3.2" />
          <circle cx="24" cy="25" r="10.5" fill="#E8F8EB" stroke="#9AD3A3" strokeWidth="2" />
          <circle cx="21" cy="23" r="3.5" fill="#FF6B6B" />
          <circle cx="27.5" cy="26.5" r="3" fill="#FFD166" />
          <path d="M18 30C20 28 24 28 26 30" stroke="#3AA64B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M8 13V36M40 13V36" stroke="#D0791A" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "quran":
      return (
        <svg {...props}>
          <path d="M8 12C8 10.3 9.3 9 11 9H21C22.7 9 24 10.3 24 12V37C24 35.3 22.7 34 21 34H11C9.3 34 8 35.3 8 37V12Z" fill="#2A9D8F" stroke="#1B6B61" strokeWidth="2.6" />
          <path d="M40 12C40 10.3 38.7 9 37 9H27C25.3 9 24 10.3 24 12V37C24 35.3 25.3 34 27 34H37C38.7 34 40 35.3 40 37V12Z" fill="#38B2A3" stroke="#1B6B61" strokeWidth="2.6" />
          <path d="M13 17H19M13 22H19M29 17H35M29 22H35" stroke="#FFE9B5" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 34V39" stroke="#E9C46A" strokeWidth="3" strokeLinecap="round" />
          <circle cx="24" cy="7" r="2.5" fill="#E9C46A" />
        </svg>
      );
    case "jobs":
      return (
        <svg {...props}>
          <rect x="7" y="16" width="34" height="24" rx="6" fill="#2F7FD6" stroke="#1C5799" strokeWidth="2.8" />
          <path d="M18 16V12C18 10.3 19.3 9 21 9H27C28.7 9 30 10.3 30 12V16" stroke="#1C5799" strokeWidth="3" />
          <rect x="20" y="24" width="8" height="6" rx="2" fill="#FFD166" />
          <path d="M7 25H20M28 25H41" stroke="#85C1FF" strokeWidth="2.4" />
        </svg>
      );
    case "puzzle":
      return (
        <svg {...props}>
          <path d="M10 14H20C20 11 22 9 24 9C26 9 28 11 28 14H36V22C39 22 41 24 41 26C41 28 39 30 36 30V38H10V14Z" fill="#FF9F43" stroke="#C76D18" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="22" cy="26" r="4" fill="#FFF3DD" />
        </svg>
      );
    case "memory":
      return (
        <svg {...props}>
          <rect x="7" y="11" width="21" height="27" rx="5" fill="#FF6B6B" stroke="#C93B3B" strokeWidth="2.6" transform="rotate(-8 17 24)" />
          <rect x="20" y="10" width="21" height="27" rx="5" fill="#FFD166" stroke="#D08B1A" strokeWidth="2.6" transform="rotate(6 30 23)" />
          <path d="M30 19L31.5 22.5L35 23L32.3 25.4L33 29L30 27.1L27 29L27.7 25.4L25 23L28.5 22.5L30 19Z" fill="#FFF" />
        </svg>
      );
    case "balloons":
      return (
        <svg {...props}>
          <ellipse cx="18" cy="19" rx="9" ry="11" fill="#FF6B6B" stroke="#C93B3B" strokeWidth="2.4" />
          <ellipse cx="31" cy="22" rx="8.5" ry="10.5" fill="#4CC9F0" stroke="#1E88B5" strokeWidth="2.4" />
          <path d="M18 30C18 35 16 39 19 42M31 33C31 37 33 40 30 43" stroke="#7A5A3A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="15" cy="15" r="2.2" fill="#FFF" opacity="0.7" />
          <circle cx="28" cy="18" r="2" fill="#FFF" opacity="0.7" />
        </svg>
      );
    case "draw":
      return (
        <svg {...props}>
          <path d="M10 36L14 25L31 8C32.7 6.3 35.3 6.3 37 8L40 11C41.7 12.7 41.7 15.3 40 17L23 34L10 36Z" fill="#FFD166" stroke="#B86214" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M28 11L37 20" stroke="#FF6B6B" strokeWidth="3" />
          <path d="M10 36L16 34L12 30L10 36Z" fill="#4A2C10" />
        </svg>
      );
    case "piano":
      return (
        <svg {...props}>
          <rect x="6" y="13" width="36" height="24" rx="6" fill="#FFF" stroke="#4A2C10" strokeWidth="2.8" />
          <rect x="8" y="15" width="7" height="20" rx="2" fill="#FF6B6B" />
          <rect x="16" y="15" width="7" height="20" rx="2" fill="#FFD166" />
          <rect x="24" y="15" width="7" height="20" rx="2" fill="#6BD6A0" />
          <rect x="32" y="15" width="8" height="20" rx="2" fill="#6BB7FF" />
          <rect x="13" y="15" width="4" height="11" rx="1.5" fill="#4A2C10" />
          <rect x="21" y="15" width="4" height="11" rx="1.5" fill="#4A2C10" />
          <rect x="29" y="15" width="4" height="11" rx="1.5" fill="#4A2C10" />
        </svg>
      );
    case "sort":
      return (
        <svg {...props}>
          <rect x="7" y="28" width="9" height="11" rx="3" fill="#6BD6A0" stroke="#2D8A5A" strokeWidth="2.4" />
          <rect x="19" y="20" width="10" height="19" rx="3" fill="#FFD166" stroke="#C98A1A" strokeWidth="2.4" />
          <rect x="32" y="11" width="10" height="28" rx="3" fill="#FF6B6B" stroke="#C93B3B" strokeWidth="2.4" />
        </svg>
      );
    case "settings":
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="7" fill="#FFF" stroke="#7A5A3A" strokeWidth="3.2" />
          <path d="M24 8V13M24 35V40M8 24H13M35 24H40M12.7 12.7L16.2 16.2M31.8 31.8L35.3 35.3M35.3 12.7L31.8 16.2M16.2 31.8L12.7 35.3" stroke="#7A5A3A" strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      );
    case "speaker":
      return (
        <svg {...props}>
          <path d="M10 19H17L26 11V37L17 29H10C8.9 29 8 28.1 8 27V21C8 19.9 8.9 19 10 19Z" fill="#F0A03C" stroke="#A65E14" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M31 18C33.5 20.5 33.5 27.5 31 30M35.5 14C40 18.5 40 29.5 35.5 34" stroke="#2F7FD6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "feel":
      return (
        <svg {...props}>
          <circle cx="24" cy="24" r="18" fill="#FFD166" stroke="#E2871B" strokeWidth="3" />
          <circle cx="18" cy="20" r="2.8" fill="#7A4A12" />
          <circle cx="30" cy="20" r="2.8" fill="#7A4A12" />
          <path d="M15 28 Q24 37 33 28" stroke="#7A4A12" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "me":
      return (
        <svg {...props}>
          <circle cx="24" cy="16" r="8" fill="#F7C89B" stroke="#B86214" strokeWidth="2.6" />
          <path d="M9 41 C9 31 39 31 39 41 Z" fill="#1F9E8A" />
          <path d="M24 33V41" stroke="#FFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "family":
      return (
        <svg {...props}>
          <circle cx="10" cy="19" r="4.6" fill="#F7C89B" stroke="#B86214" strokeWidth="2.2" />
          <path d="M3 41 C3 33 17 33 17 41 Z" fill="#8A54D6" />
          <circle cx="38" cy="19" r="4.6" fill="#F7C89B" stroke="#B86214" strokeWidth="2.2" />
          <path d="M31 41 C31 33 45 33 45 41 Z" fill="#2F86CF" />
          <circle cx="24" cy="13" r="6" fill="#F7C89B" stroke="#B86214" strokeWidth="2.4" />
          <path d="M13 41 C13 29 35 29 35 41 Z" fill="#3AA64B" />
        </svg>
      );
    case "senses":
      return (
        <svg {...props}>
          <path d="M6 24 C12 15 36 15 42 24 C36 33 12 33 6 24 Z" fill="#FFF" stroke="#B86214" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="6.6" fill="#2F86CF" />
          <circle cx="24" cy="24" r="2.6" fill="#10263A" />
        </svg>
      );
    case "seasons":
      return (
        <svg {...props}>
          <circle cx="22" cy="17" r="8" fill="#FFD166" stroke="#E2871B" strokeWidth="2.6" />
          <path d="M22 4V7M22 27V30M9 17H12M32 17H35M13 8L15 10M29 24L31 26M31 8L29 10M15 24L13 26" stroke="#E2871B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 40 C16 36.7 18.7 34 22 34 C22.9 30.9 25.7 29 28.8 29 C32.8 29 36 32.2 36 36.2 C38.4 36.6 40 38.5 40 41 Z" fill="#EAF4FF" stroke="#2F86CF" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
    case "sorting":
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="14" rx="4" fill="#FFD166" stroke="#E2871B" strokeWidth="2.6" />
          <rect x="5" y="30" width="14" height="9" rx="3" fill="#FFD166" stroke="#E2871B" strokeWidth="2.6" />
          <circle cx="34" cy="18" r="7.5" fill="#8A54D6" stroke="#5F2FA8" strokeWidth="2.6" />
          <circle cx="34" cy="35" r="7.5" fill="#8A54D6" stroke="#5F2FA8" strokeWidth="2.6" />
        </svg>
      );
    case "back":
      return (
        <svg {...props} className="nav-svg nav-back">
          <path d="M19 12L31 24L19 36" stroke="#4A2C10" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "media":
      return (
        <svg {...props}>
          <rect x="7" y="10" width="34" height="24" rx="7" fill="#6BB7FF" stroke="#2F7FD6" strokeWidth="2.8" />
          <path d="M21 17.5L30 22L21 26.5Z" fill="#FFF" stroke="#FFF" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 37H36" stroke="#2F7FD6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "clay":
      return (
        <svg {...props}>
          <path d="M10 34C10 26 16 21 24 21C32 21 38 26 38 34C38 37 35 39 32 39H16C13 39 10 37 10 34Z" fill="#F0A03C" stroke="#B86214" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="19" cy="30" r="2" fill="#4A2C10" />
          <circle cx="29" cy="30" r="2" fill="#4A2C10" />
          <path d="M20 35C22 36.6 26 36.6 28 35" stroke="#4A2C10" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 21C22 15 25 10 30 9" stroke="#8A54D6" strokeWidth="3" strokeLinecap="round" />
          <circle cx="31" cy="8" r="3" fill="#8A54D6" />
        </svg>
      );
    default:
      return null;
  }
}
