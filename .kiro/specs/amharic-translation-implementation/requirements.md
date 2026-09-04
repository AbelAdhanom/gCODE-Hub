# Amharic Translation Implementation Requirements

## Introduction

The gCODE-Hub platform serves a diverse audience in Ethiopia and across East Africa. To enhance accessibility and reach, the system will implement professional Amharic language support alongside existing English content. This feature enables users to browse, interact with, and manage content in both English and Amharic, with particular emphasis on right-to-left (RTL) text rendering, SEO optimization, and seamless language switching across the user-facing frontend, admin panel, and backend API.

## Glossary

- **Localization**: The process of adapting software for use in a specific locale (language, region, cultural norms)
- **i18n (Internationalization)**: The technical framework enabling support for multiple languages without code changes
- **RTL (Right-to-Left)**: Text rendering direction for scripts like Amharic that flow from right to left
- **Language Switcher**: UI component allowing users to select their preferred display language
- **Translation String**: A unique key mapped to translated text in multiple languages (e.g., "btn.submit" → "ያስገቡ" in Amharic)
- **Translatable Content**: User-facing text that appears in the UI, pages, and system messages
- **Non-Translatable Content**: Database records (names, titles, descriptions) managed by administrators
- **Admin Panel**: React dashboard at `/admin` for staff to manage platform content
- **User Frontend**: Public React application at `/` for end users to view content
- **API Response**: JSON data returned by NestJS backend containing content in specified language
- **Language Preference**: User's selected display language stored in their profile (persisted to database)
- **Fallback Language**: Default language (English) used when translation is unavailable
- **Translation Namespace**: Logical grouping of translation strings by feature or page (e.g., "courses", "vacancies", "common")
- **SEO Metadata**: Page title, description, keywords optimized for each language
- **URL Localization**: URL structure indicating language version (e.g., `/en/courses`, `/am/courses`)
- **Static Strings**: Fixed UI text hardcoded in components (buttons, labels, form placeholders)
- **Dynamic Content**: Text stored in database that varies per record (course titles, vacancy descriptions)

## Requirements

### Requirement 1: Language Switching Mechanism for Users

**User Story:** As a user, I want to switch between English and Amharic languages throughout the platform, so that I can read content in my preferred language.

#### Acceptance Criteria

1. WHEN a user visits the platform for the first time, THE Frontend SHALL display the user interface in English by default
2. WHEN a user clicks the language switcher in the header or menu, THE Frontend SHALL display available language options (English and Amharic)
3. WHEN a user selects Amharic from the language switcher, THE Frontend SHALL immediately re-render all translatable UI elements in Amharic
4. WHEN a user switches languages, THE Frontend SHALL persist the language preference to localStorage (session) and to the user's profile (if authenticated)
5. WHEN a user returns to the platform after logging in, THE Frontend SHALL display content in the previously selected language (restored from user profile)
6. WHEN a user is not authenticated, THE Frontend SHALL restore language preference from localStorage
7. THE Language Switcher component SHALL be visible and accessible from every page in the user frontend
8. WHEN an authenticated user changes language preference, THE Backend API SHALL update the `preferredLang` field in the User's Profile record within 2 seconds

### Requirement 2: RTL Support for Amharic Text Rendering

**User Story:** As a speaker of Amharic, I want text to render correctly in right-to-left direction, so that I can read and interact with the interface naturally.

#### Acceptance Criteria

1. WHEN the language is set to Amharic (am), THE Frontend SHALL apply `dir="rtl"` to the document root element (`<html>`)
2. WHEN the language is set to Amharic, THE Frontend CSS SHALL flip horizontal layouts (padding, margins, text-align, flex direction) for proper RTL rendering
3. WHEN a form input, button, or text field is displayed in Amharic, THE Frontend SHALL ensure the component text aligns to the right
4. WHEN Amharic text is displayed in modal dialogs, sidebars, or cards, THE Frontend SHALL maintain consistent RTL alignment across all component types
5. WHEN form labels appear next to inputs in Amharic, THE Frontend SHALL position labels to the right of inputs (mirrored from LTR)
6. THE Frontend CSS framework (Tailwind/global styles) SHALL include RTL utility classes or a CSS-in-JS solution for automatic layout mirroring
7. WHEN the language is switched from Amharic to English, THE Frontend SHALL switch back to LTR and re-apply standard (left-to-right) layouts

### Requirement 3: Static UI Translation Strings (i18n Framework)

