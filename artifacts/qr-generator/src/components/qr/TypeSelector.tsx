import { useEffect, useRef, type MouseEvent } from "react";
import { Link } from "wouter";
import { getQrTypePath, qrTypes } from "@/data/qr-types";
import { cn } from "@/lib/utils";

interface TypeSelectorProps {
  activeType: string;
  /** Switch in place instead of opening the type's own page. */
  onSelect?: (type: string) => void;
}

export function TypeSelector({ activeType, onSelect }: TypeSelectorProps) {
  const rowRef = useRef<HTMLElement>(null);

  // On phones the row scrolls sideways: keep the chosen type in sight.
  useEffect(() => {
    const row = rowRef.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="true"]');
    if (row && chip) row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2;
  }, [activeType]);

  const handleClick = (event: MouseEvent, typeId: string) => {
    const opensNewTab = event.metaKey || event.ctrlKey || event.shiftKey;
    if (!onSelect || opensNewTab) return;
    event.preventDefault();
    onSelect(typeId);
  };

  return (
    <nav
      ref={rowRef}
      aria-label="QR code type"
      data-testid="type-tab-row"
      className="no-scrollbar relative flex gap-1 overflow-x-auto p-2 lg:grid lg:grid-cols-10"
    >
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
              "flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition-colors lg:px-1",
              isActive ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", !isActive && "text-primary")} aria-hidden />
            {type.label}
          </Link>
        );
      })}
    </nav>
  );
}
