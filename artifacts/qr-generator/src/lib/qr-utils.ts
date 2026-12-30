import { SITE_ORIGIN } from "@/lib/site";

/** WiFi QR fields treat \ ; , : and " as special, so they must be backslash-escaped. */
function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/** Escape an iCalendar text value (RFC 5545). */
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

export function formatQRData(type: string, values: any): string {
  if (!values) return SITE_ORIGIN;

  switch (type) {
    case 'url':
      return values.url || SITE_ORIGIN;
      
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
      return `mailto:${email}${subject}${body}`;
      
    case 'phone':
      return `tel:${values.phone || ""}`;
      
    case 'sms':
      return `SMSTO:${values.phone || ""}:${values.message || ""}`;
      
    case 'whatsapp':
      const waPhone = (values.phone || "").replace(/[^0-9]/g, "");
      const waText = values.message ? `?text=${encodeURIComponent(values.message)}` : "";
      return `https://wa.me/${waPhone}${waText}`;
      
    case 'vcard':
      return `BEGIN:VCARD
VERSION:3.0
N:${values.lastName || ""};${values.firstName || ""};;;
FN:${values.firstName || ""} ${values.lastName || ""}
ORG:${values.organization || ""}
TITLE:${values.jobTitle || ""}
TEL;TYPE=WORK,VOICE:${values.phone || ""}
EMAIL:${values.email || ""}
URL:${values.website || ""}
ADR;TYPE=WORK:;;${values.address || ""};;;;
END:VCARD`;
      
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
