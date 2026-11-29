import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { API_ORIGIN } from "@/lib/api";
import { notFound } from "next/navigation";
import "./../globals.css";

const locales = ["fr", "en", "ar"];

const SITE_URL = "https://mont-djurdjura.up.railway.app";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const descriptions = {
  fr: "Découvrez Mont Djurdjura, spécialiste des produits et solutions de qualité.",
  en: "Discover Mont Djurdjura and its quality products and solutions.",
  ar: "اكتشفوا مونت جرجرة، المتخصصة في المنتجات والحلول ذات الجودة.",
};

const titles = {
  fr: "Mont Djurdjura",
  en: "Mont Djurdjura",
  ar: "مونت جرجرة",
};

const ogLocales = {
  fr: "fr_DZ",
  en: "en_US",
  ar: "ar_DZ",
};

async function getPublicSeoSettings() {
  try {
    const response = await fetch(`${API_ORIGIN}/api/seo/settings`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();

    return result?.success ? result.data : null;
  } catch (error) {
    console.error("Unable to load public SEO settings:", error);
    return null;
  }
}

export async function generateMetadata({ params }) {
  const { locale } = await params;

  if (!locales.includes(locale)) {
    return {};
  }

  const seoSettings = await getPublicSeoSettings();

  const googleVerification =
    seoSettings?.google_site_verification?.trim() || undefined;

  const bingVerification =
    seoSettings?.bing_site_verification?.trim() || undefined;

  const robotsIndex = seoSettings?.robots_index ?? true;
  const robotsFollow = seoSettings?.robots_follow ?? true;

  const ogImage =
    seoSettings?.default_og_image?.trim() ||
    `${SITE_URL}/logo-mont-djurdjura.gif`;

  return {
    metadataBase: new URL(SITE_URL),

    title: {
      default: titles[locale],
      template: "%s | Mont Djurdjura",
    },

    description: descriptions[locale],

    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: {
        fr: `${SITE_URL}/fr`,
        en: `${SITE_URL}/en`,
        ar: `${SITE_URL}/ar`,
        "x-default": `${SITE_URL}/fr`,
      },
    },

    openGraph: {
      title: titles[locale],
      description: descriptions[locale],
      url: `${SITE_URL}/${locale}`,
      siteName: "Mont Djurdjura",
      locale: ogLocales[locale],
      type: "website",
      images: [
        {
          url: ogImage,
          alt: "Logo officiel Mont Djurdjura",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: titles[locale],
      description: descriptions[locale],
      images: [
        {
          url: ogImage,
          alt: "Logo officiel Mont Djurdjura",
        },
      ],
    },

    verification: {
      ...(googleVerification
        ? { google: googleVerification }
        : {}),
      ...(bingVerification
        ? {
            other: {
              "msvalidate.01": bingVerification,
            },
          }
        : {}),
    },

    robots: {
      index: robotsIndex,
      follow: robotsFollow,
      googleBot: {
        index: robotsIndex,
        follow: robotsFollow,
      },
    },
  };
}

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params;

  if (!locales.includes(locale)) {
    notFound();
  }

  const direction = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={direction}>
      <body>
        <Header locale={locale} />
        <main>{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