**User Story:** As a developer, I want static UI text to be managed through an i18n system, so that adding new translations or updating UI text is straightforward and maintainable.

#### Acceptance Criteria

1. THE Frontend i18n system SHALL support translation files in JSON format with nested key-value pairs (e.g., `common.labels.submit`, `courses.titles.explore`)
2. THE Frontend i18n system SHALL load translation files for English and Amharic at application startup
3. WHEN a component renders a translatable string (e.g., `t("common.labels.submit")`), THE Frontend i18n SHALL return the text in the currently selected language
4. WHEN a translation key does not exist for the selected language, THE Frontend i18n SHALL fall back to the English translation
5. WHEN the language is switched, THE Frontend SHALL rehydrate all translated strings without requiring a page reload
6. THE Frontend translation files SHALL be organized by namespace (e.g., `/src/i18n/locales/en/common.json`, `/src/i18n/locales/am/courses.json`)
7. THE Admin Panel i18n system SHALL follow the same structure and mechanism as the user frontend (shared translation files or separate panel-specific files)
8. THE Backend API SHALL NOT embed static UI strings in responses; UI text SHALL be managed entirely on the frontend

### Requirement 4: Dynamic Content Translation (Database Records)

**User Story:** As a content creator, I want to manage translations for dynamic content (courses, vacancies, news), so that I can provide localized information for each course or job posting.

#### Acceptance Criteria

1. THE Database schema SHALL support storing Amharic translations for user-facing content models (Course, Vacancy, News, ServiceOffering, Product, Event, Tender, ConsultancyRequest)
2. WHEN creating or editing a Course, THEN THE Admin Panel form SHALL display separate input fields for English title and Amharic title (e.g., `title`, `titleAm`)
3. WHEN creating or editing a Course, THEN THE Admin Panel form SHALL display separate textarea fields for English description and Amharic description (e.g., `description`, `descriptionAm`)
4. WHEN a user requests Course data from the API in English, THE Backend API SHALL return English `title` and `description`
5. WHEN a user requests Course data from the API with `language=am` query parameter, THE Backend API SHALL return Amharic `titleAm` and `descriptionAm` fields
6. WHEN a Course has no Amharic translation stored, THE Backend API SHALL fall back to returning the English version
7. THE Amharic translation fields SHALL be optional; creators MAY leave them empty or null without validation errors
8. THE Database migration SHALL add translation fields to all translatable content models without disrupting existing data

### Requirement 5: API Endpoints for Localized Content

**User Story:** As a frontend application, I want the Backend API to return content in the requested language, so that I can display localized data to users.

#### Acceptance Criteria

1. THE Backend API SHALL accept a `language` query parameter (e.g., `/api/courses?language=am`) with values: `en` (English) or `am` (Amharic)
2. WHEN the `language` parameter is `am`, THE Backend API SHALL return translated fields for Courses, Vacancies, News, Events, Tenders, Services, Products, and other content models
3. WHEN the `language` parameter is missing or invalid, THE Backend API SHALL default to `en` (English)
4. WHEN an authenticated user has a `preferredLang` profile setting, THE Backend API MAY infer the language from the user's preference if the query parameter is not provided
5. THE Backend API response for a translated model SHALL include both English and Amharic fields when available (not stripped), so frontend can implement fallback logic
6. THE Backend API listing endpoints (e.g., `/api/courses`, `/api/vacancies`) SHALL respect the `language` parameter and return localized titles and descriptions
7. THE Backend API filtering and search functionality SHALL support searching in both English and Amharic content (case-insensitive)
8. THE Backend API performance SHALL not degrade due to translation fields; translation data SHALL be eagerly loaded or indexed appropriately

### Requirement 6: Admin Panel Content Translation Management

**User Story:** As an admin, I want to manage Amharic translations for all content types, so that I can ensure accurate and complete localization across the platform.

#### Acceptance Criteria

1. THE Admin Panel Course management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: title, description, and any other user-facing text fields
2. THE Admin Panel Vacancy management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: position title, job description, requirements
3. THE Admin Panel News management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: article title, excerpt, content
4. THE Admin Panel Event management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: event title, description
5. THE Admin Panel Tender management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: tender title, description
6. THE Admin Panel Service management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: service name, description
7. THE Admin Panel Product management form (CREATE/EDIT) SHALL display separate input fields for English and Amharic: product name, description
8. WHEN an admin saves a content item with only English text and no Amharic translation, THE system SHALL accept the submission and store only the English version
9. WHEN an admin views a list of content items (courses, vacancies, news), THE Admin Panel SHALL display which items have complete translations and which are missing Amharic translations (visual indicator)
10. WHEN an admin edits a previously created content item, THE Admin Panel form SHALL preserve and display existing Amharic translations, allowing updates

