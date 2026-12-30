import { faqData } from "@/data/faq";
import { useSEO } from "@/hooks/useSEO";
import { CreateCta } from "@/components/layout/CreateCta";
import { FaqList } from "@/components/layout/FaqList";
import { PageHeader } from "@/components/layout/PageHeader";
import { Link } from "wouter";

export default function FaqPage() {
  useSEO({
    title: "QR Code FAQ — Do QR Codes Expire? Are They Safe? How to Scan?",
    description: "Answers to the most common QR code questions: do QR codes expire, are they safe to scan, static vs dynamic, how to scan on iPhone and Android, and more.",
    canonicalPath: "/faq",
    ogImage: "og-faq",
    keywords: "do qr codes expire, are qr codes safe, how to scan qr code, qr code faq, qr code questions, static vs dynamic qr code",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqData.map(faq => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    }
  });

  return (
    <>
      <PageHeader title="QR Code Frequently Asked Questions" narrow>
        <p>
          Everything you need to know about QR codes — how they work, whether they expire, how to scan them, and how to create one for free.
        </p>
      </PageHeader>
      <div className="container pb-16 sm:pb-20">
        <div className="mx-auto max-w-3xl">
          <FaqList items={faqData} />
          <p className="mt-6 text-base text-muted-foreground">
            Didn't find your answer?{" "}
            <Link href="/contact" className="font-semibold text-accent-foreground underline">
              Contact us
            </Link>
          </p>
          <CreateCta />
        </div>
      </div>
    </>
  );
}
