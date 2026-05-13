import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getStudent, updateStudent, deleteStudent } from '../api';
import StudentForm from './StudentForm';

function initials(name) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getStudent(id)
      .then(setStudent)
      .catch((err) => setError(err.message));
  }, [id]);

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      const updated = await updateStudent(id, form);
      setStudent(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${student.name}? This action cannot be undone.`))
      return;
    try {
      await deleteStudent(id);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <div className="error-banner">{error}</div>;
  if (!student) return <div className="loading">Loading...</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Details</h1>
          <div className="page-subtitle">View and manage student information</div>
        </div>
        <button className="btn btn-outline" onClick={() => navigate('/')}>
          ← Back
        </button>
      </div>

      <div className="detail-card">
        <div className="detail-header">
          <div className="detail-avatar">{initials(student.name)}</div>
          <div>
            <div className="detail-name">{student.name}</div>
            <div className="detail-roll">
              {student.rollNumber} · {student.course}
            </div>
          </div>
        </div>
        <div className="detail-body">
          <div className="info-grid">
            <div className="info-item">
              <div className="info-label">Email</div>
              <div className="info-value">{student.email}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Phone</div>
              <div className="info-value">{student.phone || '—'}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Course</div>
              <div className="info-value">{student.course}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Year</div>
              <div className="info-value">Year {student.year}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Grade / CGPA</div>
              <div className="info-value">{student.grade || 'N/A'}</div>
            </div>
            <div className="info-item">
              <div className="info-label">Enrolled</div>
              <div className="info-value">
                {new Date(student.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
            </div>
            {student.address && (
              <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                <div className="info-label">Address</div>
                <div className="info-value">{student.address}</div>
              </div>
            )}
          </div>
          <div className="detail-actions">
            <button className="btn" onClick={() => setEditing(true)}>
              ✏️ Edit Details
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              🗑️ Delete Student
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <StudentForm
          student={student}
          onSubmit={handleUpdate}
          onClose={() => setEditing(false)}
          saving={saving}
        />
      )}
    </>
  );
}

export default StudentDetail;
