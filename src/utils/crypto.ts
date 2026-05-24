import CryptoJS from 'crypto-js';

const FRONTEND_KEY =
  import.meta.env.VITE_FRONTEND_ENCRYPTION_KEY || 'Fr0ntend$ecr3tK3y@2024';

/**
 * Level 1 Encryption (Frontend layer)
 * Encrypts plaintext before sending to backend
 * Backend will then apply Level 2 on top before storing in MongoDB
 */
export const encryptLevel1 = (data: string): string => {
  if (!data) return '';
  return CryptoJS.AES.encrypt(data, FRONTEND_KEY).toString();
};

/**
 * Level 1 Decryption (Frontend removes its own layer)
 * Backend strips Level 2 before sending → frontend strips Level 1 to get plaintext
 */
export const decryptLevel1 = (encryptedData: string): string => {
  if (!encryptedData) return '';
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, FRONTEND_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return '';
  }
};

/**
 * SHA-256 hash for auth fields (email, password)
 * Sent to backend alongside encrypted data for login validation
 * These hashes are stored separately and never reversed
 */
export const hashForAuth = (data: string): string => {
  return CryptoJS.SHA256(data.trim().toLowerCase()).toString(CryptoJS.enc.Hex);
};

/**
 * Encrypt a full student object — all string fields get Level1 encryption
 */
export interface StudentFormData {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password: string;
}

export interface EncryptedPayload extends Record<string, string> {
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  password: string;
  emailHash: string;
  passwordHash: string;
}

export const encryptStudentData = (data: StudentFormData): EncryptedPayload => {
  return {
    fullName: encryptLevel1(data.fullName),
    email: encryptLevel1(data.email),
    phoneNumber: encryptLevel1(data.phoneNumber),
    dateOfBirth: encryptLevel1(data.dateOfBirth),
    gender: encryptLevel1(data.gender),
    address: encryptLevel1(data.address),
    courseEnrolled: encryptLevel1(data.courseEnrolled),
    password: encryptLevel1(data.password),
    // Hashes for server-side auth validation (not reversible)
    emailHash: hashForAuth(data.email),
    passwordHash: hashForAuth(data.password),
  };
};

/**
 * Decrypt a student object received from backend (Level2 already stripped)
 */
export interface DecryptedStudent {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  createdAt: string;
  updatedAt: string;
}

export const decryptStudentData = (data: Record<string, string>): DecryptedStudent => {
  return {
    _id: data._id,
    fullName: decryptLevel1(data.fullName),
    email: decryptLevel1(data.email),
    phoneNumber: decryptLevel1(data.phoneNumber),
    dateOfBirth: decryptLevel1(data.dateOfBirth),
    gender: decryptLevel1(data.gender),
    address: decryptLevel1(data.address),
    courseEnrolled: decryptLevel1(data.courseEnrolled),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};
