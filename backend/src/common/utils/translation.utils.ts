/**
 * Translation utilities for handling Amharic (am) and English (en) content
 */

export type SupportedLanguage = 'en' | 'am';

/**
 * Validates if a language code is supported
 */
export function isValidLanguage(lang: any): lang is SupportedLanguage {
  return lang === 'en' || lang === 'am';
}

/**
 * Gets the default language
 */
export function getDefaultLanguage(): SupportedLanguage {
  return 'en';
}

/**
 * Translates content fields based on language preference
 * For Amharic (am): returns Amharic field if available, falls back to English
 * For English (en): returns English field
 *
 * @param data Object with translation fields (e.g., { title, titleAm, description, descriptionAm })
 * @param language Target language ('en' or 'am')
 * @param fieldMappings Map of base field names to their Amharic equivalents
 * @returns Translated object with only language-specific fields
 */
export function translateContent(
  data: Record<string, any>,
  language: SupportedLanguage,
  fieldMappings: Record<string, string> = {},
): Record<string, any> {
  if (language === 'en') {
    return data; // Return as-is for English
  }

  if (language === 'am') {
    const translated: Record<string, any> = {};

    for (const [key, value] of Object.entries(data)) {
      const amKey = fieldMappings[key] || `${key}Am`;

      if (key.endsWith('Am')) {
        // Skip Amharic fields, they will be handled as fallbacks
        continue;
      }

      // For Amharic, try to use the Amharic version first, fall back to English
      const amValue = data[amKey];
      translated[key] = amValue || value;
    }

    return translated;
  }

  return data;
}

/**
 * Builds translation field mappings for common content models
 */
export const TRANSLATION_FIELD_MAPPINGS = {
  // Course
  title: 'titleAm',
  description: 'descriptionAm',

  // Vacancy
  // (same as Course)

  // Event
  // (same as Course)

  // News
  excerpt: 'excerptAm',
  content: 'contentAm',

  // Product
  name: 'nameAm',

  // Service
  // (same as Product)

  // Tender
  // (same as Course)

  // Consultancy Request
  subject: 'subjectAm',
};
