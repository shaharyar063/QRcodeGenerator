import { Link } from "wouter";

export function CreateCta() {
  return (
    <section className="mt-14 rounded-2xl bg-foreground p-6 text-background sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
      <div>
        <h2 className="text-2xl font-bold">Create your free QR code</h2>
        <p className="mt-1 text-base text-background/75">No sign-up, no watermark, and it never expires.</p>
      </div>
      <Link href="/" className="btn btn-primary mt-5 w-full shrink-0 sm:mt-0 sm:w-auto">
        Create a QR code
      </Link>
    </section>
  );
}
