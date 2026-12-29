"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { site, getTelegramLink } from "../config/site";
import { bookedRanges } from "../config/calendar";

const tariffPresets = [
  { id: "1", days: 1, title: "Первое знакомство", subtitle: "Попробовать VR" },
  { id: "3", days: 3, title: "Больше впечатлений", subtitle: "Оптимальный выбор", popular: true },
  { id: "7", days: 7, title: "Целая неделя", subtitle: "Без спешки" },
  { id: "14", days: 14, title: "Две недели", subtitle: "Для полного погружения" },
];

const longRentalPriceSteps = [
  [7, 6400],
  [14, 10500],
  [30, 20000],
];

function getRentalPrice(days) {
  const safeDays = Math.min(30, Math.max(1, Math.round(Number(days) || 1)));

  if (safeDays === 1) return 1500;
  if (safeDays === 2) return 3000;
  if (safeDays >= 3 && safeDays <= 6) return safeDays * 1200;

  for (let index = 0; index < longRentalPriceSteps.length - 1; index += 1) {
    const [startDay, startPrice] = longRentalPriceSteps[index];
    const [endDay, endPrice] = longRentalPriceSteps[index + 1];

    if (safeDays <= endDay) {
      const progress = (safeDays - startDay) / (endDay - startDay);
      const interpolated = startPrice + (endPrice - startPrice) * progress;
      return Math.round(interpolated / 50) * 50;
    }
  }

  return 20000;
}

