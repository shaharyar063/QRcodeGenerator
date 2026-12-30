import { SITE_ORIGIN } from "@/lib/site";

/** WiFi QR fields treat \ ; , : and " as special, so they must be backslash-escaped. */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/** Escape an iCalendar or vCard text value. */
function escapeICalText(value: string): string {
  return value
    .replace(/([\\;,])/g, "\\$1")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/**
 * "2025-06-01T18:30" -> "20250601T183000". No "Z" suffix: the time is the event's
 * local time, so calendars show exactly what was entered.
 */
function formatICalDateTime(value: string): string {
  const digits = value.replace(/[-:]/g, "");
  return digits.length === 13 ? `${digits}00` : digits.substring(0, 15);
}

/** "example.com" -> "https://example.com". Without a scheme many phones show the link as plain text. */
export function normalizeUrl(value: string): string {
  const url = value.trim();
  if (!url || /^[a-z][a-z0-9+.-]*:\/\//i.test(url) || /^(mailto|tel|sms|smsto|geo):/i.test(url)) return url;
  return `https://${url}`;
}

function cleanPhone(value: string): string {
  return value.replace(/[^\d+*#,;]/g, "");
}

export function formatQRData(type: string, values: any): string {
  if (!values) return SITE_ORIGIN;

  switch (type) {
    case 'url':
      return normalizeUrl(values.url || "") || SITE_ORIGIN;
      
    case 'wifi':
      const ssid = escapeWifi(values.ssid || "");
      const password = escapeWifi(values.password || "");
      const security = values.security || "WPA";
      const hidden = values.hidden ? "true" : "false";
      return `WIFI:T:${security};S:${ssid};P:${password};H:${hidden};;`;
      
    case 'email':
      const email = values.email || "";
      const subject = values.subject ? `?subject=${encodeURIComponent(values.subject)}` : "";
      const body = values.body ? `${subject ? '&' : '?'}body=${encodeURIComponent(values.body)}` : "";
      return `mailto:${email.trim()}${subject}${body}`;
      
    case 'phone':
      return `tel:${cleanPhone(values.phone || "")}`;
      
    case 'sms':
      return `SMSTO:${cleanPhone(values.phone || "")}:${values.message || ""}`;
      
    case 'whatsapp':
      const waPhone = (values.phone || "").replace(/[^0-9]/g, "");
      const waText = values.message ? `?text=${encodeURIComponent(values.message)}` : "";
      return `https://wa.me/${waPhone}${waText}`;
      
    case 'vcard':
      const first = escapeICalText(values.firstName || "");
      const last = escapeICalText(values.lastName || "");
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${last};${first};;;`,
        `FN:${[first, last].filter(Boolean).join(" ")}`,
        values.organization && `ORG:${escapeICalText(values.organization)}`,
        values.jobTitle && `TITLE:${escapeICalText(values.jobTitle)}`,
        values.phone && `TEL;TYPE=WORK,VOICE:${cleanPhone(values.phone)}`,
        values.email && `EMAIL:${values.email.trim()}`,
        values.website && `URL:${normalizeUrl(values.website)}`,
        values.address && `ADR;TYPE=WORK:;;${escapeICalText(values.address)};;;;`,
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
      
    case 'text':
      return values.text || "Hello World";
      
    case 'location':
      return `geo:${values.latitude || "0"},${values.longitude || "0"}`;
      
    case 'event':
      // Leave out empty fields: a blank DTSTART or DTEND makes the whole event invalid.
      return [
        "BEGIN:VEVENT",
        `SUMMARY:${escapeICalText(values.eventName || "")}`,
        values.startDate && `DTSTART:${formatICalDateTime(values.startDate)}`,
        values.endDate && `DTEND:${formatICalDateTime(values.endDate)}`,
        values.location && `LOCATION:${escapeICalText(values.location)}`,
        values.description && `DESCRIPTION:${escapeICalText(values.description)}`,
        "END:VEVENT",
      ]
        .filter(Boolean)
        .join("\n");
      
    default:
      return SITE_ORIGIN;
  }
}
