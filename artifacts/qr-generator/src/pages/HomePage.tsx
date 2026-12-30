import { useEffect } from "react";
import { Link } from "wouter";
import { FaqList } from "@/components/layout/FaqList";
import { QRGenerator } from "@/components/qr/QRGenerator";
import { faqData } from "@/data/faq";
import { artStyles } from "@/data/qr-art-styles";
import { howToCreateSteps } from "@/data/how-to-create-steps";
import { getQrTypePath, qrTypes } from "@/data/qr-types";
import { useSEO } from "@/hooks/useSEO";
import { pickArtStyle } from "@/lib/pick-style";
import { scrollToHash } from "@/lib/scroll";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

const reasons = [
  {
    title: "Truly Free — No Upsells",
    text: "Every feature is free. No \"Pro\" badge blocking SVG downloads. No subscription. No credit card. We mean it.",
  },
  {
    title: "Privacy-First, No Scan Tracking",
    text: "Static QR codes encode data directly — no redirect server, no scan tracking, no third-party dependency. Your data stays yours.",
  },
  {
    title: "Static Codes Last Forever",
    text: "Our codes are static: the destination is baked into the pattern. They work indefinitely — not until you cancel a subscription.",
  },
  {
    title: "Works on Every Device",
    text: "iPhone, Android, tablets, and desktop browsers. No app download required. Scan natively with the built-in camera app.",
  },
  {
    title: "Professional Quality",
    text: "Download in SVG vector format — infinitely scalable for any print size from business cards to large-format banners.",
  },
  {
    title: "10 QR Code Types",
    text: "URL, WiFi, vCard, WhatsApp, Email, SMS, Phone, Location, Event, and Text — all supported for free in one tool.",
  },
];

export default function HomePage() {
  useSEO({
    title: `Free ${SITE_NAME} — Create QR Codes Instantly, No Signup`,
    description: "Create free, custom QR codes for URLs, WiFi, vCards, WhatsApp, email & more. No signup required. Download high-quality PNG, SVG or JPEG. Codes never expire.",
    canonicalPath: "/",
    ogImage: "og-home",
    keywords: "qr code generator, free qr code generator, qr code maker, create qr code, qr code generator free, custom qr code, qr code no signup",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "name": SITE_NAME,
          "url": SITE_ORIGIN,
          "description": "Create free QR codes for URLs, WiFi, vCards, WhatsApp, email, SMS, phone, location and events. No signup, no watermark, codes never expire.",
          "applicationCategory": "UtilitiesApplication",
          "operatingSystem": "All",
          "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
          "featureList": [
            "URL QR Codes", "WiFi QR Codes", "vCard QR Codes", "WhatsApp QR Codes",
            "Email QR Codes", "SMS QR Codes", "Custom logo and colors",
            "PNG SVG JPEG download", "No signup required", "Codes never expire"
          ]
        },
        {
          "@type": "FAQPage",
          "mainEntity": faqData.map(faq => ({
            "@type": "Question",
            "name": faq.question,
            "acceptedAnswer": { "@type": "Answer", "text": faq.answer }
          }))
        }
      ]
    }
  });

  useEffect(scrollToHash, []);

  return (
    <>
      <section id="create-qr" className="bg-gradient-to-b from-accent to-background pt-3 pb-10 sm:pt-6 sm:pb-16">
        <div className="container">
          <div className="mb-3 sm:mb-5 sm:text-center">
            <h1 className="heading-page">Free QR Code Generator</h1>
            <p className="mt-0.5 text-sm text-muted-foreground sm:mt-1 sm:text-base">
              No account. No watermark. Never expires.
            </p>
          </div>
          <QRGenerator />
        </div>
      </section>

      <section id="handwritten-qr" className="border-t py-10 sm:py-20">
        <div className="container">
          <h2 className="heading-section">Handwritten QR Code Generator</h2>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Turn your own message into a working QR code, or have it painted, scribbled or built from critters. Pick a style to try it.
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {artStyles.map((style) => (
              <li key={style.id}>
                <button
                  type="button"
                  onClick={() => pickArtStyle(style.id)}
                  data-testid={`button-try-${style.id}`}
                  className="flex h-full w-full flex-col rounded-xl border p-3 text-left transition-colors hover:border-primary"
                >
                  <img src={style.image} alt="" width={228} height={228} loading="lazy" className="w-full rounded-md" />
                  <span className="mt-2 text-base font-bold">{style.label}</span>
                  <span className="text-sm text-muted-foreground">{style.about}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-10 sm:py-20">
        <div className="container">
          <h2 className="heading-section">How to create a free QR code in 3 simple steps</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {howToCreateSteps.map((step) => (
              <li key={step.number} className="border-t-4 border-primary pt-4">
                <h3 className="text-xl font-bold">
                  {step.number}. {step.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t bg-muted py-10 sm:py-20">
        <div className="container">
          <h2 className="heading-section">10 QR Code Types — All Free</h2>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {qrTypes.map((type) => (
              <li key={type.id} className="border-b">
                <Link
                  href={getQrTypePath(type.slug)}
                  className="group flex min-h-16 items-center gap-4 py-3"
                  data-testid={`link-qr-type-${type.id}`}
                >
                  <type.icon className="h-6 w-6 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block text-base font-semibold group-hover:underline">{type.label} QR Code</span>
                    <span className="block text-base text-muted-foreground">{type.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t py-10 sm:py-20">
        <div className="container">
          <h2 className="heading-section">Why Use Our QR Code Generator?</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Most "free" generators push paywalls, force account creation, or watermark your downloads. We don't.
          </p>
          <dl className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason) => (
              <div key={reason.title}>
                <dt className="text-lg font-bold">{reason.title}</dt>
                <dd className="mt-1 text-base leading-relaxed text-muted-foreground">{reason.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t bg-muted py-10 sm:py-20">
        <div className="container grid gap-6 lg:grid-cols-[1fr_2fr]">
          <h2 className="heading-section">About QR Codes</h2>
          <div className="max-w-prose space-y-4 text-base leading-relaxed text-muted-foreground">
            <p>
              A QR (Quick Response) code is a two-dimensional barcode that stores information in a grid of black and white squares. Smartphones read them instantly with the built-in camera — no separate app required on iPhone (iOS 11+) or most Android devices. They can encode URLs, WiFi credentials, contact details, calendar events, plain text, and much more.
            </p>
            <p>
              QR codes bridge the physical and digital worlds. Whether you are a restaurant owner sharing a digital menu, a professional handing out business cards, or an event organizer streamlining check-ins, a reliable QR code generator is essential. Our tool supports all 10 major QR code types — and every one of them is free.
            </p>
            <p>
              <strong className="font-semibold text-foreground">Static QR codes never expire.</strong> Unlike dynamic QR codes that rely on a redirect server (and stop working if you cancel a subscription), static codes encode data directly into the pattern. The code printed on your business cards today will still work in ten years.
            </p>
            <p>
              We built this tool because most "free" generators hide features behind paywalls, force account creation, cap you to low-resolution downloads, or add watermarks. Our philosophy: generating a high-quality QR code should be instant, completely free, and frictionless — with no strings attached.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t py-10 sm:py-20">
        <div className="container grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="heading-section">Frequently Asked Questions</h2>
            <Link href="/faq" className="btn btn-outline mt-5 hidden lg:inline-flex">
              See all questions
            </Link>
          </div>
          <div>
            <FaqList items={faqData.slice(0, 7)} />
            <Link href="/faq" className="btn btn-outline mt-6 w-full lg:hidden">
              See all questions
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