const rubles = (value) => `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;

function getDayWord(days) {
  const lastTwo = days % 100;
  const lastOne = days % 10;

  if (lastTwo >= 11 && lastTwo <= 14) return "дней";
  if (lastOne === 1) return "день";
  if (lastOne >= 2 && lastOne <= 4) return "дня";
  return "дней";
}

function addTextToUrl(url, message) {
  if (!url || url.startsWith("#")) return url || "#";

  try {
    const result = new URL(url);
    result.searchParams.set("text", message);
    return result.toString();
  } catch {
    return url;
  }
}

const benefits = [
  ["gamepad", "Скачаем игры по вашему запросу"],
  ["cube", "Смешанная\nреальность"],
  ["play", "Фильмы\nи контент"],
  ["truck", "Бесплатная доставка\nпо Хабаровску"],
];

const avitoUrl = "https://www.avito.ru/brands/e5847e31a7d8efa16e16f92f18c48fe2";
const contactPhone = "+79141757121";
const displayPhoneNumber = "+7 914 175-71-21";
const phoneHref = `tel:${contactPhone}`;
const maxProfileUrl = "https://max.ru/u/f9LHodD0cOLZf27DRJ-77KnCdF_d0VJTcx1yMb5dhJQYij01iqdhU2CMkTA";

const calendarWeekdays = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

function makeDateKey(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getCalendarCells(date) {
  if (!date) return [];

  const year = date.getFullYear();
  const month = date.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
}

function getKhabarovskTodayParts() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Vladivostok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return {
    year: Number(values.year),
    month: Number(values.month) - 1,
    day: Number(values.day),
  };
}

function ruDateToIso(date) {
  const [day, month, year] = date.split(".");
  return `${year}-${month}-${day}`;
}

function isBookedDate(dateKey) {
  return bookedRanges.some(({ from, to }) => {
    const fromKey = ruDateToIso(from);
    const toKey = ruDateToIso(to);
    return dateKey >= fromKey && dateKey <= toKey;
  });
}

function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 42 42" aria-hidden="true">
      <path d="M21 2.8 39.4 37H2.6L21 2.8Z" fill="currentColor" />
      <path d="m21 15.1 7.7 14.2H13.3L21 15.1Z" fill="#070711" />
    </svg>
  );
}

function Icon({ name, size = 25 }) {
  const p = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.65,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "gamepad":
      return (
        <svg {...p}>
          <path d="M6.5 8.5h11a4 4 0 0 1 3.8 5.2l-1 3.2a2.5 2.5 0 0 1-4.1 1.1l-2.1-1.8h-4.2l-2.1 1.8a2.5 2.5 0 0 1-4.1-1.1l-1-3.2a4 4 0 0 1 3.8-5.2Z" />
          <path d="M7 11v4M5 13h4M16.5 12.2h.01M18.5 14.2h.01" />
        </svg>
      );

    case "cube":
      return (
        <svg {...p}>
          <path d="m12 2.8 9 4.8v9L12 21.3l-9-4.7v-9l9-4.8Z" />
          <path d="m3.3 7.8 8.7 4.8 8.7-4.8M12 12.6v8.2M12 12.6V3" />
        </svg>
      );

    case "play":
      return (
        <svg {...p}>
          <path d="M6.5 4.6a1.2 1.2 0 0 1 1.8-1l12.1 7a1.6 1.6 0 0 1 0 2.8l-12.1 7a1.2 1.2 0 0 1-1.8-1V4.6Z" />
        </svg>
      );

    case "truck":
      return (
        <svg {...p}>
          <path d="M2.5 5.5h12v11h-12zM14.5 9h4l3 3.2v4.3h-7z" />
          <circle cx="7" cy="18" r="1.8" />
          <circle cx="18" cy="18" r="1.8" />
        </svg>
      );

    case "message":
      return (
        <svg {...p}>
          <path d="M20.5 11.4a7.8 7.8 0 0 1-8 7.6 8.8 8.8 0 0 1-3.6-.8l-4.4 1.2 1.3-4a7.2 7.2 0 0 1-1.4-4.2 7.8 7.8 0 0 1 8.1-7.5 7.8 7.8 0 0 1 8 7.7Z" />
          <path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" />
        </svg>
      );

    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="4.5" width="18" height="17" rx="2" />
          <path d="M7.5 2.5v4M16.5 2.5v4M3 9h18M7.5 13h.01M12 13h.01M16.5 13h.01M7.5 17h.01M12 17h.01" />
        </svg>
      );

    case "phone":
      return (
        <svg {...p}>
          <path d="M7.2 3.5H5.4A2.4 2.4 0 0 0 3 5.9c0 8.3 6.8 15.1 15.1 15.1a2.4 2.4 0 0 0 2.4-2.4v-1.8l-4.1-1.5-2.1 2.1a13 13 0 0 1-5.7-5.7l2.1-2.1-1.5-4.1Z" />
        </svg>
      );

    case "send":
      return (
        <svg {...p}>
          <path d="m21.5 2.8-7 18.4-3.8-7.9-7.9-3.8 18.7-6.7Z" />
          <path d="m10.7 13.3 5.1-5.1" />
        </svg>
      );

    case "arrow":
      return (
        <svg {...p}>
          <path d="M4.5 12h14M12.5 5.5 19 12l-6.5 6.5" />
        </svg>
      );

    case "chevron":
      return (
        <svg {...p}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      );

    default:
      return null;
  }
}

function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <i />
      {children}
    </div>
  );
}

export default function Home() {
  const [selectedPeriod, setSelectedPeriod] = useState("3");
  const [customDays, setCustomDays] = useState(3);
  const [menuOpen, setMenuOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(null);
  const [todayKey, setTodayKey] = useState("");
  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingModalMode, setBookingModalMode] = useState("tariff");
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [maxCopied, setMaxCopied] = useState(false);

  const selectedDays =
    selectedPeriod === "custom"
      ? customDays
      : tariffPresets.find((item) => item.id === selectedPeriod)?.days || 3;

  const selectedPrice = getRentalPrice(selectedDays);
  const dailyPrice = Math.round(selectedPrice / selectedDays);
  const selectedDayWord = getDayWord(selectedDays);

  const username = String(site?.telegramUsername || "").replace(/^@/, "");

  const telegramUrl =
    (typeof getTelegramLink === "function" ? getTelegramLink() : "") ||
    (username ? `https://t.me/${username}` : "#booking");

  const bookingMessage = `Здравствуйте, хочу взять в аренду VR-шлем Quest 3 на ${selectedDays} ${selectedDayWord}.`;
  const telegramBaseUrl = username ? `https://t.me/${username}` : telegramUrl;
  const telegramBookingUrl = addTextToUrl(telegramBaseUrl, bookingMessage);

  const telegramLabel = username ? `@${username}` : "Telegram";
  const external = telegramUrl.startsWith("http");
  const closeMenu = () => setMenuOpen(false);
  const calendarCells = getCalendarCells(calendarMonth);

  const handlePhoneClick = (event) => {
    if (window.matchMedia("(min-width: 761px)").matches) {
      event.preventDefault();
      setPhoneCopied(false);
      setPhoneModalOpen(true);
    }
  };

  const closePhoneModal = () => {
    setPhoneModalOpen(false);
    setPhoneCopied(false);
  };

  const copyPhoneNumber = async () => {
    try {
      await navigator.clipboard.writeText(displayPhoneNumber);
      setPhoneCopied(true);
      window.setTimeout(() => setPhoneCopied(false), 1800);
    } catch (error) {
      console.error("Не удалось скопировать номер телефона:", error);
    }
  };

  const closeBookingModal = () => {
    setBookingModalOpen(false);
    setMaxCopied(false);
  };

  const openGeneralBookingModal = () => {
    setBookingModalMode("general");
    setMaxCopied(false);
    setBookingModalOpen(true);
  };

  const openTariffBookingModal = () => {
    setBookingModalMode("tariff");
    setMaxCopied(false);
    setBookingModalOpen(true);
  };

  const handleMaxBookingClick = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(bookingMessage);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = bookingMessage;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.select();

        const copied = document.execCommand("copy");
        textArea.remove();

        if (!copied) throw new Error("Не удалось скопировать текст");
      }

      setMaxCopied(true);
    } catch (error) {
      setMaxCopied(false);
      console.error("Не удалось скопировать заявку для MAX:", error);
    }
  };

  useEffect(() => {
    const updateCurrentDate = () => {
      const current = getKhabarovskTodayParts();

      setTodayKey(makeDateKey(current.year, current.month, current.day));
      setCalendarMonth((month) => month || new Date(current.year, current.month, 1));
    };

    updateCurrentDate();

    const dateTimer = window.setInterval(updateCurrentDate, 60_000);

    return () => window.clearInterval(dateTimer);
  }, []);

  useEffect(() => {
    if (!phoneModalOpen && !bookingModalOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closePhoneModal();
        closeBookingModal();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [phoneModalOpen, bookingModalOpen]);

  useEffect(() => {
    const revealNodes = document.querySelectorAll(".reveal, .scroll-slide");
    const slidePanels = Array.from(document.querySelectorAll(".slide-panel"));

    const revealObserver = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
        )
      : null;

    if (revealObserver) {
      revealNodes.forEach((node) => revealObserver.observe(node));
    } else {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
    }

    const slideObserver = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) entry.target.classList.add("is-active");
              else entry.target.classList.remove("is-active");
            });
          },
          { threshold: 0.35, rootMargin: "-5% 0px -5% 0px" }
        )
      : null;

    if (slideObserver) {
      slidePanels.forEach((panel) => slideObserver.observe(panel));
    } else {
      slidePanels.forEach((panel) => panel.classList.add("is-active"));
    }

    let wheelLocked = false;
    let enterTimer = null;
    let transitionTimer = null;
    let cooldownTimer = null;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const handleWheel = (event) => {
      if (window.innerWidth <= 760 || prefersReducedMotion) return;

      if (
        event.target instanceof Element &&
        event.target.closest(
          'input[type="range"], textarea, select, [data-native-scroll]'
        )
      ) return;

      if (wheelLocked) {
        event.preventDefault();
        return;
      }

      if (event.ctrlKey || Math.abs(event.deltaY) < 18) return;

      const direction = event.deltaY > 0 ? 1 : -1;
      const probeY = window.innerHeight * 0.52;

      const currentIndex = slidePanels.findIndex((panel) => {
        const rect = panel.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom > probeY;
      });

      if (currentIndex < 0) return;

      const nextIndex = currentIndex + direction;

      if (nextIndex < 0 || nextIndex >= slidePanels.length) return;

      event.preventDefault();
      wheelLocked = true;

      const currentPanel = slidePanels[currentIndex];
      const nextPanel = slidePanels[nextIndex];

      currentPanel.classList.remove("is-transitioning-in");
      currentPanel.classList.add("is-transitioning-out");

      nextPanel.classList.remove("is-transitioning-out");
      nextPanel.classList.add("is-active");

      const targetTop =
        window.scrollY + nextPanel.getBoundingClientRect().top;

      window.scrollTo({ top: targetTop, behavior: "smooth" });

      enterTimer = window.setTimeout(() => {
        nextPanel.classList.add("is-transitioning-in");
      }, 120);

      transitionTimer = window.setTimeout(() => {
        currentPanel.classList.remove("is-transitioning-out");
        nextPanel.classList.remove("is-transitioning-in");

        cooldownTimer = window.setTimeout(() => {
          wheelLocked = false;
        }, 300);
      }, 1000);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("wheel", handleWheel);

      if (revealObserver) revealObserver.disconnect();
      if (slideObserver) slideObserver.disconnect();

      window.clearTimeout(enterTimer);
      window.clearTimeout(transitionTimer);
      window.clearTimeout(cooldownTimer);
    };
  }, []);

  return (
    <main className="site-shell" id="top">
      <header className="site-header">
        <div className="header-inner container">
          <a
            className="brand"
            href="#top"
            aria-label="ВНЕ ЭКРАНА — на главную"
            onClick={closeMenu}
          >
            <BrandMark />
            <span>VR Прокат 27<sup>®</sup></span>
          </a>

          <nav className="desktop-nav" aria-label="Основная навигация">
            <a href="#experience">Возможности</a>
            <a href="#scenarios">Сценарии</a>
            <a href="#pricing">Тарифы</a>
            <a href="#delivery">Как это работает</a>
            <a href="#faq">Условия аренды</a>
          </nav>

          <a
            className="header-booking"
            href={telegramUrl}
            target={external ? "_blank" : undefined}
            rel="noreferrer"
          >
            <Icon name="send" size={15} />
            Забронировать
          </a>

          <button
            className={`menu-toggle ${menuOpen ? "is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>

        <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`}>
          <a href="#experience" onClick={closeMenu}>Возможности</a>
          <a href="#scenarios" onClick={closeMenu}>Сценарии</a>
          <a href="#pricing" onClick={closeMenu}>Тарифы</a>
          <a href="#delivery" onClick={closeMenu}>Как это работает</a>
          <a href="#faq" onClick={closeMenu}>Условия аренды</a>
        </div>
      </header>

      {/* 00 — ГЛАВНЫЙ ЭКРАН */}

      <section className="hero-section slide-panel is-active">
        <div className="hero-art" aria-hidden="true">
          <Image
            src="/images/quest-hero.webp"
            alt=""
            fill
            priority
            sizes="100vw"
            unoptimized
            className="hero-art-image"
          />
        </div>

        <div className="hero-glow" aria-hidden="true" />

        <div className="container hero-container">
          <div className="hero-copy">
            <div className="hero-location-pill hero-enter hero-delay-1">
              <span className="pulse-dot" />
              Аренда Quest 3 <b>·</b> Хабаровск
            </div>

            <h1 className="hero-title hero-enter hero-delay-2">
              Погрузись<br />
              в <span>другой мир</span>
            </h1>

            <p className="hero-description hero-enter hero-delay-3">
              Quest 3 — виртуальная реальность без покупки.<br className="desktop-break" /> Аренда с бесплатной доставкой по Хабаровску {" "}
              <br className="desktop-break" />
              всего от 700 рублей за сутки.
            </p>

            <div className="hero-actions hero-enter hero-delay-4">
              <button
                className="button button-primary"
                type="button"
                onClick={openGeneralBookingModal}
              >
                <Icon name="send" size={17} />
                Забронировать
              </button>

              <a className="hero-more" href="#experience">
                Узнать больше
                <Icon name="chevron" size={17} />
              </a>
            </div>
          </div>

          <div className="hero-facts reveal">
            {benefits.map(([icon, title], index) => (
              <div className="hero-fact" key={icon}>
                <Icon name={icon} size={29} />

                <span>
                  {title.split("\n").map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>

                {index < 3 && <i className="fact-divider" />}
              </div>
            ))}
          </div>
        </div>

        <div className="hero-meta" aria-hidden="true">
          <span />
          <div>
            Quest<br />
            3
          </div>
        </div>
      </section>

      {/* 01 — ВОЗМОЖНОСТИ */}

      <section className="experience-section slide-panel" id="experience">
        <div className="experience-art" aria-hidden="true">
          <Image
            src="/images/vr-experience.webp"
            alt=""
            fill
            sizes="(max-width: 760px) 100vw, 65vw"
            unoptimized
            className="experience-image"
          />
        </div>

        <div className="container experience-container">
          <div className="experience-copy reveal">
            <SectionLabel number="01">Возможности</SectionLabel>

            <h2>
              Больше,<br />
              чем просто<br />
              <span>игры</span>
            </h2>

            <p>
              Исследуй миры, смотри фильмы, работай и общайся — всё в VR.
            </p>

            <a
              className="round-link"
              href="#scenarios"
              aria-label="Перейти к следующим возможностям"
            >
              <span />
              <i>
                <Icon name="arrow" size={18} />
              </i>
            </a>
          </div>

          <div className="experience-caption reveal">
            <span>ОДНО УСТРОЙСТВО</span>
            <span>МНОЖЕСТВО ВПЕЧАТЛЕНИЙ</span>
          </div>
        </div>
      </section>

      {/* 02 — СЦЕНАРИИ */}

      <section className="scenarios-section slide-panel" id="scenarios">
        <div className="scenarios-glow scenarios-glow-one" aria-hidden="true" />
        <div className="scenarios-glow scenarios-glow-two" aria-hidden="true" />

        <div className="container scenarios-container">
          <div className="scenarios-heading reveal">
            <div>
              <SectionLabel number="02">Три сценария одного шлема</SectionLabel>

              <h2>
                Один шлем —<br />
                <span>три новых мира</span>
              </h2>
            </div>

            <p>
              Игры, работа и кино — виртуальная реальность открывает
              гораздо больше возможностей, чем кажется на первый взгляд.
            </p>
          </div>

          <div className="scenarios-grid">
            <article className="scenario-card reveal">
              <div className="scenario-media scenario-games">
                <video
                  className="scenario-video"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Игры в виртуальной реальности"
                >
                  <source src="/videos/games.mp4" type="video/mp4" />
                </video>

                <div className="scenario-shade" />

                <div className="scenario-topline">
                  <span>01 / Играй</span>
                  <span className="scenario-indicator">
                    <i /> Веселье
                  </span>
                </div>

                <div className="scenario-card-copy">
                  <span>ПОЛНОЕ ПОГРУЖЕНИЕ</span>
                  <h3>Игры</h3>
                  <p>Не наблюдай за действием — окажись внутри.</p>
                </div>
              </div>
            </article>

            <article className="scenario-card reveal">
              <div className="scenario-media scenario-work">
                <video
                  className="scenario-video"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Работа в виртуальной реальности"
                >
                  <source src="/videos/work.mp4" type="video/mp4" />
                </video>

                <div className="scenario-shade" />

                <div className="scenario-topline">
                  <span>02 / Работай</span>
                  <span className="scenario-indicator">
                    <i /> Многозадачность
                  </span>
                </div>

                <div className="scenario-card-copy">
                  <span>НОВЫЙ ФОРМАТ</span>
                  <h3>Работа</h3>
                  <p>Рабочее пространство, которое всегда с тобой.</p>
                </div>
              </div>
            </article>

            <article className="scenario-card reveal">
              <div className="scenario-media scenario-cinema">
                <video
                  className="scenario-video"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Просмотр фильмов в виртуальной реальности"
                >
                  <source src="/videos/cinema.mp4" type="video/mp4" />
                </video>

                <div className="scenario-shade" />

                <div className="scenario-topline">
                  <span>03 / Смотри</span>
                  <span className="scenario-indicator">
                    <i /> Большой экран
                  </span>
                </div>

                <div className="scenario-card-copy">
                  <span>ЛИЧНЫЙ КИНОЗАЛ</span>
                  <h3>Кино</h3>
                  <p>Большой экран. Где угодно. Когда угодно.</p>
                </div>
              </div>
            </article>
          </div>

          <div className="scenarios-bottom reveal">
            <span>
              <i />
              Три впечатления. Одно устройство.
            </span>

            <a href="#pricing" className="scenarios-link">
              Выбрать срок аренды
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* 03 — ТАРИФЫ */}

      <section className="pricing-section slide-panel" id="pricing">
        <div className="container pricing-layout">
          <div className="pricing-intro reveal">
            <SectionLabel number="03">Тарифы</SectionLabel>

            <h2 className="pricing-title">
              Выбирай<br />
              <span>свой срок</span>
            </h2>

            <p>
              От одного дня до целого месяца. Чем дольше аренда —
              тем ниже цена за день.
            </p>

            <div className="pricing-intro-note">
              <span className="pricing-live-dot" />
              Стоимость рассчитывается сразу
            </div>
          </div>

          <div className="pricing-controls reveal">
            <div className="tariff-grid" aria-label="Выбор срока аренды">
              {tariffPresets.map((item) => {
                const price = getRentalPrice(item.days);

                return (
                  <button
                    className={`tariff-card ${selectedPeriod === item.id ? "is-selected" : ""}`}
                    key={item.id}
                    type="button"
                    aria-pressed={selectedPeriod === item.id}
                    onClick={() => {
                      setCustomDays(item.days);
                      setSelectedPeriod(item.id);
                    }}
                  >
                    {item.popular && (
                      <span className="popular-tag">Популярный выбор</span>
                    )}

                    <span className="tariff-title">
                      <strong>{item.days}</strong>
                      <span>{getDayWord(item.days)}</span>
                    </span>

                    <span className="tariff-description">
                      <b>{item.title}</b>
                      <span>{item.subtitle}</span>
                    </span>

                    <span className="tariff-bottom">
                      <strong>{rubles(price)}</strong>
                      <small>{rubles(Math.round(price / item.days))} / день</small>
                    </span>
                  </button>
                );
              })}

              <button
                className={`tariff-card tariff-card-custom ${selectedPeriod === "custom" ? "is-selected" : ""}`}
                type="button"
                aria-pressed={selectedPeriod === "custom"}
                onClick={() => setSelectedPeriod("custom")}
              >
                <span className="tariff-title tariff-title-custom">
                  <strong>+</strong>
                  <span>Свой</span>
                </span>

                <span className="tariff-description">
                  <b>Своя длительность</b>
                  <span>От 1 до 30 дней</span>
                </span>

                <span className="tariff-bottom">
                  <strong>Настроить</strong>
                  <i>
                    <Icon name="arrow" size={19} />
                  </i>
                </span>
              </button>
            </div>

            <div className="custom-period-panel" aria-live="polite">
              <div className="custom-period-head">
                <div>
                  <span className="custom-kicker">СВОЙ СРОК</span>
                  <h3>На сколько дней нужен шлем?</h3>
                </div>

                <div className="custom-days-value">
                  <strong>{customDays}</strong>
                  <span>{selectedDayWord}</span>
                </div>
              </div>

              <label className="range-label" htmlFor="rental-days">
                Длительность аренды
              </label>

              <input
                id="rental-days"
                className="days-slider"
                type="range"
                min="1"
                max="30"
                step="1"
                value={customDays}
                style={{
                  "--range-progress": `${((customDays - 1) / 29) * 100}%`,
                }}
                onChange={(event) => {
                  setCustomDays(Number(event.target.value));
                  setSelectedPeriod("custom");
                }}
              />

              <div className="range-scale">
                <span>1 день</span>
                <span>30 дней</span>
              </div>

              <div className="custom-price-output">
                <div>
                  <span>Итого за аренду</span>
                  <strong>{rubles(selectedPrice)}</strong>
                </div>

                <div>
                  <span>Стоимость одного дня</span>
                  <strong>
                    {rubles(dailyPrice)} <small>/ день</small>
                  </strong>
                </div>
              </div>
            </div>

            <div className="pricing-selection" id="booking">
              <div className="pricing-selected-copy">
                <span>Выбрано</span>
                <strong>{selectedDays} {selectedDayWord}</strong>
                <i>·</i>
                <b>{rubles(selectedPrice)}</b>
                <small>{rubles(dailyPrice)} за день</small>
              </div>

              <div className="pricing-booking-actions">
                <a href="#delivery" className="pricing-availability-button">
                  <Icon name="calendar" size={17} />
                  Посмотреть свободные даты
                </a>

                <button
                  className="button button-primary pricing-booking"
                  type="button"
                  onClick={openTariffBookingModal}
                >
                  <Icon name="send" size={16} />
                  Забронировать выбранный срок
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — КАК ЭТО РАБОТАЕТ */}

      <section className="delivery-section slide-panel" id="delivery">
        <div className="delivery-orbit" aria-hidden="true" />

        <div className="container delivery-full-layout">
          <div className="delivery-copy reveal">
            <SectionLabel number="04">Как это работает</SectionLabel>

            <h2>
              От заявки<br />
              до первого<br />
              <span>погружения</span>
            </h2>

            <p>
              Согласуем дату, бесплатно привезём Quest 3 по Хабаровску
              и поможем освоиться. Всё просто — от первого сообщения
              до запуска VR.
            </p>
          </div>

          <div className="how-grid">
            <article className="how-card how-calendar-card reveal">
              <div className="how-card-topline">
                <span>01 / ДАТА</span>
                <Icon name="calendar" size={27} />
              </div>

              <div className="how-calendar-heading">
                <div>
                  <h3>Проверь свободные дни</h3>
                  <p>
                    Красным отмечены даты, когда шлем уже забронирован.
                  </p>
                </div>

                <div className="calendar-controls">
                  <button
                    type="button"
                    aria-label="Предыдущий месяц"
                    onClick={() =>
                      setCalendarMonth((current) =>
                        current
                          ? new Date(current.getFullYear(), current.getMonth() - 1, 1)
                          : current
                      )
                    }
                  >
                    <Icon name="chevron" size={16} />
                  </button>

                  <button
                    type="button"
                    aria-label="Следующий месяц"
                    onClick={() =>
                      setCalendarMonth((current) =>
                        current
                          ? new Date(current.getFullYear(), current.getMonth() + 1, 1)
                          : current
                      )
                    }
                  >
                    <Icon name="chevron" size={16} />
                  </button>
                </div>
              </div>

              <div className="calendar-month-label">
                {calendarMonth
                  ? calendarMonth.toLocaleDateString("ru-RU", {
                      month: "long",
                      year: "numeric",
                    })
                  : "Загружаем календарь…"}
              </div>

              <div
                className="availability-calendar"
                aria-label="Календарь доступности Quest 3"
              >
                {calendarWeekdays.map((day) => (
                  <span className="calendar-weekday" key={day}>
                    {day}
                  </span>
                ))}

                {calendarCells.map((day, index) => {
                  if (!day) {
                    return (
                      <span
                        className="calendar-day is-empty"
                        key={`empty-${index}`}
                      />
                    );
                  }

                  const key = makeDateKey(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    day
                  );

                  const isPast = Boolean(todayKey && key < todayKey);
                  const isBooked = !isPast && isBookedDate(key);
                  const isToday = key === todayKey;

                  const dayStatus = isPast
                    ? "is-past"
                    : isBooked
                      ? "is-booked"
                      : "is-free";

                  const dayTitle = isPast
                    ? "Дата прошла"
                    : isBooked
                      ? "Шлем забронирован"
                      : isToday
                        ? "Сегодня · свободно"
                        : "Свободно для бронирования";

                  return (
                    <span
                      className={`calendar-day ${dayStatus}${isToday ? " is-today" : ""}`}
                      key={key}
                      title={dayTitle}
                    >
                      {day}
                    </span>
                  );
                })}
              </div>

              <div className="calendar-legend">
                <span><i className="legend-free" />Свободно</span>
                <span><i className="legend-booked" />Занято</span>
              </div>
            </article>

            <article className="how-card how-contacts-card reveal">
              <div className="how-card-topline">
                <span>02 / СВЯЗЬ</span>
                <Icon name="message" size={27} />
              </div>

              <h3>Оставь заявку</h3>

              <p>
                Выбери удобный способ связаться с нами —
                ответим и обсудим аренду.
              </p>

              <div className="how-contact-links">
                <a
                  className="how-contact-link"
                  href={telegramUrl}
                  target={external ? "_blank" : undefined}
                  rel="noreferrer"
                >
                  <Icon name="send" size={17} />
                  Telegram
                </a>

                <a
                  className="how-contact-link"
                  href={maxProfileUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="booking-max-symbol">M</span>
                  MAX
                </a>

                <a
                  className="how-contact-link"
                  href={phoneHref}
                  onClick={handlePhoneClick}
                >
                  <Icon name="phone" size={17} />
                  Позвонить
                </a>
              </div>
            </article>

            <article className="how-card how-delivery-card reveal">
              <div className="how-card-topline">
                <span>03 / ДОСТАВКА</span>
                <Icon name="truck" size={27} />
              </div>

              <div className="how-card-highlight">
                0 ₽ <span>за доставку</span>
              </div>

              <h3>Привезём бесплатно</h3>

              <p>
                Доставим шлем по Хабаровску. Заранее согласуем
                адрес и удобное время, привезём комплект и передадим
                его лично.
              </p>
            </article>

            <article className="how-card how-support-card reveal">
              <div className="how-card-topline">
                <span>04 / ПОМОЩЬ</span>
                <Icon name="play" size={27} />
              </div>

              <h3>Поможем начать пользоваться</h3>

              <p>
                На месте покажем, как надеть шлем, куда нажимать
                и с чего начать. А если вопросы появятся после нашего
                ухода — всегда можно позвонить и уточнить.
              </p>

              <a
                className="how-support-call"
                href={phoneHref}
                onClick={handlePhoneClick}
              >
                <Icon name="phone" size={16} />
                Позвонить нам
              </a>
            </article>
          </div>
        </div>
      </section>

      {/* 05 — УСЛОВИЯ АРЕНДЫ */}

      <section className="terms-section slide-panel" id="faq">
        <div className="container terms-layout">

          <div className="terms-intro reveal">
            <SectionLabel number="05">Условия аренды</SectionLabel>

            <h2>
              Как мы<br />
              <span>работаем?</span>
            </h2>

            <p>
              Заранее обсуждаем условия, оформляем договор
              и фиксируем состояние шлема. Всё прозрачно
              и понятно для обеих сторон.
            </p>

            <div className="terms-intro-note">
              <i />
              Все условия согласуем до передачи шлема
            </div>
          </div>

          <div className="terms-content">
            <div className="terms-grid">

              {/* 01 — ЗАЛОГ */}

              <article className="terms-card terms-card-deposit reveal">
                <div className="terms-card-topline">
                  <span>01 / ЗАЛОГ</span>
                  <span className="terms-card-symbol">₽</span>
                </div>

                <div className="terms-deposit-amount">
                  <span>НЕ БОЛЕЕ</span>
                  <strong>5 000 ₽</strong>
                </div>

                <h3>Индивидуальные условия</h3>

                <p>
                  Размер залога обсуждается индивидуально.
                  На его сумму влияют различные факторы,
                  но она не может превышать 5 000 ₽.
                </p>

                <div className="terms-card-foot">
                  <strong>Возврат залога</strong>
                  <span>
                    Сразу после совместной проверки шлема при возврате.
                  </span>
                </div>
              </article>

              {/* 02 — ДОГОВОР */}

              <article className="terms-card terms-card-contract reveal">
                <div className="terms-card-topline">
                  <span>02 / ДОГОВОР</span>
                  <span className="terms-doc-mark">DOCX</span>
                </div>

                <h3>Два экземпляра договора</h3>

                <p>
                  Привозим договор вместе со шлемом.
                  Подписываем два экземпляра: один остаётся
                  у вас, второй — у нас.
                </p>

                <p className="terms-contract-extra">
                  В договоре зафиксированы условия аренды
                  и ответственность обеих сторон.
                </p>

                <a
                  className="terms-download"
                  href="/documents/dogovor-arendy-quest-3.docx"
                  download="dogovor-arendy-quest-3.docx"
                >
                  <span className="terms-download-icon">W</span>

                  <span className="terms-download-copy">
                    <strong>Скачать договор</strong>
                    <small>Word · DOCX</small>
                  </span>

                  <Icon name="arrow" size={18} />
                </a>
              </article>

              {/* 03 — ВИДЕОФИКСАЦИЯ */}

              <article className="terms-card terms-card-video reveal">
                <div className="terms-video-meta">
                  <div className="terms-card-topline">
                    <span>03 / ПРОВЕРКА</span>
                  </div>

                  <div className="terms-record-mark">
                    <i />
                    REC
                    <small>ВИДЕОФИКСАЦИЯ</small>
                  </div>
                </div>

                <div className="terms-card-video-copy">
                  <h3>Состояние шлема фиксируем на видео</h3>

                  <p>
                    При передаче вместе осматриваем и проверяем
                    устройство, а его состояние снимаем на видео.
                    Это помогает зафиксировать состояние шлема
                    и избежать разногласий между сторонами.
                  </p>
                </div>
              </article>
            </div>

            {/* ПАСПОРТ */}

            <div className="terms-passport reveal">
              <div className="terms-passport-icon">!</div>

              <div>
                <strong>
                  Для заключения договора нужен оригинал паспорта
                </strong>

                <p>
                  Фотография паспорта не подойдёт —
                  необходимо предъявить сам документ.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand footer-brand" href="#top">
            <BrandMark />
            <span>VR Прокат 27<sup>®</sup></span>
          </a>

          <p>Виртуальная реальность. Вполне реальные впечатления.</p>

          <a
            className="footer-telegram"
            href={telegramUrl}
            target={external ? "_blank" : undefined}
            rel="noreferrer"
          >
            <Icon name="send" size={15} />
            {telegramLabel}
          </a>

          <span className="footer-copy">
            © 2027 VR Прокат 27 · Хабаровск
          </span>

          <a className="back-to-top" href="#top">
            Наверх ↑
          </a>
        </div>
      </footer>

      {/* ОКНО ВЫБОРА СПОСОБА БРОНИРОВАНИЯ */}

      {bookingModalOpen && (
        <div
          className="phone-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeBookingModal();
          }}
        >
          <section
            className="phone-modal booking-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
          >
            <button
              className="phone-modal-close"
              type="button"
              aria-label="Закрыть окно"
              onClick={closeBookingModal}
            >
              ×
            </button>

            <div className="phone-modal-icon">
              <Icon name="send" size={32} />
            </div>

            <span className="phone-modal-eyebrow">
              {bookingModalMode === "general"
                ? "СВЯЗЬ · QUEST 3"
                : "БРОНИРОВАНИЕ · QUEST 3"}
            </span>

            <h2 id="booking-modal-title">
              {bookingModalMode === "general"
                ? "Где вам удобнее оставить заявку?"
                : "Куда отправить заявку?"}
            </h2>

            <p>
              {bookingModalMode === "general"
                ? "Выберите удобный способ связи — ответим на вопросы и поможем оформить аренду Quest 3."
                : "Выберите удобный способ связи. Мы уже подготовили сообщение с выбранным сроком аренды."}
            </p>

            {bookingModalMode === "tariff" && (
              <div className="booking-modal-message">
                {bookingMessage}
              </div>
            )}

            <div className="booking-modal-options">

              {/* TELEGRAM */}

              <a
                className="booking-modal-option booking-modal-option-telegram"
                href={bookingModalMode === "general" ? telegramUrl : telegramBookingUrl}
                target="_blank"
                rel="noreferrer"
                onClick={closeBookingModal}
              >
                <span className="booking-option-icon">
                  <Icon name="send" size={28} />
                </span>

                <span className="booking-option-copy">
                  <strong>Telegram</strong>
                  <small>
                    {bookingModalMode === "general"
                      ? "Напишите нам в Telegram"
                      : "Откроется чат с готовым текстом"}
                  </small>
                </span>

                <Icon name="arrow" size={23} />
              </a>

              {/* MAX */}

              <a
                className="booking-modal-option booking-modal-option-max"
                href={maxProfileUrl}
                target="_blank"
                rel="noreferrer"
                onClick={
                  bookingModalMode === "general"
                    ? closeBookingModal
                    : handleMaxBookingClick
                }
              >
                <span className="booking-option-icon booking-max-symbol">
                  M
                </span>

                <span className="booking-option-copy">
                  <strong>MAX</strong>

                  <small aria-live="polite">
                    {bookingModalMode === "general"
                      ? "Напишите нам в MAX"
                      : maxCopied
                        ? "Заявка скопирована — вставь её в чат"
                        : "Текст заявки скопируется автоматически"}
                  </small>
                </span>

                <Icon name="arrow" size={23} />
              </a>

              {/* ТЕЛЕФОН */}

              <a
                className="booking-modal-option booking-modal-option-phone"
                href={phoneHref}
                onClick={closeBookingModal}
              >
                <span className="booking-option-icon">
                  <Icon name="phone" size={28} />
                </span>

                <span className="booking-option-copy">
                  <strong>{displayPhoneNumber}</strong>
                  <small>Позвонить по телефону</small>
                </span>

                <Icon name="arrow" size={23} />
              </a>
            </div>

            <button
              className="phone-modal-done"
              type="button"
              onClick={closeBookingModal}
            >
              Вернуться на сайт
            </button>
          </section>
        </div>
      )}

      {/* ОКНО С НОМЕРОМ ТЕЛЕФОНА */}

      {phoneModalOpen && (
        <div
          className="phone-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePhoneModal();
          }}
        >
          <section
            className="phone-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="phone-modal-title"
          >
            <button
              className="phone-modal-close"
              type="button"
              aria-label="Закрыть окно"
              onClick={closePhoneModal}
            >
              ×
            </button>

            <div className="phone-modal-icon">
              <Icon name="phone" size={25} />
            </div>

            <span className="phone-modal-eyebrow">
              СВЯЗЬ · ХАБАРОВСК
            </span>

            <h2 id="phone-modal-title">
              Позвонить нам
            </h2>

            <p>
              Свяжись с нами по телефону, чтобы обсудить аренду Quest 3.
            </p>

            <div className="phone-modal-number">
              {displayPhoneNumber}
            </div>

            <button
              className="phone-modal-copy"
              type="button"
              onClick={copyPhoneNumber}
            >
              {phoneCopied
                ? "Номер скопирован"
                : "Скопировать номер"}
            </button>

            <button
              className="phone-modal-done"
              type="button"
              onClick={closePhoneModal}
            >
              Понятно
            </button>
          </section>
        </div>
      )}
    </main>
  );
}