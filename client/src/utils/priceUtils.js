export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const formatPriceShort = (price) => {
  return `₹${price.toLocaleString('en-IN')}`;
};

export const calculateTotalPrice = (basePrice, passengers, taxes = 0, discount = 0) => {
  const subtotal = basePrice * passengers;
  const taxAmount = (subtotal * taxes) / 100;
  const discountAmount = (subtotal * discount) / 100;
  return subtotal + taxAmount - discountAmount;
};

export const calculateDiscount = (originalPrice, discountedPrice) => {
  if (originalPrice <= discountedPrice) return 0;
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};
