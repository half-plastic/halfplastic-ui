/** What the privacy, terms and support pages share. Files with a leading underscore are not pages. */

/** Where people can write. */
export const email: string = 'avichandra2k1@outlook.com';
/** Whose law the terms are under, as it reads after "the law of". */
export const law: string = 'India';
/** Change it whenever one of the texts changes. */
export const changed = '27 December 2026';

/** The address as a link, once there is one. */
export const mail = email.includes('@') ? `mailto:${email}` : undefined;
