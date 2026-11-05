/** Owner email for navigation only; admin data access is always verified by the server role check. */
export const OWNER_EMAIL = "marklyy0708@gmail.com";
export const isOwnerEmail = (email?: string | null) => (email ?? "").toLowerCase() === OWNER_EMAIL;
