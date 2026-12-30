import { Link } from "wouter";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { getQrTypePath, qrTypes } from "@/data/qr-types";
import { SITE_DOMAIN, SITE_NAME } from "@/lib/site";

const link = "inline-flex min-h-10 items-center text-base text-muted-foreground hover:text-foreground hover:underline";

const resources = [
  { href: "/blog", label: "Guides" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted">
      <div className="container py-12">
        <div className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Link href="/" aria-label={`${SITE_NAME} home`} className="inline-block rounded-lg">
              <BrandLockup logoSize={36} />
            </Link>
            <p className="mt-4 max-w-xs text-base text-muted-foreground">
              Free QR codes with no sign-up and no watermarks. Made in your browser, so your details stay with you.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <h2 className="mb-2 text-base font-bold">QR code types</h2>
              <ul className="sm:columns-2">
                {qrTypes.map((type) => (
                  <li key={type.id}>
                    <Link href={getQrTypePath(type.slug)} className={link}>
                      {type.label} QR Code
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-2 text-base font-bold">Help</h2>
              <ul>
                {resources.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <p className="mt-10 border-t pt-6 text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {SITE_DOMAIN}
        </p>
      </div>
    </footer>
  );
}
