import { useSEO } from "@/hooks/useSEO";
import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SITE_EMAIL, SITE_NAME } from "@/lib/site";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  useSEO({
    title: `Contact | ${SITE_NAME} — Free QR Code Generator Support`,
    description: "Questions about our free QR code generator? Send us a message. We typically respond within 24 hours.",
    canonicalPath: "/contact",
    ogImage: "og-contact",
  });

  // There is no server to receive messages, so open the visitor's email app with everything filled in.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `Message from ${form.get("name")}`;
    window.location.href = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(String(form.get("message")))}`;
    setSent(true);
  };

  return (
    <>
      <PageHeader title="Contact Us" narrow>
        <p>Have a question, feedback, or a feature request? We'd love to hear from you.</p>
      </PageHeader>
      <div className="container pb-16 sm:pb-20">
        <form className="mx-auto max-w-3xl space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">
              Your name
            </label>
            <input id="name" name="name" autoComplete="name" className="field" required />
          </div>
          <div>
            <label htmlFor="message" className="mb-1.5 block text-sm font-semibold">
              Message
            </label>
            <textarea id="message" name="message" rows={7} className="field resize-y" required />
          </div>
          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            <Mail className="h-5 w-5" aria-hidden />
            Write in my email app
          </button>
          <p role={sent ? "status" : undefined} className="text-base text-muted-foreground">
            {sent
              ? "Press send in your email app to finish. If it didn't open, write to us at "
              : "This opens your email app with the message ready to send. You can also write to "}
            <a href={`mailto:${SITE_EMAIL}`} className="font-semibold text-accent-foreground underline">
              {SITE_EMAIL}
            </a>
            .
          </p>
        </form>
      </div>
    </>
  );
}
