"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock, Instagram, Mail, MailCheck, Package } from "lucide-react";
import { ApiRequestError, submitInquiry, type InquiryPayload } from "@/services/api";
import { AuthAlert, AuthField, AuthSubmit, EMAIL_PATTERN } from "@/components/auth/AuthUI";

const SHOP_EMAIL = "Lusekaisoi98@gmail.com";
const INSTAGRAM = "https://instagram.com/Isoi_Luseka";

type Topic = InquiryPayload["topic"];
const TOPICS: Array<{ id: Topic; label: string; hint: string }> = [
  { id: "print", label: "Buying a print", hint: "Sizes, framing, availability" },
  { id: "commission", label: "Commission or licensing", hint: "Shoots, usage rights, collaborations" },
  { id: "order", label: "Help with an order", hint: "Payment, delivery, changes" },
  { id: "other", label: "Something else", hint: "Anything you’d like to ask" },
];

type Field = "name" | "email" | "phone" | "message" | "orderId";
type Errors = Partial<Record<Field, string>>;

const textareaClass =
  "block w-full min-h-[160px] resize-y rounded-lg border bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-white/30 transition " +
  "focus:outline-none focus:ring-2 focus:ring-[#c9a96e]/40 light:bg-white light:text-[#1A1A1A] light:placeholder:text-black/35";

