import React, { useEffect, useState } from 'react';
import { SHOW_PUBLIC_PRICES } from '../config/siteConfig.js';
import { api, AppStatusError, money, paymentStatusLabel, reservationStatusLabel, statusFromError } from '../utils/api.js';
import BackButton from '../BackButton.jsx';
import PreciousStatus from '../PreciousStatus.jsx';

export default function CartDrawer({ open, onClose, items, change, clear }) {
  const [checkout, setCheckout] = useState(false);
  const [details, setDetails] = useState({
    name: '',
    email: '',
    phone: '',
    fulfilmentMethod: 'pickup',
    storeName: '',
    deliveryAddress: '',
    termsAccepted: false,
  });
  const [stores, setStores] = useState([]);
  const [policy, setPolicy] = useState(null);
  const [reservation, setReservation] = useState(null);
  const [trackMode, setTrackMode] = useState(false);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [reservationDataVersion, setReservationDataVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [proofBusy, setProofBusy] = useState(false);

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    const retryReservationData = () => setReservationDataVersion((version) => version + 1);
    api('/stores')
      .then((data) => {
        if (!Array.isArray(data)) throw new AppStatusError('server_error', 'Pickup branches could not be loaded.', { retryable: true });
        setStores(data);
      })
      .catch((requestError) => setError(statusFromError(requestError, 'Pickup branches could not be loaded.', retryReservationData)));
    api('/reservation-policy')
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setPolicy(data);
      })
      .catch((requestError) => setError(statusFromError(requestError, 'Reservation details could not be loaded.', retryReservationData)));
  }, [reservationDataVersion]);

  useEffect(() => {
    if (!open) setCheckout(false);
  }, [open]);

  const createReservation = async () => {
    setBusy(true);
    setError('');
    try {
      if (proofFile && (!paymentReference.trim() || !paymentDate)) {
        throw new Error('Enter the payment reference and date when attaching proof.');
      }
      let proofDataUrl = '';
      if (proofFile) {
        if (!['application/pdf', 'image/png', 'image/jpeg'].includes(proofFile.type) || proofFile.size > 4 * 1024 * 1024) {
          throw new Error('Choose a PDF, PNG or JPEG receipt no larger than 4 MB.');
        }
        proofDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('The selected receipt could not be read.'));
          reader.readAsDataURL(proofFile);
        });
      }
      const r = await api('/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...details,
          proofDataUrl,
          paymentReference,
          paymentDate,
          items: items.map((item) => ({ id: item.id, qty: item.qty })),
        }),
      });
      if (!r.ok) throw new Error(r.error || 'The reservation could not be created.');
      setReservation({ ...r.reservation, paymentInstructions: r.paymentInstructions });
      setMessage('');
      setProofFile(null);
      clear();
    } catch (requestError) {
      setError(statusFromError(requestError, 'The reservation could not be created. Check your details and try again.'));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    createReservation();
  };

  const submitProof = async () => {
    if (!proofFile) {
      setError('Choose a payment receipt to upload.');
      return;
    }
    if (!['application/pdf', 'image/png', 'image/jpeg'].includes(proofFile.type) || proofFile.size > 4 * 1024 * 1024) {
      setError('Choose a PDF, PNG or JPEG receipt no larger than 4 MB.');
      return;
    }
    setProofBusy(true);
    setError('');
    setMessage('');
    try {
      const proofDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('The selected receipt could not be read.'));
        reader.readAsDataURL(proofFile);
      });
      const result = await api(`/reservations/${encodeURIComponent(reservation.id)}/proof`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: details.email, paymentReference, paymentDate, proofDataUrl }),
      });
      if (!result.ok) throw new Error(result.error || 'The receipt could not be uploaded.');
      setReservation({ ...reservation, status: result.status, paymentStatus: result.paymentStatus, hasProof: true });
      setMessage(result.message);
      setProofFile(null);
    } catch (requestError) {
      setError(statusFromError(requestError, 'The receipt could not be uploaded. Check your file and try again.'));
    } finally {
      setProofBusy(false);
    }
  };

  const uploadProof = (event) => {
    event.preventDefault();
    submitProof();
  };

  const refreshReservation = async () => {
    setError('');
    try {
      const result = await api('/reservations/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationCode: reservation.reservationCode, email: details.email }),
      });
      if (!result.ok) throw new Error(result.error || 'Reservation status could not be loaded.');
      setReservation({ ...result.reservation, paymentInstructions: reservation.paymentInstructions || policy?.paymentInstructions });
      setMessage('Reservation status updated.');
    } catch (requestError) {
      setError(statusFromError(requestError, 'Reservation status could not be loaded.', refreshReservation));
    }
  };

  const lookupReservation = async () => {
    setError('');
    setBusy(true);
    try {
      const result = await api('/reservations/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationCode: lookupCode, email: lookupEmail }),
      });
      if (!result.ok) throw new Error(result.error || 'Reservation not found.');
      setDetails((current) => ({ ...current, email: result.reservation.email }));
      setReservation({ ...result.reservation, paymentInstructions: policy?.paymentInstructions });
      setTrackMode(false);
    } catch (requestError) {
      setError(statusFromError(requestError, 'Reservation not found. Check the reference and email address.', lookupReservation));
    } finally {
      setBusy(false);
    }
  };

  const trackReservation = (event) => {
    event.preventDefault();
    lookupReservation();
  };

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-label="Shopping bag and reservation" aria-hidden={!open}>
        <div className="drawer-h">
          <div>
            <span className="eyebrow">WEBSTERS RESERVATION</span>
            <h3>{reservation ? 'Order & Proof of Payment' : checkout ? 'Submit order details' : 'Your shopping bag'}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close bag">×</button>
        </div>

        {reservation ? (
          <div className="drawer-b reservation-result">
            <div className="pop-steps" aria-label="Proof of payment progress">
              <span className="done">1. Order submitted</span>
              <span className={reservation.hasProof ? 'done' : 'active'}>2. Upload proof</span>
              <span className={reservation.paymentStatus === 'verified' ? 'done' : ''}>3. Staff verify</span>
            </div>

            <div className="reservation-summary">
              <span className="eyebrow">ORDER REFERENCE</span>
              <strong>{reservation.reservationCode}</strong>
              <p>{reservation.fulfilmentMethod === 'delivery' ? `Delivery: ${reservation.deliveryAddress}` : `In-store pickup: ${reservation.storeName}`}</p>
              <p>Request expires: {new Date(reservation.holdExpiresAt).toLocaleString()}</p>
              <div><span>Order status</span><b className={`status-pill status-${reservation.status}`}>{reservationStatusLabel(reservation.status)}</b></div>
              <div><span>Payment verification</span><b className={`status-pill payment-${reservation.paymentStatus}`}>{paymentStatusLabel(reservation.paymentStatus)}</b></div>
              <div className="reservation-item-summary">
                <b>Selected items</b>
                {reservation.items?.map((item, index) => (
                  <span key={`${item.productId}-${index}`}>{item.title} × {item.quantity}</span>
                ))}
              </div>
              {SHOW_PUBLIC_PRICES ? (
                <>
                  <div><span>Order total</span><b>{money(reservation.total)}</b></div>
                  <div><span>Commitment fee ({policy?.commitmentFeePercent || 20}%)</span><b>{money(reservation.commitmentFee)}</b></div>
                  <div><span>Balance after fee</span><b>{money(reservation.balanceDue)}</b></div>
                </>
              ) : (
                <p className="drawer-price-note">Branch will confirm final invoice totals and payment reference details.</p>
              )}
            </div>

            <div className="payment-instructions">
              <strong>Payment instructions</strong>
              <p>{reservation.paymentInstructions}</p>
            </div>
            <p className="payment-caveat">
              Uploading a Proof of Payment document does not automatically verify payment. Staff verify every receipt against bank records before approving your order.
            </p>
            {reservation.paymentReviewNote && (
              <p className="form-error">Payment proof rejected: {reservation.paymentReviewNote}</p>
            )}
            {message && <p className="notice" role="status">{message}</p>}

            {reservation.status === 'pending' && ['awaiting_payment', 'rejected'].includes(reservation.paymentStatus) ? (
              <form className="checkout-form" onSubmit={uploadProof}>
                <h4>Upload Proof of Payment</h4>
                <label>
                  Payment reference
                  <input required maxLength="120" value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} placeholder="Bank / EFT reference" />
                </label>
                <label>
                  Payment date
                  <input required type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} />
                </label>
                <label>
                  Receipt (PDF, PNG or JPEG · max 4 MB)
                  <input required type="file" accept="application/pdf,image/png,image/jpeg" onChange={(event) => setProofFile(event.target.files?.[0] || null)} />
                </label>
                <button className="btn primary full" disabled={proofBusy}>
                  {proofBusy ? 'Uploading…' : 'Submit Proof of Payment'} <span aria-hidden="true">→</span>
                </button>
              </form>
            ) : (
              <p className="pending-review">
                Order status: {reservationStatusLabel(reservation.status)} · Payment: {paymentStatusLabel(reservation.paymentStatus)}.
              </p>
            )}

            {error && <PreciousStatus status={error} compact />}
            <button type="button" className="admin-text-btn" onClick={refreshReservation}>Refresh verification status</button>
            <button
              type="button"
              className="btn outline full"
              onClick={() => { setReservation(null); setMessage(''); setProofFile(null); setCheckout(false); onClose(); }}
            >
              Continue browsing
            </button>
          </div>
        ) : (
          <div className="drawer-b">
            {!items.length ? (
              trackMode ? (
                <form className="checkout-form" onSubmit={trackReservation}>
                  <h4>Track an order or upload proof</h4>
                  <label>
                    Order reference
                    <input required value={lookupCode} onChange={(event) => setLookupCode(event.target.value)} placeholder="WB-…" />
                  </label>
                  <label>
                    Email used for the order
                    <input required type="email" value={lookupEmail} onChange={(event) => setLookupEmail(event.target.value)} />
                  </label>
                  {error && <PreciousStatus status={error} compact />}
                  <button className="btn primary full" disabled={busy}>
                    {busy ? 'Looking up…' : 'View order status'}
                  </button>
                  <BackButton onBack={() => { setTrackMode(false); setError(''); }} className="drawer-back-button" />
                </form>
              ) : (
                <div className="empty-cart">
                  <span className="empty-bag-mark">Bag</span>
                  <h4>Your bag is empty</h4>
                  <p>Select books, stationery, science equipment, or educational aids to get started.</p>
                  <button type="button" className="btn primary" onClick={onClose}>Browse catalogue</button>
                  <button type="button" className="text-link" onClick={() => { setTrackMode(true); setError(''); }}>
                    Track an existing order / upload proof
                  </button>
                </div>
              )
            ) : checkout ? (
              <form className="checkout-form" onSubmit={submit}>
                <p>Submit your details to receive payment instructions and a reference number for Proof of Payment.</p>
                <label>
                  Full name
                  <input required autoComplete="name" value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} />
                </label>
                <label>
                  Email address
                  <input required type="email" autoComplete="email" value={details.email} onChange={(e) => setDetails({ ...details, email: e.target.value })} />
                </label>
                <label>
                  Phone number
                  <input required type="tel" autoComplete="tel" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
                </label>
                <label>
                  Fulfilment method
                  <select
                    required
                    value={details.fulfilmentMethod}
                    onChange={(event) => setDetails({ ...details, fulfilmentMethod: event.target.value, storeName: '', deliveryAddress: '' })}
                  >
                    <option value="pickup">In-store pickup</option>
                    <option value="delivery">Delivery</option>
                  </select>
                </label>
                {details.fulfilmentMethod === 'pickup' ? (
                  <label>
                    Pickup branch
                    <select required value={details.storeName} onChange={(e) => setDetails({ ...details, storeName: e.target.value })}>
                      <option value="">Choose a branch</option>
                      {stores.map((store) => (
                        <option key={store.id || store.name} value={store.name}>
                          {store.name} — {store.address}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label>
                    Delivery address
                    <input
                      required
                      maxLength="500"
                      autoComplete="street-address"
                      value={details.deliveryAddress}
                      onChange={(event) => setDetails({ ...details, deliveryAddress: event.target.value })}
                      placeholder="Street, town, and any delivery directions"
                    />
                  </label>
                )}

                {policy && SHOW_PUBLIC_PRICES && (
                  <p className="deposit-policy">
                    Commitment fee: {policy.commitmentFeePercent}% ({money(Math.round(total * policy.commitmentFeePercent) / 100)}). Balance due after fee: {money(total - Math.round(total * policy.commitmentFeePercent) / 100)}. Request expiry: {policy.holdHours} hours after submission.
                  </p>
                )}

                <fieldset className="proof-upload-fieldset">
                  <legend>Proof of payment <span className="optional">(optional now, or upload next)</span></legend>
                  <p>You can pay externally after receiving instructions and upload your receipt on the next screen.</p>
                  <label>
                    Receipt (JPG, PNG or PDF · max 4 MB)
                    <input type="file" accept="image/jpeg,image/png,application/pdf" onChange={(event) => { setProofFile(event.target.files?.[0] || null); setError(''); }} />
                  </label>
                  {proofFile && (
                    <>
                      <label>
                        Payment reference
                        <input required maxLength="120" value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} />
                      </label>
                      <label>
                        Payment date
                        <input required type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} />
                      </label>
                    </>
                  )}
                </fieldset>

                <label className="consent">
                  <input required type="checkbox" checked={details.termsAccepted} onChange={(e) => setDetails({ ...details, termsAccepted: e.target.checked })} />
                  <span>
                    I agree to the <a href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a> and understand payment must be verified by staff.
                  </span>
                </label>
                <BackButton onBack={() => setCheckout(false)} className="drawer-back-button" />
                {error && <PreciousStatus status={error} compact />}
              </form>
            ) : (
              items.map((i) => (
                <div className="line" key={i.id}>
                  <div className="mini-cover" style={{ background: i.color }}>
                    {i.coverUrl ? <img src={i.coverUrl} alt="" /> : <span>{i.title[0]}</span>}
                  </div>
                  <div className="line-info">
                    <b>{i.title}</b>
                    <small>{SHOW_PUBLIC_PRICES ? money(i.price) : (i.author || i.mainCategoryName || 'Branch enquiry')}</small>
                    <div className="qty">
                      <button type="button" onClick={() => change(i.id, -1)} aria-label={`Decrease ${i.title}`}>−</button>
                      <span>{i.qty}</span>
                      <button type="button" onClick={() => change(i.id, 1)} aria-label={`Increase ${i.title}`}>+</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {!reservation && items.length > 0 && (
          <div className="drawer-f">
            <div className="total">
              <span>{SHOW_PUBLIC_PRICES ? (checkout ? 'Order total' : 'Subtotal') : 'Selected items'}</span>
              <b>{SHOW_PUBLIC_PRICES ? money(total) : `${totalQty} ${totalQty === 1 ? 'item' : 'items'}`}</b>
            </div>
            {checkout ? (
              <button
                type="button"
                className="btn primary full"
                onClick={() => document.querySelector('.checkout-form')?.requestSubmit()}
                disabled={busy || !policy}
              >
                {busy ? 'Submitting…' : 'Submit order & get instructions'} <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn primary full"
                onClick={() => { setError(''); setCheckout(true); }}
              >
                Continue to order details <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
