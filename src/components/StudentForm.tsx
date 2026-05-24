import { useState, useEffect } from 'react';
import { encryptStudentData, StudentFormData, DecryptedStudent } from '../utils/crypto';
import { registerStudentApi, updateStudentApi } from '../api/studentApi';

interface StudentFormProps {
  successMessage?: string;
  submitLabel?: string;
  editData?: (DecryptedStudent & { _raw?: Record<string, string> }) | null;
  onSuccess: () => void;
  onCancel?: () => void;
  isModal?: boolean;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  courseEnrolled?: string;
  password?: string;
}

const COURSES = [
  'B.Tech Computer Science',
  'B.Tech Information Technology',
  'B.Tech Electronics & Communication',
  'B.Tech Mechanical Engineering',
  'BCA',
  'MCA',
  'MBA',
  'B.Com',
  'B.Sc Mathematics',
  'B.Sc Physics',
  'B.Sc Chemistry',
];

const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePhone = (phone: string) =>
  /^[+]?[\d\s\-()]{10,15}$/.test(phone);

const emptyForm: StudentFormData = {
  fullName: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: '',
  gender: '',
  address: '',
  courseEnrolled: '',
  password: '',
};

export default function StudentForm({
  editData,
  onSuccess,
  onCancel,
  isModal = false,
  successMessage,
  submitLabel,
}: StudentFormProps) {
  const [form, setForm] = useState<StudentFormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isEditing = !!editData;

  // Populate form when editing
  useEffect(() => {
    if (editData) {
      // editData is already decrypted (Level1 stripped)
      setForm({
        fullName: editData.fullName || '',
        email: editData.email || '',
        phoneNumber: editData.phoneNumber || '',
        dateOfBirth: editData.dateOfBirth || '',
        gender: editData.gender || '',
        address: editData.address || '',
        courseEnrolled: editData.courseEnrolled || '',
        password: '', // Don't pre-fill password for security
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
    setApiError('');
    setApiSuccess('');
  }, [editData]);

  const setField = (field: keyof StudentFormData, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    else if (form.fullName.trim().length < 2) e.fullName = 'Name must be at least 2 characters';

    if (!form.email.trim()) e.email = 'Email is required';
    else if (!validateEmail(form.email)) e.email = 'Enter a valid email address';

    if (!form.phoneNumber.trim()) e.phoneNumber = 'Phone number is required';
    else if (!validatePhone(form.phoneNumber)) e.phoneNumber = 'Enter a valid phone number (10–15 digits)';

    if (!form.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
    else {
      const dob = new Date(form.dateOfBirth);
      const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000);
      if (age < 15 || age > 60) e.dateOfBirth = 'Age must be between 15 and 60 years';
    }

    if (!form.gender) e.gender = 'Please select a gender';
    if (!form.address.trim()) e.address = 'Address is required';
    else if (form.address.trim().length < 10) e.address = 'Enter a complete address';
    if (!form.courseEnrolled) e.courseEnrolled = 'Please select a course';

    if (!isEditing || form.password) {
      if (!form.password) e.password = 'Password is required';
      else if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
      else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(form.password))
        e.password = 'Must include uppercase, lowercase and a number';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setApiSuccess('');
    if (!validate()) return;

    setLoading(true);
    try {
      /**
       * Encryption Flow (Registration/Update):
       * 1. Frontend encrypts each field with Level 1 (AES using VITE_FRONTEND_KEY)
       * 2. SHA-256 hashes of email & password computed for auth indexing
       * 3. Encrypted payload + hashes sent to backend
       * 4. Backend applies Level 2 encryption on top → stores double-encrypted in MongoDB
       */
      const payload = encryptStudentData(form);

      if (isEditing && editData) {
        await updateStudentApi(editData._id, payload);
        setApiSuccess(successMessage || 'Student updated successfully! 🎉');
      } else {
        await registerStudentApi(payload);
        setApiSuccess(successMessage || 'Student registered successfully! 🎉');
        if (!isEditing) setForm(emptyForm);
      }

      setTimeout(() => {
        onSuccess();
        setApiSuccess('');
      }, 1200);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setApiError(error.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {!isModal && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="encryption-badge" style={{ width: 'fit-content' }}>
            <span>🔐</span>
            <span>All fields encrypted with AES-256 (Level 1) before transmission</span>
          </div>
        </div>
      )}

      {apiError && (
        <div className="alert alert-error">
          <span>⚠️</span>
          {apiError}
        </div>
      )}

      {apiSuccess && (
        <div className="alert alert-success">
          <span>✅</span>
          {apiSuccess}
        </div>
      )}

      {/* Row 1: Full Name + Email */}
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            className={`form-input ${errors.fullName ? 'error' : ''}`}
            placeholder="John Doe"
            value={form.fullName}
            onChange={(e) => setField('fullName', e.target.value)}
          />
          {errors.fullName && <p className="form-error">{errors.fullName}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="student@example.com"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
          />
          {errors.email && <p className="form-error">{errors.email}</p>}
        </div>
      </div>

      {/* Row 2: Phone + DOB */}
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input
            type="tel"
            className={`form-input ${errors.phoneNumber ? 'error' : ''}`}
            placeholder="+91 98765 43210"
            value={form.phoneNumber}
            onChange={(e) => setField('phoneNumber', e.target.value)}
          />
          {errors.phoneNumber && <p className="form-error">{errors.phoneNumber}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Date of Birth</label>
          <input
            type="date"
            className={`form-input ${errors.dateOfBirth ? 'error' : ''}`}
            value={form.dateOfBirth}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setField('dateOfBirth', e.target.value)}
          />
          {errors.dateOfBirth && <p className="form-error">{errors.dateOfBirth}</p>}
        </div>
      </div>

      {/* Row 3: Gender + Course */}
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Gender</label>
          <select
            className={`form-select ${errors.gender ? 'error' : ''}`}
            value={form.gender}
            onChange={(e) => setField('gender', e.target.value)}
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          {errors.gender && <p className="form-error">{errors.gender}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Course Enrolled</label>
          <select
            className={`form-select ${errors.courseEnrolled ? 'error' : ''}`}
            value={form.courseEnrolled}
            onChange={(e) => setField('courseEnrolled', e.target.value)}
          >
            <option value="">Select course</option>
            {COURSES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {errors.courseEnrolled && <p className="form-error">{errors.courseEnrolled}</p>}
        </div>
      </div>

      {/* Address */}
      <div className="form-group">
        <label className="form-label">Address</label>
        <input
          type="text"
          className={`form-input ${errors.address ? 'error' : ''}`}
          placeholder="123 Main Street, City, State, Pincode"
          value={form.address}
          onChange={(e) => setField('address', e.target.value)}
        />
        {errors.address && <p className="form-error">{errors.address}</p>}
      </div>

      {/* Password */}
      <div className="form-group">
        <label className="form-label">
          Password {isEditing && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'none', fontWeight: 400 }}>(leave blank to keep current)</span>}
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder={isEditing ? 'New password (optional)' : 'Min 8 chars, upper/lower/number'}
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            style={{ paddingRight: '44px' }}
          />
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--text-muted)',
              fontSize: '14px',
              padding: '4px',
            }}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
        {errors.password && <p className="form-error">{errors.password}</p>}
      </div>

      {/* Actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.75rem',
          marginTop: '0.5rem',
        }}
      >
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" />
              {isEditing ? 'Updating...' : 'Registering...'}
            </>
          ) : (
            <>
              🔐 {submitLabel ?? (isEditing ? 'Update Student' : 'Register Student')}
            </>
          )}
        </button>
      </div>
    </form>
  );
}