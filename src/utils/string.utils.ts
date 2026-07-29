/**
 * String Utility Functions
 *
 * Common string manipulation and validation functions
 */

import DOMPurify from 'dompurify';
import { REGEX } from '@constants';

/**
 * Capitalize first letter of string
 * @example capitalize('hello') => 'Hello'
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Convert string to camelCase
 * @example toCamelCase('hello-world') => 'helloWorld'
 */
export const toCamelCase = (str: string): string => {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, '');
};

/**
 * Convert string to snake_case
 * @example toSnakeCase('helloWorld') => 'hello_world'
 */
export const toSnakeCase = (str: string): string => {
  return str
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[\s-]+/g, '_')
    .toLowerCase();
};

/**
 * Convert string to kebab-case
 * @example toKebabCase('helloWorld') => 'hello-world'
 */
export const toKebabCase = (str: string): string => {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
};

/**
 * Truncate string with ellipsis
 * @example truncate('hello world', 5) => 'hello...'
 */
export const truncate = (str: string, length: number, suffix = '...'): string => {
  if (str.length <= length) return str;
  return str.slice(0, length) + suffix;
};

/**
 * Remove whitespace from string
 * @example removeWhitespace('hello world') => 'helloworld'
 */
export const removeWhitespace = (str: string): string => {
  return str.replace(/\s+/g, '');
};

/**
 * Remove special characters
 * @example removeSpecialChars('hello@world!') => 'helloworld'
 */
export const removeSpecialChars = (str: string, keep = ''): string => {
  const pattern = new RegExp(`[^\\w${keep}]`, 'g');
  return str.replace(pattern, '');
};

/**
 * Validate email
 */
export const isValidEmail = (email: string): boolean => {
  return REGEX.EMAIL.test(email);
};

/**
 * Validate password strength
 * Requirements: min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
 */
export const isValidPassword = (password: string): boolean => {
  return REGEX.PASSWORD.test(password);
};

/**
 * Validate username
 * Allows alphanumeric, underscore, hyphen (3-20 chars)
 */
export const isValidUsername = (username: string): boolean => {
  return REGEX.USERNAME.test(username);
};

/**
 * Validate URL
 */
export const isValidUrl = (url: string): boolean => {
  return REGEX.URL.test(url);
};

/**
 * Validate phone number
 */
export const isValidPhone = (phone: string): boolean => {
  return REGEX.PHONE.test(phone);
};

/**
 * Validate UUID
 */
export const isValidUUID = (uuid: string): boolean => {
  return REGEX.UUID.test(uuid);
};

/**
 * Escape HTML to prevent XSS
 * @example escapeHtml('<script>alert("xss")</script>') => '&lt;script&gt;...'
 */
export const escapeHtml = (str: string): string => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

/**
 * Sanitize HTML (removes dangerous tags and attributes)
 * Note: Requires DOMPurify library
 */
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html);
};

/**
 * Decode HTML entities
 * @example decodeHtml('&lt;div&gt;') => '<div>'
 */
export const decodeHtml = (html: string): string => {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Generate random string
 * @example randomString(10) => 'a1b2c3d4e5'
 */
export const randomString = (length = 10): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
};

/**
 * Count words in string
 */
export const countWords = (str: string): number => {
  return str.trim().split(/\s+/).filter(Boolean).length;
};

/**
 * Count characters (excluding whitespace)
 */
export const countChars = (str: string): number => {
  return str.replace(/\s/g, '').length;
};

/**
 * Check if string contains any digit
 */
export const containsDigit = (str: string): boolean => {
  return /\d/.test(str);
};

/**
 * Check if string contains any lowercase letter
 */
export const containsLowercase = (str: string): boolean => {
  return /[a-z]/.test(str);
};

/**
 * Check if string contains any uppercase letter
 */
export const containsUppercase = (str: string): boolean => {
  return /[A-Z]/.test(str);
};

/**
 * Check if string contains any special character
 */
export const containsSpecialChar = (str: string): boolean => {
  return /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(str);
};

/**
 * Slugify string (URL-safe)
 * @example slugify('Hello World!') => 'hello-world'
 */
export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

/**
 * Get string length in bytes (UTF-8)
 */
export const getByteLength = (str: string): number => {
  return new Blob([str]).size;
};

/**
 * Highlight search query in text
 */
export const highlightText = (text: string, query: string): string => {
  if (!query) return text;

  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
};

/**
 * Compare strings case-insensitively
 */
export const compareIgnoreCase = (str1: string, str2: string): boolean => {
  return str1.toLowerCase() === str2.toLowerCase();
};
