import { CheckCircle2, Facebook, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CLUB_LOGO_URL, SITE_INFO } from '../data/siteContent';
import { ApiRequestError } from '../services/api';
import { submitContact } from '../services/contact';
import type { FieldErrors } from '../types/api';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';

  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: initialSubject,
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialSubject) {
      setValues((prev) => ({ ...prev, subject: initialSubject }));
    }
  }, [initialSubject]);

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!values.name.trim()) errs.name = ['Please enter your name.'];
    if (!values.email.trim()) {
      errs.email = ['Please enter your email address.'];
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      errs.email = ['Please enter a valid email address.'];
    }
    if (!values.subject.trim()) errs.subject = ['Please enter a subject.'];
    if (!values.message.trim()) errs.message = ['Please enter your message.'];
    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitted(false);

    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await submitContact({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });

      setSubmitted(true);
      setValues({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
        setFormError(err.message);
      } else {
        setFormError('Unable to send message right now.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-white pt-6 pb-14 sm:pt-8 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45]">
            Contact
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#5F6368]">
            Reach out to {SITE_INFO.clubName} at {SITE_INFO.institution}.
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-lg border border-[#E8EAED] bg-white p-6 sm:p-8 space-y-5"
          >
            {submitted && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Your message has been sent successfully.</span>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-900"
              >
                {formError}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#142B45]">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={values.name}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, name: e.target.value }));
                    if (fieldErrors.name) setFieldErrors((fe) => ({ ...fe, name: [] }));
                  }}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-md border border-[#E8EAED] px-3.5 py-2.5 text-sm text-[#142B45] focus:border-[#2563EB] focus:outline-none"
                />
                {fieldErrors.name?.[0] && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-[#142B45]">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={values.email}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, email: e.target.value }));
                    if (fieldErrors.email) setFieldErrors((fe) => ({ ...fe, email: [] }));
                  }}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-md border border-[#E8EAED] px-3.5 py-2.5 text-sm text-[#142B45] focus:border-[#2563EB] focus:outline-none"
                />
                {fieldErrors.email?.[0] && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#142B45]">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={values.subject}
                onChange={(e) => {
                  setValues((v) => ({ ...v, subject: e.target.value }));
                  if (fieldErrors.subject) setFieldErrors((fe) => ({ ...fe, subject: [] }));
                }}
                placeholder="Subject"
                className="mt-1.5 w-full rounded-md border border-[#E8EAED] px-3.5 py-2.5 text-sm text-[#142B45] focus:border-[#2563EB] focus:outline-none"
              />
              {fieldErrors.subject?.[0] && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.subject[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-[#142B45]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={values.message}
                onChange={(e) => {
                  setValues((v) => ({ ...v, message: e.target.value }));
                  if (fieldErrors.message) setFieldErrors((fe) => ({ ...fe, message: [] }));
                }}
                placeholder="Write your message..."
                className="mt-1.5 w-full rounded-md border border-[#E8EAED] px-3.5 py-2.5 text-sm text-[#142B45] focus:border-[#2563EB] focus:outline-none"
              />
              {fieldErrors.message?.[0] && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.message[0]}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#142B45] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                'Send Message'
              )}
            </button>
          </form>

          <aside className="lg:col-span-5 rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={CLUB_LOGO_URL}
                alt={SITE_INFO.clubName}
                className="h-10 w-10 object-contain shrink-0"
              />
              <div className="flex flex-col leading-none">
                <span className="font-[var(--font-display)] text-[15px] font-extrabold uppercase tracking-[0.06em] text-[#142B45]">
                  DURGALAXMI
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#5F6368]">
                  STEAM CLUB
                </span>
              </div>
            </div>
            <h2 className="text-base font-bold text-[#142B45]">{SITE_INFO.institution}</h2>
            <p className="text-xs text-[#5F6368]">{SITE_INFO.estdDate}</p>
            <div className="flex items-center gap-2.5 pt-2 border-t border-[#E8EAED]">
              <a
                href={SITE_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] hover:text-[#2563EB] transition-colors"
              >
                <Facebook className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={SITE_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#5F6368] hover:text-[#142B45] transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
                </svg>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
