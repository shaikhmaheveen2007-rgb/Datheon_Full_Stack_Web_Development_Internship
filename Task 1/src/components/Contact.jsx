import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { contactConfig, getActiveSocialLinks } from '../config/contactConfig';
import './Contact.css';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const email = contactConfig.email?.trim();
  const phone = contactConfig.phone?.trim();
  const location = contactConfig.location?.trim();
  const socialLinks = getActiveSocialLinks();
  const formEndpoint = contactConfig.contactForm?.endpoint?.trim();

  const handleCopyEmail = async () => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for restricted clipboard contexts
      const textArea = document.createElement('textarea');
      textArea.value = email;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', text: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedMsg = formState.message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setStatus({
        type: 'error',
        text: 'Please fill in your name, email address, and message.',
      });
      return;
    }

    if (formEndpoint) {
      setStatus({ type: 'sending', text: 'Sending your message...' });
      try {
        const res = await fetch(formEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMsg,
            _subject: `${contactConfig.contactForm.subjectPrefix || ''}${trimmedName}`,
          }),
        });

        if (!res.ok) throw new Error('Submission failed');

        setFormState({ name: '', email: '', message: '' });
        setStatus({
          type: 'success',
          text: 'Thank you — your message has been sent successfully.',
        });
      } catch {
        setStatus({
          type: 'error',
          text: email
            ? `Unable to submit through the form service right now. You can email directly at ${email}.`
            : 'Unable to submit through the form service right now. Please try again later.',
        });
      }
      return;
    }

    // Fallback when no external form endpoint is configured yet: real mailto handoff
    if (email) {
      const subject = encodeURIComponent(
        `${contactConfig.contactForm.subjectPrefix || ''}${trimmedName}`
      );
      const body = encodeURIComponent(
        `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMsg}`
      );
      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
      setStatus({
        type: 'info',
        text: `Opened your email client addressed to ${email}.`,
      });
    } else {
      setStatus({
        type: 'error',
        text: 'No contact email or form endpoint is currently configured in contactConfig.js.',
      });
    }
  };

  return (
    <section id="contact" className="section section--alt contact">
      <div className="container">
        <div className="section-header reveal">
          <div className="section-index" aria-hidden="true">07</div>
          <div>
            <div className="section-eyebrow">Get In Touch</div>
            <h2 className="section-title cinematic-zoom">LET&apos;S BUILD SOMETHING MEANINGFUL.</h2>
            <p className="section-lead">
              Open to Full Stack Development internships, collaborative builds, and creative technology projects.
            </p>
          </div>
        </div>

        <div className="contact__grid">
          <div className="contact__details reveal">
            <p className="contact__intro">
              Whether you are hiring for an internship, planning a technical collaboration, or simply want to connect around web development and UI/UX—feel free to reach out.
            </p>

            <div className="contact__cards">
              {email && (
                <div className="contact-item">
                  <div className="contact-item__head">
                    <span className="contact-item__label">
                      <Mail size={14} />
                      <span>Email</span>
                    </span>
                    <button
                      type="button"
                      className={`copy-btn ${copied ? 'is-copied' : ''}`}
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <a href={`mailto:${email}`} className="contact-item__value">
                    {email}
                  </a>
                </div>
              )}

              {phone && (
                <div className="contact-item">
                  <div className="contact-item__head">
                    <span className="contact-item__label">
                      <Phone size={14} />
                      <span>Phone</span>
                    </span>
                  </div>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="contact-item__value">
                    {phone}
                  </a>
                </div>
              )}

              {location && (
                <div className="contact-item">
                  <div className="contact-item__head">
                    <span className="contact-item__label">
                      <MapPin size={14} />
                      <span>Location</span>
                    </span>
                  </div>
                  <span className="contact-item__value">{location}</span>
                </div>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="contact__socials">
                <span className="contact__socials-label">Professional Profiles</span>
                <div className="contact__socials-list">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-link-card"
                    >
                      <div>
                        <span className="social-link-card__name">{link.label}</span>
                        <span className="social-link-card__handle">{link.handle}</span>
                      </div>
                      <ArrowUpRight size={17} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form className="contact__form reveal reveal-delay-1" onSubmit={handleSubmit} noValidate>
            <div className="contact__form-header">
              <span className="contact__form-kicker">Direct Message</span>
              <span className="contact__form-mode">
                {formEndpoint ? 'Direct Form Delivery' : 'Email Compose Handoff'}
              </span>
            </div>

            <div className="form-field">
              <label htmlFor="contact-name">Your Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                placeholder="Enter your name"
                value={formState.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-email">Your Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formState.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                placeholder="Tell me about the opportunity, project, or collaboration..."
                value={formState.message}
                onChange={handleChange}
                required
              />
            </div>

            {status.text && (
              <div
                className={`form-status form-status--${status.type}`}
                role="status"
                aria-live="polite"
              >
                {status.text}
              </div>
            )}

            <button
              type="submit"
              className="btn btn--primary contact__submit"
              disabled={status.type === 'sending'}
            >
              <Send size={15} />
              <span>{status.type === 'sending' ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