### Requirement 7: SEO and URL Handling for Multiple Languages

**User Story:** As a business owner, I want the platform to be optimized for search engines in both languages, so that users can discover content through search results in their preferred language.

#### Acceptance Criteria

1. THE Frontend SHALL implement language-prefixed URL routes (e.g., `/en/courses`, `/am/courses`, `/en/vacancies/123`, `/am/vacancies/123`)
2. WHEN a user visits `/courses` without a language prefix, THE Frontend SHALL redirect to `/en/courses` or `/am/courses` based on their language preference or browser locale
3. WHEN a user visits `/en/courses` or `/am/courses`, THE Frontend page title (`<title>`) SHALL be in the appropriate language
4. THE Frontend `<head>` section SHALL include language-specific meta tags: `<meta name="language" content="en">` or `<meta name="language" content="am">`
5. THE Frontend `<head>` section SHALL include `<link rel="alternate" hreflang="en" href="/en/path">` and `<link rel="alternate" hreflang="am" href="/am/path">` for each page (supporting multi-language SEO)
6. WHEN a user accesses a translated page (e.g., `/am/vacancies`), THE Frontend page content (`<h1>`, `<meta name="description">`, etc.) SHALL be in Amharic
7. THE Frontend URL slug for content items (courses, news, vacancies) MAY remain English-based (e.g., `/am/courses/web-development`) or support Amharic slugs; whichever is determined by backend slug generation
8. WHEN search engines crawl the site, THEY SHALL index both `/en/` and `/am/` versions of each page separately, with proper language metadata

### Requirement 8: Database Schema Updates for Translation Support

**User Story:** As a backend developer, I want the database to support storing Amharic translations alongside existing English content, so that content translations are persistent and queryable.

#### Acceptance Criteria

1. THE Course model SHALL include new fields: `titleAm` (String, nullable) and `descriptionAm` (String, nullable)
2. THE Vacancy model SHALL include new fields: `positionTitleAm` (String, nullable) and `descriptionAm` (String, nullable)
3. THE News model SHALL include new fields: `titleAm` (String, nullable), `excerptAm` (String, nullable), and `contentAm` (String, nullable)
4. THE Event model SHALL include new fields: `titleAm` (String, nullable) and `descriptionAm` (String, nullable)
5. THE Tender model SHALL include new fields: `titleAm` (String, nullable) and `descriptionAm` (String, nullable)
6. THE ServiceOffering model SHALL include new fields: `nameAm` (String, nullable) and `descriptionAm` (String, nullable)
7. THE Product model SHALL include new fields: `nameAm` (String, nullable) and `descriptionAm` (String, nullable)
8. THE ConsultancyRequest model SHALL include a new field: `subjectAm` (String, nullable) and `descriptionAm` (String, nullable)
9. THE Prisma migration SHALL be backward-compatible; existing records SHALL maintain their English data without errors
10. THE Database indices SHALL NOT be modified; query performance for English content SHALL remain unchanged
11. THE CmsPage model already includes `titleAm` and `contentAm` fields (verified in schema); no changes needed

### Requirement 9: Locale Detection and Browser Language Support

**User Story:** As a user, I want the platform to automatically detect my browser's language preference, so that I see content in my preferred language without manual selection.

#### Acceptance Criteria

1. WHEN a user visits the platform for the first time without a saved language preference, THE Frontend SHALL check the browser's `Accept-Language` header or `navigator.language` property
2. IF the browser language is Amharic (am, am-ET), THE Frontend SHALL default to displaying content in Amharic
3. IF the browser language is not Amharic or English, THE Frontend SHALL default to English
4. WHEN a user explicitly selects a language via the language switcher, THE Frontend SHALL respect that selection regardless of browser settings
5. WHEN an authenticated user has a `preferredLang` profile setting, THE Frontend SHALL always use the saved preference over browser detection

### Requirement 10: Translation File Management and Workflow

**User Story:** As a project manager, I want a clear process for maintaining translation files, so that translations stay current and organized.

#### Acceptance Criteria

