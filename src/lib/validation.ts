import { isValidIndianMobile } from './format';
import type { OrderInput } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function validateRegistration(input: {
  full_name: string;
  email: string;
  password: string;
  phone: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.full_name.trim();
  if (name.length < 2 || name.length > 100) errors.full_name = 'Please enter your full name (2-100 characters).';
  if (!EMAIL_RE.test(input.email.trim())) errors.email = 'Enter a valid email address.';
  if (input.password.length < 6) errors.password = 'Password must be at least 6 characters.';
  if (!isValidIndianMobile(input.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCheckout(input: OrderInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.customer_name.trim();
  if (name.length < 2 || name.length > 100) errors.customer_name = 'Please enter your full name (2-100 characters).';
  if (!isValidIndianMobile(input.customer_mobile)) {
    errors.customer_mobile = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (input.customer_email && !EMAIL_RE.test(input.customer_email.trim())) {
    errors.customer_email = 'Enter a valid email address or leave it blank.';
  }
  const address = input.delivery_address.trim();
  if (address.length < 12 || address.length > 1000) {
    errors.delivery_address = 'Please enter a complete delivery address (12-1000 characters).';
  }
  if (!input.items.length) errors.items = 'Your cart is empty.';
  if (input.items.length > 50) errors.items = 'Too many items in cart.';
  if (
    input.items.some(
      (item) =>
        !item.product_id ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.product_id) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
    )
  ) {
    errors.items = errors.items ?? 'Each product quantity must be between 1 and 50.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProduct(input: {
  name: string;
  price: number;
  discount_price: number | null;
  stock: number;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) errors.name = 'Product name is required.';
  if (!Number.isFinite(input.price) || input.price <= 0) errors.price = 'Price must be greater than 0.';
  if (input.discount_price !== null) {
    if (!Number.isFinite(input.discount_price) || input.discount_price <= 0) {
      errors.discount_price = 'Discount price must be greater than 0.';
    } else if (input.discount_price >= input.price) {
      errors.discount_price = 'Discount price must be lower than the regular price.';
    }
  }
  if (!Number.isInteger(input.stock) || input.stock < 0) errors.stock = 'Stock must be a whole number of 0 or more.';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContact(input: {
  name: string;
  email: string;
  message: string;
  phone?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) errors.email = 'Enter a valid email address.';
  if (input.phone && !isValidIndianMobile(input.phone)) errors.phone = 'Enter a valid 10-digit mobile number.';
  if (input.message.trim().length < 10) errors.message = 'Please write at least 10 characters.';
  return { valid: Object.keys(errors).length === 0, errors };
}
