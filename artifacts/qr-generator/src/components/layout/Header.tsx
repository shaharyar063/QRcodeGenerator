import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, Menu, PenLine } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BrandLockup } from "@/components/brand/BrandLockup";
import { getQrTypePath, qrTypes } from "@/data/qr-types";
import { SITE_NAME } from "@/lib/site";
import { scrollToHash } from "@/lib/scroll";

const HANDWRITTEN = "/#handwritten-qr";
const pageLinks = [
  { href: "/blog", label: "Guides" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const navLink =
  "inline-flex min-h-11 items-center gap-1 rounded-lg px-3 text-base font-semibold transition-colors hover:bg-secondary";
const menuLink = "flex min-h-12 items-center gap-3 rounded-lg px-3 text-base font-semibold hover:bg-secondary";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();
  const scrollAfterClose = useRef(false);

  const closeMenu = () => setMenuOpen(false);
  // From another page, HomePage scrolls to the section once it has loaded.
  const goToHandwritten = () => {
    if (location === "/") setTimeout(scrollToHash, 50);
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="container flex h-14 items-center sm:h-16 justify-between gap-4">
        <Link href="/" className="min-w-0 rounded-lg" aria-label={`${SITE_NAME} home`}>
          <BrandLockup logoSize={36} hideDomain />
        </Link>

        <nav aria-label="Main" className="hidden items-center md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger className={navLink}>
              QR types
              <ChevronDown className="h-4 w-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="grid w-[26rem] grid-cols-2 gap-1 rounded-xl p-2">
              {qrTypes.map((type) => (
                <DropdownMenuItem key={type.id} asChild className="min-h-11 cursor-pointer rounded-lg px-3 text-base font-medium">
                  <Link href={getQrTypePath(type.slug)}>
                    <type.icon className="h-5 w-5 text-primary" aria-hidden />
                    {type.label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link href={HANDWRITTEN} onClick={goToHandwritten} className={navLink}>
            Handwritten QR
          </Link>
          {pageLinks.map((link) => (
            <Link key={link.href} href={link.href} className={navLink}>
              {link.label}
            </Link>
          ))}
        </nav>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger
            aria-label="Open menu"
            className="-mr-2 flex h-12 w-12 items-center justify-center rounded-lg hover:bg-secondary md:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden />
          </SheetTrigger>
          <SheetContent
            side="right"
            // Returning focus to the menu button moves the page, so scroll to the section after that.
            onCloseAutoFocus={() => {
              if (scrollAfterClose.current) setTimeout(scrollToHash, 50);
              scrollAfterClose.current = false;
            }}
            className="w-[86vw] max-w-sm overflow-y-auto p-4 [&>button]:flex [&>button]:h-12 [&>button]:w-12 [&>button]:items-center [&>button]:justify-center [&>button]:right-2 [&>button]:top-2 [&>button>svg]:h-6 [&>button>svg]:w-6"
          >
            <SheetTitle className="flex h-10 items-center px-3 text-lg">Menu</SheetTitle>
            <SheetDescription className="sr-only">Links to every QR code type and page</SheetDescription>
            <nav aria-label="Main" className="mt-3">
              <div className="grid grid-cols-2 gap-1">
                {qrTypes.map((type) => (
                  <Link key={type.id} href={getQrTypePath(type.slug)} onClick={closeMenu} className={menuLink}>
                    <type.icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                    {type.label}
                  </Link>
                ))}
              </div>
              <div className="mt-3 border-t pt-3">
                <Link
                  href={HANDWRITTEN}
                  onClick={() => {
                    scrollAfterClose.current = true;
                    closeMenu();
                  }}
                  className={menuLink}
                >
                  <PenLine className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                  Handwritten QR
                </Link>
                {pageLinks.map((link) => (
                  <Link key={link.href} href={link.href} onClick={closeMenu} className={menuLink}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
