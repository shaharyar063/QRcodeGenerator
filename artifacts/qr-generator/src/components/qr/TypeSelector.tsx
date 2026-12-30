import type { MouseEvent } from "react";
import { Link } from "wouter";
import { getQrTypePath, qrTypes } from "@/data/qr-types";
import { cn } from "@/lib/utils";

interface TypeSelectorProps {
  activeType: string;
  /** Switch in place instead of opening the type's own page. */
  onSelect?: (type: string) => void;
}

export function TypeSelector({ activeType, onSelect }: TypeSelectorProps) {
  const handleClick = (event: MouseEvent, typeId: string) => {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!onSelect || opensNewTab) return;
    event.preventDefault();
    onSelect(typeId);
  };

  return (
    <nav aria-label="QR code type" className="grid grid-cols-5 gap-1.5 sm:gap-2" data-testid="type-tab-row">
      {qrTypes.map((type) => {
        const isActive = activeType === type.id;
        const Icon = type.icon;
        return (
          <Link
            key={type.id}
            href={getQrTypePath(type.slug)}
            onClick={(event) => handleClick(event, type.id)}
            aria-current={isActive ? "true" : undefined}
            data-testid={`button-qr-type-${type.id}`}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg text-[11px] font-semibold transition-colors sm:text-sm",
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
            {type.label}
          </Link>
        );
      })}
    </nav>
  );
}
