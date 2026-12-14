/* Payment links shared by the Nepali page (services.html) and the English page (en/services.html).
   Fill a link in once here and it appears on both pages. An empty link shows the date
   a note that the form opens when bookings open, instead of a button.
   भुक्तानी लिङ्क यहाँ एकपटक राख्नुहोस्; नेपाली र अङ्ग्रेजी दुवै पृष्ठमा देखिन्छ। */
window.JD_LINKS = {
  form: '',                       /* Client details form (Tally / Google Forms) */
  qr: '',                         /* Nepal QR image, e.g. 'nepal-qr.png' (path from the site root) */
  card: { gulf: {}, west: {} },   /* Stripe Payment Link: card.west.chart = 'https://buy.stripe.com/...' */
  crypto: { gulf: {}, west: {} }, /* NOWPayments invoice link: crypto.west.chart = 'https://nowpayments.io/payment/?iid=...' */
  /* Voluntary donations, any amount (shown on both services pages under #donate, which Kundali Kaksha links to).
     स्वैच्छिक सहयोग: जुनसुकै रकम। Leave a link empty and its button is simply not shown. */
  donate: {
    card: '',    /* Stripe Payment Link set to "Let customers choose what to pay", e.g. 'https://buy.stripe.com/...' */
    paypal: 'https://www.paypal.com/qrcodes/managed/076045b8-ec3f-4296-ba52-5d5ab527da40',  /* PayPal payment page (from Lok's PayPal QR code) */
    paypalQr: 'donate-paypal-qr.png',  /* PayPal QR image for visitors on a computer to scan with their phone; empty = not shown */
    crypto: '',  /* NOWPayments donation link (outside Nepal only) */
    qr: ''       /* Nepal eSewa / Khalti / bank QR image for donations; empty = use the qr above */
  }
};
