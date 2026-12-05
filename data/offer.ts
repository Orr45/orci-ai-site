/* Launch price — one place for the deadline and the numbers, used by /products and the audience pop-up.
   A real deadline: when it passes, the regular price shows and the pop-up stops mentioning the launch price. */
export const OFFER_ENDS = new Date('2026-12-31T23:59:59+02:00').getTime();
export const OFFER_ENDS_LABEL = '31.12';
/* Since 05.12.2026: the launch price covers the first 2 months for anyone who signs by OFFER_ENDS, then the regular price. */
export const OFFER_MONTHS = 'בחודשיים הראשונים';
export const OFFER_PRICE = '3,600 ₪';
export const REGULAR_PRICE = '4,200 ₪';
