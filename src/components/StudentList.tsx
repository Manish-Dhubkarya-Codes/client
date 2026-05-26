import { useState, useEffect, useCallback } from 'react';
import { getAllStudentsApi, deleteStudentApi } from '../api/studentApi';
import { decryptStudentData, DecryptedStudent } from '../utils/crypto';
import StudentForm from './StudentForm';

interface StudentListProps {
  loggedInId: string;
  onLogout: () => void;
}
export default function StudentList({ loggedInId, onLogout }: StudentListProps) {
  const [students, setStudents] = useState<DecryptedStudent[]>([]);
  const [rawEncrypted, setRawEncrypted] = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editStudent, setEditStudent] = useState<DecryptedStudent | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DecryptedStudent | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');
  const [showEncryptedView, setShowEncryptedView] = useState(false);
  const [selectedRawIndex, setSelectedRawIndex] = useState<number | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      /**
       * Decryption Flow:
       * 1. Backend returns Level1-encrypted data (Level2 already stripped by backend)
       * 2. Frontend decrypts Level1 using VITE_FRONTEND_KEY
       * 3. Plaintext displayed in the table
       */
      const res = await getAllStudentsApi();
      if (res.success) {
        const raw: Record<string, string>[] = res.data;
        setRawEncrypted(raw);
        const decrypted = raw.map(decryptStudentData);
        setStudents(decrypted);
      }
    } catch {
      setError('Failed to fetch students. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

const handleDelete = async () => {
  if (!deleteTarget) return;

  const isSelfDelete = deleteTarget._id === loggedInId;

  setDeleting(true);
  try {
    await deleteStudentApi(deleteTarget._id);
    setDeleteTarget(null);

    if (isSelfDelete) {
      // ✅ Fix: Terminate access immediately after self-deletion
      onLogout();
    } else {
      fetchStudents();
    }
  } catch {
    setError('Failed to delete student. Please try again.');
  } finally {
    setDeleting(false);
  }
};

  const filteredStudents = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.courseEnrolled.toLowerCase().includes(q) ||
      s.gender.toLowerCase().includes(q)
    );
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const shortenEncrypted = (str: string) =>
    str.length > 24 ? str.slice(0, 12) + '…' + str.slice(-6) : str;

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
            🔍
          </span>
          <input
            type="text"
            className="form-input"
            placeholder="Search by name, email, course…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <button
          className={`btn ${showEncryptedView ? 'btn-success' : 'btn-secondary'} btn-sm`}
          onClick={() => setShowEncryptedView((p) => !p)}
        >
          {showEncryptedView ? '🔓 Show Decrypted' : '🔒 Show Encrypted'}
        </button>

        <button className="btn btn-secondary btn-sm" onClick={fetchStudents} disabled={loading}>
          {loading ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '↻'}
          Refresh
        </button>
      </div>

      {/* Encrypted Data Inspector */}
      {showEncryptedView && selectedRawIndex !== null && rawEncrypted[selectedRawIndex] && (
        <div className="card" style={{ marginBottom: '1rem', borderColor: 'rgba(79,110,247,0.3)' }}>
          <div className="card-header">
            <span className="card-title">
              🔐 Encrypted Data Inspector — {students[selectedRawIndex]?.fullName}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedRawIndex(null)}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {['fullName', 'email', 'phoneNumber', 'dateOfBirth', 'gender', 'address', 'courseEnrolled', 'password'].map((field) => (
              <div key={field}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                  {field}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#7a9ef8', background: 'rgba(79,110,247,0.05)', padding: '6px 10px', borderRadius: 6, border: '1px solid rgba(79,110,247,0.15)', wordBreak: 'break-all' }}>
                  {rawEncrypted[selectedRawIndex]?.[field] || '—'}
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            ↑ This is Level1-encrypted data (after backend stripped Level2). Frontend decrypts this to display the table.
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          <span>⚠️</span>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <div>
            <div className="spinner" style={{ width: 32, height: 32, margin: '0 auto 1rem' }} />
            <p style={{ textAlign: 'center' }}>Fetching & decrypting records…</p>
          </div>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🎓</div>
          <p>
            {search
              ? `No students match "${search}"`
              : 'No students registered yet.'}
          </p>
          {!search && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Use the Register tab to add the first student.
            </p>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Phone</th>
                <th>Date of Birth</th>
                <th>Gender</th>
                <th>Course</th>
                {showEncryptedView && <th>Encrypted</th>}
                <th>Registered</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student, idx) => (
                <tr key={student._id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {idx + 1}
                  </td>

                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: `hsl(${(student.fullName.charCodeAt(0) * 7) % 360}, 60%, 50%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        fontWeight: 700,
                        color: 'white',
                        flexShrink: 0,
                      }}>
                        {student.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{student.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.email}</div>
                      </div>
                    </div>
                  </td>

                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {student.phoneNumber}
                  </td>

                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {formatDate(student.dateOfBirth)}
                  </td>

                  <td>
                    <span className={`badge ${student.gender === 'Male' ? 'badge-blue' : student.gender === 'Female' ? 'badge-purple' : 'badge-green'}`}>
                      {student.gender}
                    </span>
                  </td>

                  <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: 160 }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {student.courseEnrolled}
                    </div>
                  </td>

                  {showEncryptedView && (
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedRawIndex(idx === selectedRawIndex ? null : idx)}
                        style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)' }}
                      >
                        {selectedRawIndex === idx ? '▲ Hide' : `🔐 ${shortenEncrypted(rawEncrypted[idx]?.email || '')}`}
                      </button>
                    </td>
                  )}

                  <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {formatDate(student.createdAt)}
                  </td>

                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <button
                        className="btn btn-secondary btn-icon"
                        title="Edit student"
                        onClick={() => {
                          setEditStudent(student);
                          setShowEditModal(true);
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-danger btn-icon"
                        title="Delete student"
                        onClick={() => setDeleteTarget(student)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        {filteredStudents.length} of {students.length} student{students.length !== 1 ? 's' : ''}
        {search ? ` matching "${search}"` : ''}
        &nbsp;·&nbsp;
        <span style={{ fontFamily: 'var(--font-mono)', color: '#4ade80' }}>
          🔓 All fields decrypted via AES-Level-1
        </span>
      </div>

      {/* ── Edit Modal ───────────────────────────────────────────────────────── */}
      {showEditModal && editStudent && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowEditModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">
                ✏️ Edit Student — {editStudent.fullName}
              </span>
              <button className="btn btn-secondary btn-icon" onClick={() => setShowEditModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="encryption-badge" style={{ marginBottom: '1.25rem' }}>
                <span>🔐</span>
                <span>Updated fields will be re-encrypted before saving</span>
              </div>
              <StudentForm
                editData={editStudent}
                onSuccess={() => {
                  setShowEditModal(false);
                  setEditStudent(null);
                  fetchStudents();
                }}
                onCancel={() => {
                  setShowEditModal(false);
                  setEditStudent(null);
                }}
                isModal
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Dialog ─────────────────────────────────────────── */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal confirm-dialog">
            <div className="modal-body">
              <div className="confirm-icon">🗑️</div>
              <p className="confirm-title">Delete Student?</p>
             <p className="confirm-message">
  Are you sure you want to delete <strong>{deleteTarget.fullName}</strong>?
  {deleteTarget._id === loggedInId && (
    <span style={{ color: '#ef4444', display: 'block', marginTop: '8px', fontWeight: 600 }}>
      ⚠️ This is your own account. You will be logged out immediately.
    </span>
  )}
  This action cannot be undone and all encrypted data will be permanently removed.
</p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? <><span className="spinner" /> Deleting…</> : '🗑️ Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
