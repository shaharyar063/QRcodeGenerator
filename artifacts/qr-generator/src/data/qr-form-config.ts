export type QRFormData = Record<string, string | boolean | undefined>;

export interface QRField {
  key: string;
  label: string;
  type?: "text" | "url" | "email" | "tel" | "password" | "textarea" | "select" | "checkbox" | "datetime-local";
  placeholder?: string;
  hint?: string;
  required?: boolean;
  /** Share a row with the next half-width field. */
  half?: boolean;
  inputMode?: "decimal";
  options?: { value: string; label: string }[];
  hiddenWhen?: (data: QRFormData) => boolean;
}

export interface QRFormProblem {
  field: string;
  message: string;
}

const text = (data: QRFormData, key: string) => String(data[key] ?? "").trim();

function requireText(data: QRFormData, field: string, message: string): QRFormProblem | null {
  return text(data, field) ? null : { field, message };
}

function requirePhone(data: QRFormData): QRFormProblem | null {
  const digits = text(data, "phone").replace(/\D/g, "");
  if (!digits) return { field: "phone", message: "Enter a phone number." };
  return digits.length < 3 ? { field: "phone", message: "That number is too short." } : null;
}

function checkEmail(data: QRFormData): QRFormProblem | null {
  return /^\S+@\S+$/.test(text(data, "email"))
    ? null
    : { field: "email", message: "Enter an email address, like hello@example.com." };
}

function checkCoordinate(data: QRFormData, field: string, limit: number, name: string): QRFormProblem | null {
  const value = text(data, field);
  if (value && Math.abs(Number(value)) <= limit) return null;
  return { field, message: `Enter a ${name} between -${limit} and ${limit}.` };
}

export const qrTypeFormConfig: Record<
  string,
  { fields: QRField[]; check: (data: QRFormData) => QRFormProblem | null }
> = {
  url: {
    fields: [
      {
        key: "url",
        label: "Website address",
        type: "url",
        placeholder: "example.com",
        hint: "Paste any link: a website, menu, video or social profile.",
        required: true,
      },
    ],
    check: (data) => requireText(data, "url", "Enter a website address."),
  },
  wifi: {
    fields: [
      { key: "ssid", label: "Network name", placeholder: "My Home WiFi", hint: "Exactly as it appears on your phone.", required: true },
      {
        key: "password",
        label: "Password",
        type: "password",
        placeholder: "WiFi password",
        hiddenWhen: (data) => data.security === "nopass",
      },
      {
        key: "security",
        label: "Security",
        type: "select",
        options: [
          { value: "WPA", label: "WPA / WPA2 (most routers)" },
          { value: "WEP", label: "WEP (older routers)" },
          { value: "nopass", label: "No password" },
        ],
      },
      { key: "hidden", label: "This network is hidden", type: "checkbox" },
    ],
    check: (data) =>
      requireText(data, "ssid", "Enter your network name.") ??
      (data.security === "nopass"
        ? null
        : requireText(data, "password", "Enter the password, or choose “No password” below.")),
  },
  email: {
    fields: [
      { key: "email", label: "Send to", type: "email", placeholder: "hello@example.com", required: true },
      { key: "subject", label: "Subject", placeholder: "Question about my order" },
      { key: "body", label: "Message", type: "textarea", placeholder: "Text that is already filled in" },
    ],
    check: checkEmail,
  },
  phone: {
    fields: [
      {
        key: "phone",
        label: "Phone number",
        type: "tel",
        placeholder: "+1 234 567 8900",
        hint: "Include the country code so it works from anywhere.",
        required: true,
      },
    ],
    check: requirePhone,
  },
  sms: {
    fields: [
      { key: "phone", label: "Send to", type: "tel", placeholder: "+1 234 567 8900", hint: "Include the country code.", required: true },
      { key: "message", label: "Message", type: "textarea", placeholder: "Text that is already filled in" },
    ],
    check: requirePhone,
  },
  vcard: {
    fields: [
      { key: "firstName", label: "First name", required: true, half: true },
      { key: "lastName", label: "Last name", half: true },
      { key: "phone", label: "Phone", type: "tel", placeholder: "+1 234 567 8900", half: true },
      { key: "email", label: "Email", type: "email", placeholder: "name@example.com", half: true },
      { key: "organization", label: "Company", half: true },
      { key: "jobTitle", label: "Job title", half: true },
      { key: "website", label: "Website", type: "url", placeholder: "example.com" },
      { key: "address", label: "Address" },
    ],
    check: (data) =>
      text(data, "lastName") ? null : requireText(data, "firstName", "Enter a name for the contact."),
  },
  whatsapp: {
    fields: [
      {
        key: "phone",
        label: "WhatsApp number",
        type: "tel",
        placeholder: "+1 234 567 8900",
        hint: "WhatsApp needs the country code.",
        required: true,
      },
      { key: "message", label: "Message", type: "textarea", placeholder: "Text that is already filled in" },
    ],
    check: requirePhone,
  },
  text: {
    fields: [
      {
        key: "text",
        label: "Your text",
        type: "textarea",
        placeholder: "Type anything",
        hint: "Shows on the phone without internet. Shorter text scans faster.",
        required: true,
      },
    ],
    check: (data) => requireText(data, "text", "Enter some text."),
  },
  location: {
    fields: [
      { key: "latitude", label: "Latitude", placeholder: "40.7128", inputMode: "decimal", required: true, half: true },
      { key: "longitude", label: "Longitude", placeholder: "-74.0060", inputMode: "decimal", required: true, half: true },
    ],
    check: (data) =>
      checkCoordinate(data, "latitude", 90, "latitude") ?? checkCoordinate(data, "longitude", 180, "longitude"),
  },
  event: {
    fields: [
      { key: "eventName", label: "Event name", placeholder: "Summer party", required: true },
      { key: "startDate", label: "Starts", type: "datetime-local", required: true, half: true },
      { key: "endDate", label: "Ends", type: "datetime-local", half: true },
      { key: "location", label: "Place", placeholder: "12 Main Street" },
      { key: "description", label: "Details", type: "textarea" },
    ],
    check: (data) =>
      requireText(data, "eventName", "Enter the event name.") ??
      requireText(data, "startDate", "Choose when the event starts.") ??
      (text(data, "endDate") && text(data, "endDate") < text(data, "startDate")
        ? { field: "endDate", message: "The end must be after the start." }
        : null),
  },
};
