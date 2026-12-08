/* Payment links shared by the Nepali page (services.html) and the English page (en/services.html).
   Fill a link in once here and it appears on both pages. An empty link shows the date
   a note that the form opens when bookings open, instead of a button.
   भुक्तानी लिङ्क यहाँ एकपटक राख्नुहोस्; नेपाली र अङ्ग्रेजी दुवै पृष्ठमा देखिन्छ। */
window.JD_LINKS = {
  form: '',                       /* Client details form (Tally / Google Forms) */
  qr: '',                         /* Nepal QR image, e.g. 'nepal-qr.png' (path from the site root) */
  card: { gulf: {}, west: {} },   /* Stripe Payment Link: card.west.chart = 'https://buy.stripe.com/...' */
  crypto: { gulf: {}, west: {} }  /* NOWPayments invoice link: crypto.west.chart = 'https://nowpayments.io/payment/?iid=...' */
};
