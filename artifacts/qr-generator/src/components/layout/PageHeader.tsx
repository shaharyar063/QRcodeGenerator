import type { ReactNode } from "react";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  children?: ReactNode;
  crumbs?: { label: string; href?: string }[];
  /** Match the width of the content below. */
  narrow?: boolean;
}

export function PageHeader({ title, children, crumbs, narrow }: PageHeaderProps) {
  return (
    <div className="container pt-3 pb-3 sm:pt-6 sm:pb-6">
      <div className={cn(narrow && "mx-auto max-w-3xl")}>
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-1.5 sm:mb-3">
            <ol className="flex items-center gap-1 text-sm text-muted-foreground">
              {crumbs.map((crumb, index) => (
                <li key={crumb.label} className={cn("flex items-center gap-1", !crumb.href && "min-w-0")}>
                  {index > 0 && <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />}
                  {crumb.href ? (
                    <Link href={crumb.href} className="hover:text-foreground hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="truncate">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="heading-page">{title}</h1>
        {children && <div className="mt-1 max-w-2xl text-sm sm:mt-2 sm:text-lg text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}