const ContactForm = () => {
  const params = useSearchParams();
  const initialTopic = (TOPICS.find((t) => t.id === params.get("topic"))?.id ?? "print") as Topic;

  const [topic, setTopic] = useState<Topic>(initialTopic);
  const [form, setForm] = useState<Record<Field, string>>({
    name: "", email: "", phone: "", message: "", orderId: params.get("order") ?? "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (field: Field) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const mailtoFallback = () => {
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      form.phone && `Phone: ${form.phone}`,
      topic === "order" && form.orderId && `Order: #${form.orderId}`,
      "",
      form.message,
    ].filter((line) => line !== false && line !== "").join("\n");
    const topicLabel = TOPICS.find((t) => t.id === topic)?.label ?? "Inquiry";
    return `mailto:${SHOP_EMAIL}?subject=${encodeURIComponent(`${topicLabel} — ${form.name}`)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: Errors = {};
    if (!form.name.trim()) found.name = "Please enter your name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) found.email = "Please enter a valid email so we can reply.";
    if (form.message.trim().length < 10) found.message = "Please write a little more about your request.";
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      await submitInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        topic,
        order_id: topic === "order" ? form.orderId.trim() || undefined : undefined,
        message: form.message.trim(),
        website: honeypot,
      });
      setSent(true);
    } catch (error) {
      const fields = error instanceof ApiRequestError
        ? (error.payload as { fields?: Errors } | null)?.fields
        : undefined;
      if (fields) setErrors(fields);
      setFailure(error instanceof ApiRequestError && error.status === 429
        ? error.message
        : "Your message couldn’t be sent just now.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center light:border-black/10 light:bg-white sm:p-10" role="status">
        <MailCheck size={36} strokeWidth={1.4} className="mx-auto text-[#c9a96e]" aria-hidden="true" />
        <h2 className="mt-5 font-serif text-3xl">Message sent</h2>
        <p className="mx-auto mt-3 max-w-sm text-white/60 light:text-black/60">
          Thank you, {form.name.trim().split(/\s+/)[0]}. We’ll reply to <strong className="text-white light:text-black">{form.email.trim()}</strong>, usually within 48 hours.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/pages/gallery" className="inline-flex h-11 items-center rounded-lg bg-[#c9a96e] px-5 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">
            Back to the gallery
          </Link>
          <button
            type="button"
            onClick={() => { setSent(false); setForm((f) => ({ ...f, message: "" })); }}
            className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 text-sm font-medium light:border-black/15"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 light:border-black/10 light:bg-white sm:p-8">
      {failure && (
        <AuthAlert kind="error" title={failure}>
          You can also <a href={mailtoFallback()} className="font-semibold underline underline-offset-4">email us directly</a>. Your message will be filled in for you.
        </AuthAlert>
      )}

      <fieldset>
        <legend className="mb-3 text-sm font-medium text-white/85 light:text-black/80">What can we help with?</legend>
        <div className="grid gap-2 sm:grid-cols-2" role="radiogroup">
          {TOPICS.map(({ id, label, hint }) => {
            const active = topic === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTopic(id)}
                className={`rounded-lg border px-4 py-3 text-left transition ${
                  active
                    ? "border-[#c9a96e] bg-[#c9a96e]/10"
                    : "border-white/12 hover:border-white/30 light:border-black/12 light:hover:border-black/30"
                }`}
              >
                <span className="block text-sm font-semibold">{label}</span>
                <span className="mt-0.5 block text-xs text-white/50 light:text-black/50">{hint}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <AuthField id="contact-name" label="Your name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        <AuthField id="contact-email" label="Email" type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <AuthField id="contact-phone" label="Phone (optional)" type="tel" inputMode="tel" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" placeholder="0712 345 678" />
        {topic === "order" && (
          <AuthField id="contact-order" label="Order number (optional)" inputMode="numeric" value={form.orderId} onChange={set("orderId")} placeholder="e.g. 54" />
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-white/85 light:text-black/80">Message</label>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(event) => set("message")(event.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          placeholder={topic === "commission" ? "Tell us about the shoot or how you’d like to use the image, plus dates and budget if you have them." : "How can we help?"}
          className={`${textareaClass} ${errors.message ? "border-rose-400/70" : "border-white/15 focus:border-[#c9a96e] light:border-black/15 light:focus:border-[#8a6a35]"}`}
        />
        {errors.message && <p id="contact-message-error" className="mt-1.5 text-[0.8rem] text-rose-400 light:text-rose-700">{errors.message}</p>}
      </div>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(event) => setHoneypot(event.target.value)}
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
        aria-hidden="true"
      />

      <AuthSubmit loading={sending} loadingText="Sending…">Send message</AuthSubmit>
    </form>
  );
};

const ContactPage = () => (
  <main className="min-h-[100svh] bg-[#070708] px-5 pb-20 pt-28 text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] sm:px-8 md:pt-36">
    <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
      <section>
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">Inquiries</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">Let’s talk</h1>
        <p className="mt-4 max-w-md leading-relaxed text-white/60 light:text-black/60">
          Questions about a print, a commission, licensing an image or an existing order. Send a message and Isoi will get back to you personally.
        </p>

        <ul className="mt-8 space-y-5">
          <li className="flex gap-4">
            <Clock size={20} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Replies within 48 hours</p>
              <p className="text-sm text-white/55 light:text-black/55">Usually much sooner.</p>
            </div>
          </li>
          <li className="flex gap-4">
            <Mail size={20} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Email</p>
              <a href={`mailto:${SHOP_EMAIL}`} className="text-sm text-white/70 underline-offset-4 hover:underline light:text-black/70">{SHOP_EMAIL}</a>
            </div>
          </li>
          <li className="flex gap-4">
            <Instagram size={20} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Instagram</p>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="text-sm text-white/70 underline-offset-4 hover:underline light:text-black/70">@Isoi_Luseka</a>
            </div>
          </li>
          <li className="flex gap-4">
            <Package size={20} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
            <div>
              <p className="font-semibold">Already ordered?</p>
              <p className="text-sm text-white/55 light:text-black/55">
                Track it in <Link href="/account" className="underline underline-offset-4">your account</Link> or from the link in your order email.
              </p>
            </div>
          </li>
        </ul>
      </section>

      <Suspense fallback={<div className="h-[560px] animate-pulse rounded-2xl bg-white/[0.04] light:bg-black/[0.04]" />}>
        <ContactForm />
      </Suspense>
    </div>
  </main>
);

export default ContactPage;
