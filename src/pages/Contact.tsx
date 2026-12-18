import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { company } from "@/lib/company";
import { inquiriesConfigured } from "@/lib/firebase-config";
import { limits, sendInquiry, topics, type Topic } from "@/lib/inquiry";

const field =
  "mt-2 block w-full rounded-md border border-input bg-background px-3 py-2.5 text-base shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/40";
const labelClass = "block text-sm font-medium text-foreground";

type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; name: string } | { state: "error"; message: string };

const isTopic = (v: string | null): v is Topic => topics.some((t) => t.value === v);

const Contact = () => {
  const [params] = useSearchParams();
  const [topic, setTopic] = useState<Topic>(() => {
    const value = params.get("topic");
    return isTopic(value) ? value : "engagement";
  });
  const [completed, setCompleted] = useState(0);
  function updateProgress(event: FormEvent<HTMLFormElement>) {
    const required = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[required]"));
    setCompleted(required.filter(field => field.value.trim() && field.validity.valid).length);
  }
  const [status, setStatus] = useState<Status>({ state: "idle" });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    // A field people can't see: anything typed into it came from a bot
    if (String(data.get("website") ?? "")) {
      setStatus({ state: "sent", name: "" });
      return;
    }
    const inquiry = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      organization: String(data.get("organization") ?? "").trim(),
      topic: String(data.get("topic")) as Topic,
      body: String(data.get("body") ?? "").trim(),
    };
    if (!inquiriesConfigured()) {
      setStatus({ state: "error", message: `The form isn't connected yet. Please email ${company.email} for now.` });
      return;
    }
    setStatus({ state: "sending" });
    try {
      await sendInquiry(inquiry);
      form.reset();
      setCompleted(0);
      setStatus({ state: "sent", name: inquiry.name.split(" ")[0] });
    } catch {
      setStatus({ state: "error", message: `Your message didn't go through. Please try again, or email ${company.email}.` });
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={topic === "training" ? "Ask about the AI Lab" : topic === "support" ? "Product help" : "Get in touch"}
        aside={
          <svg data-sent={status.state === "sent"} aria-hidden="true" viewBox="0 0 380 160" className="mail-route" fill="none" stroke="currentColor">
            <path d="M6 135C96 135 183 73 151 52C119 30 81 119 178 119Q233 119 285 68" strokeDasharray="5 7" strokeWidth="2" />
            <g>
              <path d="m250 39 111-29-46 105-15-50zM300 65l61-55" strokeWidth="2.5" strokeLinejoin="round" />
              <path d="m300 65 15 50 46-105z" opacity=".15" fill="currentColor" />
            </g>
          </svg>
        }
      />

      <section className="page-section-sm" data-tone="read">
        <div className="page-container grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
          {status.state === "sent" ? (
            <div className="ruled-card p-8" role="status">
              <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mt-4">Thanks{status.name ? `, ${status.name}` : ""}. We got your message.</h2>
              <p className="mt-3 leading-relaxed text-muted-foreground">We’ll reply from {company.email}.</p>
              <Button className="mt-6" variant="outline" onClick={() => setStatus({ state: "idle" })}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} onInput={updateProgress} className="inquiry-form grid gap-5" aria-label="Contact form">
              <div className="flex items-center gap-5">
                <div className="relative mx-3 h-px flex-1 border-t border-dashed border-slate-400" aria-hidden="true">
                  <motion.span initial={false} className="absolute -top-3 -ml-3 grid h-6 w-6 place-items-center bg-white text-primary"
                    animate={{ left: `${100 * completed / 3}%`, rotate: completed === 3 ? -10 : 30 }}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}>
                    <Send size={20} />
                  </motion.span>
                </div>
                <span className="font-mono text-xs text-muted-foreground">{completed} / 3 required</span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelClass}>
                  Name
                  <input name="name" required maxLength={limits.name} autoComplete="name" className={field} />
                </label>
                <label className={labelClass}>
                  Email
                  <input name="email" type="email" required maxLength={limits.email} autoComplete="email" className={field} />
                </label>
              </div>
              <label className={labelClass}>
                Company or team <span className="font-normal text-muted-foreground">(optional)</span>
                <input name="organization" maxLength={limits.organization} autoComplete="organization" className={field} />
              </label>
              <label className={labelClass}>
                What's it about?
                <select name="topic" value={topic} onChange={event => setTopic(event.target.value as Topic)} className={field}>
                  {topics.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                Message
                <textarea
                  name="body"
                  required
                  minLength={10}
                  maxLength={limits.body}
                  rows={4}
                  className={field}
                  placeholder={topic === "training" ? "What would you like to try in the lab?" : topic === "support" ? "Which app are you using? What happened?" : "What are you working on?"}
                />
              </label>
              {/* Honeypot: hidden from people and screen readers, filled in only by bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {status.state === "error" && (
                <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {status.message}
                </p>
              )}
              <div>
                <Button type="submit" size="lg" disabled={status.state === "sending"}>
                  {status.state === "sending" ? "Sending…" : "Send message"}
                </Button>
              </div>
            </form>
          )}

          <aside className="space-y-6 self-start rounded-2xl border bg-muted px-6 py-7">
            <div>
              <p className="eyebrow mb-3">Help &amp; privacy</p>
              <Link to="/support" className="arrow-link">
                Product support <ArrowRight />
              </Link>
            </div>
            <div>
              <p className="eyebrow mb-3">Email</p>
              <a href={`mailto:${company.email}`} className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">
                {company.email}
              </a>
            </div>
            <div>
              <p className="eyebrow mb-3">Mail</p>
              <address className="not-italic leading-relaxed text-muted-foreground">
                {company.mailingAddress.slice(1).map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
};

export default Contact;
