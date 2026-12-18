import React from 'react';
import BackButton from '../BackButton.jsx';
import { Footer } from '../components/ContactAndFooter.jsx';

export default function LegalPage({ type }) {
  const isPrivacy = type === 'privacy';
  return (
    <div className="legal-page">
      <header className="header legal-header">
        <div className="container header-in">
          <a href="/" className="brand" aria-label="Websters Eswatini home">
            <img src="/websters-logo.png" alt="Websters" />
          </a>
        </div>
      </header>
      <main className="container legal-content">
        <BackButton fallback="/" className="legal-content-back" />
        <span className="eyebrow">WEBSTERS ESWATINI</span>
        <h1>{isPrivacy ? 'Privacy Notice' : 'Terms & Conditions'}</h1>
        <p className="legal-updated">Please contact Websters if you have questions about this notice.</p>
        {isPrivacy ? (
          <>
            <h2>Information we collect</h2>
            <p>When you contact us or make a reservation request, we collect the details you enter, selected products and pickup branch, payment reference, and any payment receipt you upload. We use this information to answer enquiries, prepare reservations, verify payments, and provide customer support.</p>
            <h2>Payment receipts and access</h2>
            <p>Uploaded receipts are stored outside the public storefront and are available only to signed-in staff for payment review. An uploaded receipt is not proof that payment has cleared. Do not upload unrelated personal or financial information.</p>
            <h2>Marketing choices</h2>
            <p>Marketing is optional. Contacting Websters does not subscribe you to updates; use the separate opt-in if you want to receive them.</p>
            <h2>Retention and questions</h2>
            <p>Websters should retain enquiry, reservation, and payment records only as long as needed for customer service, reconciliation, and applicable record-keeping requirements. Contact <a href="mailto:mbabane@webstersbooks.co.sz">mbabane@webstersbooks.co.sz</a> to ask about your information.</p>
          </>
        ) : (
          <>
            <h2>Catalogue information</h2>
            <p>Product details and availability are provided as a guide and must be confirmed by your selected branch. A reservation request does not guarantee that an item is in stock.</p>
            <h2>Reservation and Proof of Payment</h2>
            <p>You will receive payment instructions and an order reference upon submitting your details. Websters staff must verify every Proof of Payment against their bank records before confirming an order; uploading a receipt alone does not confirm payment.</p>
            <h2>Collection, delivery, and cancellation</h2>
            <p>Use the order reference number as your payment reference and contact your selected branch for current payment instructions. Pickup or delivery arrangements are confirmed by the branch.</p>
            <h2>Contact</h2>
            <p>For help with an enquiry or order, contact your selected branch using the <a href="/#stores">store details</a>.</p>
          </>
        )}
        <p className="legal-review">These operational and legal details should be reviewed and approved by Websters before production launch.</p>
      </main>
      <Footer legal />
    </div>
  );
}
