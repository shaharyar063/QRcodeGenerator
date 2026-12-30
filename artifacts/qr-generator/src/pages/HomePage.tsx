import type { CSSProperties } from "react";
import { QRGenerator } from "@/components/qr/QRGenerator";
import DoodleQr from "@/components/qr/DoodleQr";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ShieldCheck, Zap, Download, Paintbrush, Users, Globe, Lock } from "lucide-react";
import { qrTypes } from "@/data/qr-types";
import { faqData } from "@/data/faq";
import { HowToCreateSection } from "@/components/home/HowToCreateSection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useSEO } from "@/hooks/useSEO";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

const doodleQrTheme = {
  "--dq-accent": "hsl(var(--primary))",
  "--dq-on-accent": "hsl(var(--primary-foreground))",
  "--dq-bg": "hsl(var(--card))",
  "--dq-soft": "hsl(var(--muted))",
  "--dq-line": "hsl(var(--border))",
  "--dq-text": "hsl(var(--foreground))",
  "--dq-muted": "hsl(var(--muted-foreground))",
  "--dq-stage": "hsl(var(--muted))",
} as CSSProperties;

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

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <section
        id="create-qr"
        className="pt-8 pb-12 md:pt-10 md:pb-14 px-4 scroll-mt-4 bg-gradient-to-b from-muted/50 via-background to-background"
      >
        <div className="container mx-auto text-center mb-8 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground mb-4">
            Free QR Code Generator
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-snug sm:leading-relaxed">
            Create custom QR codes for URLs, WiFi, vCards, WhatsApp, email and more.
            No account needed. Download PNG, SVG, or JPEG instantly.
          </p>
        </div>

        <div className="container mx-auto px-0 md:px-4">
          <QRGenerator />
        </div>
      </section>

      {/* Handwritten QR tool */}
      <section id="handwritten-qr" className="py-14 bg-background border-t scroll-mt-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Handwritten QR Code Generator</h2>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Write a message and turn the writing itself into a working QR code. Add your link, type a few words, and download the picture. You can also trace your own, or pick paint, critters, icons or scribble.
            </p>
          </div>

          <div style={doodleQrTheme}>
            <DoodleQr />
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="py-10 border-y bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: ShieldCheck, label: "No Signup Required", sub: "Start creating instantly" },
              { icon: Zap, label: "Free Forever", sub: "Codes never expire" },
              { icon: Download, label: "High Quality Exports", sub: "PNG, SVG & JPEG" },
              { icon: Paintbrush, label: "Fully Customizable", sub: "Colors, logos & styles" },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-foreground">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QR Types Grid */}
      <section className="py-14 bg-background">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">10 QR Code Types — All Free</h2>
            <p className="text-sm text-muted-foreground">URL, WiFi, vCard, WhatsApp, Email, SMS, Phone, Location, Event, and Text.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {qrTypes.map((type) => (
              <Link
                key={type.id}
                href={`/qr-code-generator/${type.slug}`}
                className="group flex flex-col items-center p-4 text-center rounded-lg border bg-card hover:border-foreground/20 hover:bg-muted/50 transition-all duration-150"
                data-testid={`link-qr-type-${type.id}`}
              >
                <div className="w-9 h-9 bg-muted rounded-lg flex items-center justify-center mb-2.5 group-hover:bg-foreground group-hover:text-background transition-colors">
                  <type.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-sm mb-0.5">{type.label} QR Code</h3>
                <p className="text-xs text-muted-foreground leading-snug">{type.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HowToCreateSection />

      {/* Why Us — SEO content block targeting competitor weaknesses */}
      <section className="py-14 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-3 text-center">Why Use Our QR Code Generator?</h2>
          <p className="text-center text-sm text-muted-foreground mb-10 max-w-2xl mx-auto">
            Most "free" generators push paywalls, force account creation, or watermark your downloads. We don't.
          </p>

          <div className="grid sm:grid-cols-2 gap-6">
            {[
              {
                icon: Lock,
                title: "Truly Free — No Upsells",
                desc: "Every feature is free. No \"Pro\" badge blocking SVG downloads. No subscription. No credit card. We mean it."
              },
              {
                icon: ShieldCheck,
                title: "Privacy-First, No Tracking",
                desc: "Static QR codes encode data directly — no redirect server, no scan tracking, no third-party dependency. Your data stays yours."
              },
              {
                icon: Zap,
                title: "Static Codes Last Forever",
                desc: "Our codes are static: the destination is baked into the pattern. They work indefinitely — not until you cancel a subscription."
              },
              {
                icon: Globe,
                title: "Works on Every Device",
                desc: "iPhone, Android, tablets, and desktop browsers. No app download required. Scan natively with the built-in camera app."
              },
              {
                icon: Paintbrush,
                title: "Professional Quality",
                desc: "Download in SVG vector format — infinitely scalable for any print size from business cards to large-format banners."
              },
              {
                icon: Users,
                title: "10 QR Code Types",
                desc: "URL, WiFi, vCard, WhatsApp, Email, SMS, Phone, Location, Event, and Text — all supported for free in one tool."
              }
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-5 rounded-xl border bg-card">
                <div className="w-9 h-9 bg-muted rounded-lg flex items-center justify-center text-foreground flex-shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm mb-1">{title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Content — targeting "qr code generator" informational intent */}
      <section className="py-14 bg-muted/30 border-y">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">About QR Codes</h2>
          <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
            <p>
              A QR (Quick Response) code is a two-dimensional barcode that stores information in a grid of black and white squares. Smartphones read them instantly with the built-in camera — no separate app required on iPhone (iOS 11+) or most Android devices. They can encode URLs, WiFi credentials, contact details, calendar events, plain text, and much more.
            </p>
            <p>
              QR codes bridge the physical and digital worlds. Whether you are a restaurant owner sharing a digital menu, a professional handing out business cards, or an event organizer streamlining check-ins, a reliable QR code generator is essential. Our tool supports all 10 major QR code types — and every one of them is free.
            </p>
            <p>
              <strong className="text-foreground">Static QR codes never expire.</strong> Unlike dynamic QR codes that rely on a redirect server (and stop working if you cancel a subscription), static codes encode data directly into the pattern. The code printed on your business cards today will still work in ten years.
            </p>
            <p>
              We built this tool because most "free" generators hide features behind paywalls, force account creation, cap you to low-resolution downloads, or add watermarks. Our philosophy: generating a high-quality QR code should be instant, completely free, and frictionless — with no strings attached.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 bg-card border-t">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Frequently Asked Questions</h2>
            <p className="text-sm text-muted-foreground">Common questions about QR codes and our free generator.</p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqData.slice(0, 7).map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-sm font-medium">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="text-center mt-6">
            <Button variant="outline" size="sm" asChild>
              <Link href="/faq">View All FAQs</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
