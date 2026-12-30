import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");

export const metadata = {
  ...(siteUrl
    ? {
        metadataBase: new URL(`${siteUrl}/`),
        alternates: { canonical: "/" },
      }
    : {}),
  title: "Аренда VR-шлема в Хабаровске | VR Прокат 27",
  description:
    "Прокат VR-шлема Quest 3 в Хабаровске на 1–30 дней. VR-очки для игр, фильмов и смешанной реальности. Доставка по городу и помощь с настройкой.",
  applicationName: "VR Прокат 27",
  openGraph: {
    title: "Аренда VR-шлема в Хабаровске | VR прокат 27",
    description:
      "VR-шлем Quest 3 напрокат в Хабаровске на срок от 1 до 30 дней. Доставка и помощь с настройкой.",
    siteName: "VR Прокат 27",
    locale: "ru_RU",
    type: "website",
    ...(siteUrl
      ? {
          url: siteUrl,
          images: [
            {
              url: `${siteUrl}/images/quest-hero.webp`,
              width: 1672,
              height: 941,
              alt: "VR-шлем Quest 3 напрокат в Хабаровске",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Аренда VR-шлема в Хабаровске | VR Прокат 27",
    description:
      "VR-шлем Quest 3 напрокат в Хабаровске на 1–30 дней. Доставка и помощь с настройкой.",
    ...(siteUrl ? { images: [`${siteUrl}/images/quest-hero.webp`] } : {}),
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": siteUrl ? `${siteUrl}/#organization` : undefined,
      name: "VR Прокат 27",
      ...(siteUrl ? { url: siteUrl } : {}),
    },
    {
      "@type": "Service",
      name: "Аренда VR-шлема Quest 3 в Хабаровске",
      serviceType: [
        "Аренда VR-шлема",
        "Прокат VR-очков",
        "Аренда очков виртуальной реальности",
      ],
      description:
        "Аренда VR-шлема Quest 3 в Хабаровске на срок от 1 до 30 дней, с доставкой и помощью с первоначальной настройкой.",
      areaServed: {
        "@type": "City",
        name: "Хабаровск",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Хабаровск",
          addressRegion: "Хабаровский край",
          addressCountry: "RU",
        },
      },
      provider: {
        "@type": "Organization",
        name: "VR Прокат 27",
        ...(siteUrl ? { url: siteUrl } : {}),
      },
      ...(siteUrl ? { url: siteUrl } : {}),
    },
  ],
};

export default function RootLayout({ children }) {
  const jsonLd = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <html lang="ru">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </body>
    </html>
  );
}
