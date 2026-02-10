const BASE_PRICING = {
  black_white: 0.5,
  color: 2,
};

export const calculateCost = ({ xeroxType, pageCount, doubleSided }) => {
  if (!BASE_PRICING[xeroxType]) {
    throw new Error('Invalid xerox type');
  }

  const adjustedPages = doubleSided ? Math.ceil(pageCount / 2) : pageCount;
  const rate = BASE_PRICING[xeroxType];
  const subtotal = adjustedPages * rate;
  const gst = +(subtotal * 0.18).toFixed(2);
  const total = +(subtotal + gst).toFixed(2);

  return {
    adjustedPages,
    rate,
    subtotal: +subtotal.toFixed(2),
    gst,
    total,
  };
};

export default calculateCost;





