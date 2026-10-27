import { useState } from "react";
import { api } from "../services/api.js";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  year: "",
  linkedinUrl: "",
  reason: "",
};

export default function Apply() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [formStarted, setFormStarted] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function trackFormStart() {
    if (formStarted) return;

    setFormStarted(true);
    api.trackEvent("application_form_start", "/apply").catch(() => {});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    setSubmitting(true);

    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
    };

    if (!payload.linkedinUrl) {
      delete payload.linkedinUrl;
    }

    try {
      await api.apply(payload);
      setSuccess(true);
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-main section-wrap">
      <section className="page-intro apply-intro">
        <p className="eyebrow">YOUR MOVE / 01</p>
        <h1>
          Make your <span className="green">move.</span>
        </h1>
        <p>
          Tell us about yourself, what you're learning, and why
          you want to be part of !zero.
        </p>
      </section>

      <section className="form-layout">
        <div className="form-aside">
          <p className="eyebrow">BEFORE YOU APPLY</p>
          <h2>We value the process, not just the rating.</h2>
          <p>
            Be genuine about your experience and goals. You don't
            need a perfect profile to show a willingness to learn.
          </p>
          <div className="form-aside-mark">!0</div>
        </div>

        <form
          className="application-form"
          onSubmit={handleSubmit}
          onFocusCapture={trackFormStart}
        >
          <div className="form-section-label">01 — ABOUT YOU</div>

          <label>
            Full name *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your name"
              autoComplete="name"
              required
              maxLength={100}
            />
          </label>

          <div className="form-row">
            <label>
              Email address *
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>

            <label>
              Phone number *
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210 or +919876543210"
                autoComplete="tel"
                required
                pattern="(?:[6-9][0-9]{9}|\+91[6-9][0-9]{9})"
                title="Enter a valid 10-digit Indian mobile number, with or without +91"
              />
            </label>
          </div>

          <label>
            Current year *
            <select
              name="year"
              value={form.year}
              onChange={handleChange}
              required
            >
              <option value="">Select your year</option>
              <option value="1st">1st year</option>
              <option value="2nd">2nd year</option>
              <option value="3rd">3rd year</option>
              <option value="4th">4th year</option>
            </select>
          </label>

          <label>
            LinkedIn profile <span className="optional">(optional)</span>
            <input
              name="linkedinUrl"
              type="url"
              value={form.linkedinUrl}
              onChange={handleChange}
              placeholder="https://www.linkedin.com/in/..."
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          {success && (
            <div className="success-box">
              <strong>Application submitted.</strong>
              <p>Thanks for applying. Your response has been received.</p>
            </div>
          )}

          <button
            className="button button-primary submit-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit application"}
            {!submitting && <span>↗</span>}
          </button>

          <p className="form-disclaimer">
            Your contact details are used to process your application
            and are not displayed on the public members page.
          </p>
        </form>
      </section>
    </main>
  );
}