1. THE Frontend translation JSON files SHALL be stored in `/frontend/src/i18n/locales/` with subdirectories for each language: `/en/` and `/am/`
2. THE Admin Panel translation JSON files SHALL be stored in `/admin/src/i18n/locales/` following the same structure
3. EACH translation namespace (e.g., "common", "courses", "vacancies") SHALL have separate JSON files for English and Amharic
4. WHEN a new translation key is added to English, A corresponding entry for Amharic SHALL be added (even if placeholder value is used)
5. THE Translation workflow SHALL be documented with guidelines for developers, translators, and admins on how to update translations
6. A missing translation key in Amharic SHALL not break the application; it SHALL fall back to English and optionally log a warning

### Requirement 11: Admin Language Preference and UI Translation

**User Story:** As an admin, I want to use the admin panel in my preferred language, so that I can work efficiently in the interface I'm comfortable with.

#### Acceptance Criteria

1. THE Admin Panel SHALL support the same language switching mechanism as the user frontend (language switcher in header)
2. WHEN an admin selects Amharic in the admin panel, ALL admin UI elements (buttons, labels, form fields, tables, messages) SHALL render in Amharic
3. WHEN an admin is editing content (e.g., course details), the admin interface label "Course Title" SHALL display as "የኮርስ ርዕስ" when set to Amharic, while the input field content remains editable in either language
4. THE Admin Panel user's language preference SHALL be persisted separately from the user's "preferred language" for the public site
5. WHEN an admin has no saved preference, THE Admin Panel SHALL default to English

### Requirement 12: Performance and Caching for Translations

**User Story:** As a platform operator, I want translation loading to be efficient, so that the application remains fast and responsive even with multiple languages.

#### Acceptance Criteria

1. THE Frontend i18n translation files SHALL be bundled and minified at build time, not loaded dynamically from the server at runtime
2. WHEN a user switches languages, THE Frontend translation strings SHALL be updated in memory without network requests (already loaded)
3. THE Backend API responses containing translated content SHALL be cached using HTTP headers (Cache-Control) to reduce database load
4. WHEN the same API endpoint is called multiple times with the same `language` parameter, THE Backend MAY return cached responses for 5 minutes (or configurable TTL)
5. THE Database queries for fetching translated content SHALL use efficient SQL to avoid N+1 query problems
6. WHEN translation fields are null or empty, THE Backend logic SHALL not perform expensive fallback queries; null SHALL be returned and frontend SHALL handle fallback

### Requirement 13: Validation and Data Integrity for Translations

**User Story:** As a system administrator, I want translations to be validated for quality and consistency, so that the platform maintains a professional appearance.

#### Acceptance Criteria

1. WHEN an admin enters Amharic text in a translation field, THE Admin Panel SHALL validate that the text is not empty if the field is marked as required
2. WHEN an admin enters Amharic text in a title field, THE Admin Panel form validation SHALL enforce maximum length constraints (e.g., 255 characters for Course title)
3. WHEN an admin enters Amharic text in a description field, THE Admin Panel form validation SHALL allow rich text formatting (if applicable) and enforce reasonable length limits
4. THE Backend API SHALL validate that translation fields conform to expected formats before storing in the database
5. WHEN a course, vacancy, or other content item lacks an Amharic translation, THE item's publication status SHALL NOT be blocked; English content alone is sufficient to publish

### Requirement 14: Fallback and Content Completeness

**User Story:** As a user, I want to always see readable content even if translations are incomplete, so that I can access information regardless of translation status.

#### Acceptance Criteria

1. WHEN a user requests Amharic content and no Amharic translation exists, THE Backend API SHALL return the English version instead of null
2. WHEN the Frontend displays content and Amharic text is missing, THE Frontend SHALL automatically fall back to English without displaying errors
3. WHEN a page has mixed content (some items translated, some not), THE Frontend SHALL display translated items in Amharic and untranslated items in English on the same page
4. THE fallback behavior SHALL be consistent across all pages and content types
5. WHEN an admin previews content in the admin panel before publishing, THE preview SHALL show which fields are translated and which are falling back to English

### Requirement 15: Content Audit and Translation Completeness Reporting

**User Story:** As a manager, I want visibility into translation coverage, so that I can prioritize completing missing translations.

#### Acceptance Criteria

1. THE Admin Panel dashboard or reporting section SHALL display translation statistics (e.g., "85% of courses have Amharic translations")
2. WHEN an admin navigates to content management pages (courses, vacancies, news), THE list view SHALL display a visual indicator (badge, icon, or status column) showing translation status (Complete, Partial, Missing)
3. THE Admin Panel filtering/sorting controls SHALL allow admins to filter content by translation status (e.g., "Show items missing Amharic translation")
4. WHEN an admin exports or views a content report, THE report SHALL include translation completeness data per item

