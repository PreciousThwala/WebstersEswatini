import React, { useState } from 'react';
import { BRAND, TOWNS, TRUST_PILLARS } from '../config/siteConfig.js';
import { api, statusFromError } from '../utils/api.js';
import PreciousStatus from '../PreciousStatus.jsx';
import Reveal from './Reveal.jsx';

export function SchoolBanner() {
  return (
    <section className="school-banner">
      <div className="container school-in">
        <Reveal className="school-copy">
          <span className="eyebrow light">SCHOOL &amp; INSTITUTIONAL ORDERS</span>
          <h2>The back-to-school checklist, sorted.</h2>
          <p>
            Send us your school book list, science lab requisition, or stationery order. Our branch teams prepare everything in one place.
          </p>
          <a className="btn cream" href="#contact">
            Send your book list <span aria-hidden="true">→</span>
          </a>
        </Reveal>
        <Reveal delay={100} className="school-list" aria-hidden="true">
          <div className="list-head">
            <span>REQUISITION</span>
            <strong>WEBSTERS</strong>
          </div>
          {['Curriculum Textbooks', 'Workbooks & Study Guides', 'Stationery Packs', 'Science Equipment'].map((item, i) => (
            <div className="list-item" key={item}>
              <span className={i < 2 ? 'checked' : ''}>{i < 2 ? '✓' : ''}</span>
              {item}
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function ContactSection() {
  const [f, setF] = useState({
    name: '',
    email: '',
    phone: '',
    town: '',
    subject: '',
    message: '',
    termsAccepted: false,
    marketingOptIn: false,
  });
  const [msg, setMsg] = useState('');
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const sendContact = async () => {
    setSending(true);
    setStatus(null);
    try {
      const r = await api('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      });
      if (!r.ok) throw new Error(r.error || 'Your message could not be sent.');
      setMsg(r.message);
      setStatus(null);
      setF({ name: '', email: '', phone: '', town: '', subject: '', message: '', termsAccepted: false, marketingOptIn: false });
    } catch (requestError) {
      setStatus(statusFromError(requestError, 'Your message could not be sent. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    setMsg('');
    sendContact();
  };

  return (
    <section className="section contact" id="contact">
      <div className="container contact-in">
        <Reveal className="contact-copy">
          <span className="eyebrow">HOW CAN WE HELP?</span>
          <h2>Let’s get you what you need.</h2>
          <p>
            For bulk orders, school book lists, institutional quotes, or a special title — send us a message and the Websters team will assist.
          </p>
          <div className="contact-direct">
            <div>
              <span>Direct Line</span>
              <a href={BRAND.phoneHref}>{BRAND.phoneDisplay}</a>
            </div>
            <div>
              <span>Email</span>
              <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            </div>
          </div>
        </Reveal>

        <form onSubmit={submit} className="form">
          <div className="form-row">
            <label>
              Full name
              <input required autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </label>
            <label>
              Email address
              <input required type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </label>
          </div>
          <div className="form-row">
            <label>
              Phone number <span className="optional">(optional)</span>
              <input type="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </label>
            <label>
              Town <span className="optional">(optional)</span>
              <select value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })}>
                <option value="">Select a town</option>
                {TOWNS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </label>
          </div>
          <label>
            Subject
            <input
              required
              maxLength="160"
              value={f.subject}
              onChange={(e) => setF({ ...f, subject: e.target.value })}
              placeholder="Book list, product enquiry, bulk order…"
            />
          </label>
          <label>
            Message
            <textarea
              required
              rows="5"
              maxLength="5000"
              placeholder="Tell us what you need — include school, title, or quantity if known."
              value={f.message}
              onChange={(e) => setF({ ...f, message: e.target.value })}
            />
          </label>
          <label className="consent">
            <input required type="checkbox" checked={f.termsAccepted} onChange={(e) => setF({ ...f, termsAccepted: e.target.checked })} />
            <span>
              I agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a> and have read the{' '}
              <a href="/privacy" target="_blank" rel="noreferrer">Privacy Notice</a>.
            </span>
          </label>
          <label className="consent">
            <input type="checkbox" checked={f.marketingOptIn} onChange={(e) => setF({ ...f, marketingOptIn: e.target.checked })} />
            <span>I would like to receive occasional news and updates.</span>
          </label>
          <button className="btn primary" disabled={sending}>
            {sending ? 'Sending…' : 'Send message'} <span aria-hidden="true">→</span>
          </button>
          {status && <PreciousStatus status={status} compact />}
          {msg && <PreciousStatus type="information" message={msg} compact />}
        </form>
      </div>
    </section>
  );
}

export function Footer({ legal = false }) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const sendNewsletter = async () => {
    setSending(true);
    setStatus(null);
    try {
      const r = await api('/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!r.ok) throw new Error(r.error || 'You could not be subscribed just now.');
      setMsg(r.message || 'Thanks for subscribing.');
      setEmail('');
    } catch (requestError) {
      setStatus(statusFromError(requestError, 'You could not be subscribed just now.'));
    } finally {
      setSending(false);
    }
  };

  const sub = (event) => {
    event.preventDefault();
    setMsg('');
    sendNewsletter();
  };

  const prefix = legal ? '/' : '';

  return (
    <>
      {!legal && (
        <section className="trust-bar" aria-label="Websters service promises">
          <div className="container trust-bar-grid">
            {TRUST_PILLARS.map((item, idx) => (
              <div className="trust-item" key={item.title}>
                <span className="trust-num">{String(idx + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <footer className="footer">
      <div className="container foot-top">
        <div className="foot-brand">
          <a href={`${prefix}#top`} className="brand footer-brand">
            <img src="/websters-logo.png" alt="Websters" />
          </a>
          <p className="foot-slogan">{BRAND.slogan}</p>
        </div>
        <div className="foot-links">
          <b>Explore</b>
          <a href={`${prefix}#showcase`}>Showcase</a>
          <a href={`${prefix}#departments`}>Departments</a>
          <a href={`${prefix}#shop`}>Catalogue</a>
          <a href={`${prefix}#publishers`}>Publishers</a>
        </div>
        <div className="foot-links">
          <b>Company</b>
          <a href={`${prefix}#about`}>About Websters</a>
          <a href={`${prefix}#stores`}>Store Locator</a>
          <a href={`${prefix}#contact`}>Contact Us</a>
          <a href={BRAND.facebook} target="_blank" rel="noreferrer">Facebook</a>
        </div>
        <form onSubmit={sub} className="newsletter">
          <b>Stay in the story</b>
          <p>New arrivals and branch updates.</p>
          <div>
            <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button aria-label="Subscribe" disabled={sending}>{sending ? '…' : '→'}</button>
          </div>
          {status && <PreciousStatus status={status} compact />}
          {msg && <PreciousStatus type="information" message={msg} compact />}
        </form>
      </div>
      <div className="container copy">
        <span>© {new Date().getFullYear()} {BRAND.legalName} · Eswatini</span>
        <span>
          <a href="/terms">Terms &amp; Conditions</a> · <a href="/privacy">Privacy Notice</a>
        </span>
      </div>
    </footer>
    </>
  );
}