### Requirement 16: Error Messages and System Notifications in Amharic

**User Story:** As a user, I want system messages, warnings, and error notifications to be in my selected language, so that I understand what's happening in the application.

#### Acceptance Criteria

1. WHEN the Frontend displays form validation errors (e.g., "Email is required"), THE error message SHALL be in the currently selected language
2. WHEN the Frontend displays API error messages (e.g., "Course not found"), THE error message SHALL be translated into the current language or display a fallback English message
3. WHEN the Frontend displays success notifications (e.g., "Profile updated successfully"), THE notification message SHALL be in the current language
4. WHEN the Backend API returns error messages in JSON responses (e.g., `{"error": "Validation failed"}`), THE message SHALL be in English (system language) or provided in multiple languages by the frontend
5. THE Admin Panel success/error messages SHALL be translated into the admin's selected language

### Requirement 17: Mobile Responsiveness and Language Support

**User Story:** As a mobile user, I want the mobile version of the platform to support Amharic with proper RTL rendering, so that the mobile experience is complete and usable.

#### Acceptance Criteria

1. WHEN the Frontend is accessed on a mobile device and the language is set to Amharic, THE layout SHALL be properly mirrored for RTL (similar to desktop)
2. WHEN the language switcher is accessed on mobile, THE user SHALL be able to select Amharic with the same ease as on desktop
3. WHEN mobile navigation (menu, sidebars, modals) is displayed in Amharic, THE text and elements SHALL be right-aligned and properly formatted
4. WHEN forms are filled out on mobile in Amharic, THE input fields and labels SHALL align correctly for RTL rendering

### Requirement 18: Testing Strategy for Translations

**User Story:** As a QA engineer, I want a clear testing approach for translation features, so that translation quality and functionality are verified before release.

#### Acceptance Criteria

1. THE test suite SHALL include tests verifying language switcher functionality (switching between English and Amharic)
2. THE test suite SHALL include tests verifying RTL CSS application when language is set to Amharic
3. THE test suite SHALL include tests verifying fallback behavior when translations are missing
4. THE test suite SHALL include tests for API endpoints with `language` query parameters returning correct translations
5. THE test suite SHALL include tests for form submission and validation messages in both languages
6. THE test suite SHALL include accessibility tests ensuring Amharic content is readable by screen readers

### Requirement 19: Documentation and Developer Guidelines

**User Story:** As a developer, I want clear guidelines on how to add translations to new features, so that internationalization is maintained consistently.

#### Acceptance Criteria

1. THE project documentation SHALL include a guide for developers on how to use the i18n system to translate UI strings
2. THE project documentation SHALL include instructions for adding new translation namespaces and keys
3. THE project documentation SHALL explain the process for admin to add Amharic translations to database content
4. THE project documentation SHALL provide examples of RTL-safe CSS and component patterns
5. THE project documentation SHALL list all environment variables or configuration needed for translation support

### Requirement 20: Scope of Translatable Content

**User Story:** As a business owner, I want clarity on what content will be translated, so that expectations are managed and translation effort is appropriately scoped.

#### Acceptance Criteria

1. THE following content models SHALL support Amharic translations: Course, Vacancy, News, Event, Tender, ServiceOffering, Product, ConsultancyRequest
2. THE CMS Pages (static content) already support Amharic translations (titleAm, contentAm fields exist)
3. THE Category model (used for filtering) MAY be extended to support Amharic translations in a future phase; for Phase 1, categories remain English-only
4. THE User-facing static UI strings (buttons, labels, form placeholders, navigation items) SHALL be translated via the i18n JSON files
5. THE Admin Panel UI strings SHALL be translated via separate admin i18n JSON files
6. THE following are OUT OF SCOPE for Phase 1: real-time translation of user-generated comments, bulk machine translation of existing content, translation of uploaded documents or attachments, translation of third-party library strings

### Requirement 21: User Guidance and Learning Resources

**User Story:** As a new user, I want help text and guidance available in my language, so that I understand how to use platform features.

#### Acceptance Criteria

1. WHEN a user hovers over a help icon or "?" button in the UI, THE tooltip or help text SHALL display in the user's selected language
2. WHEN a user views an empty state (e.g., "No courses available"), THE message SHALL be in the selected language
3. WHEN a user views onboarding or tutorial content, THE text SHALL be available in both English and Amharic (or defaulted appropriately)

