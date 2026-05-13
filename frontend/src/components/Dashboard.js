import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../api';
import StudentForm from './StudentForm';

function initials(name) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return <div className={`toast ${type}`}>{message}</div>;
}

function Dashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const loadStudents = () => {
    setLoading(true);
    getStudents()
      .then(setStudents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const filtered = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(search.toLowerCase());
      const matchesYear = !yearFilter || s.year === Number(yearFilter);
      const matchesCourse = !courseFilter || s.course === courseFilter;
      return matchesSearch && matchesYear && matchesCourse;
    });
  }, [students, search, yearFilter, courseFilter]);

  const courses = useMemo(
    () => [...new Set(students.map((s) => s.course))].sort(),
    [students]
  );

  const stats = useMemo(() => {
    const total = students.length;
    const uniqueCourses = courses.length;
    const avgYear =
      total > 0
        ? (students.reduce((sum, s) => sum + (s.year || 0), 0) / total).toFixed(1)
        : 0;
    const newThisMonth = students.filter((s) => {
      const date = new Date(s.createdAt);
      const now = new Date();
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }).length;
    return { total, uniqueCourses, avgYear, newThisMonth };
  }, [students, courses]);

  const handleAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const handleEdit = (student, e) => {
    if (e) e.stopPropagation();
    setEditing(student);
    setShowForm(true);
  };

  const handleSubmit = async (form) => {
    setSaving(true);
    try {
      if (editing) {
        const updated = await updateStudent(editing._id, form);
        setStudents((prev) =>
          prev.map((s) => (s._id === updated._id ? updated : s))
        );
        setToast({ message: 'Student updated successfully', type: 'success' });
      } else {
        const created = await createStudent(form);
        setStudents((prev) => [created, ...prev]);
        setToast({ message: 'Student added successfully', type: 'success' });
      }
      setShowForm(false);
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) return;
    try {
      await deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s._id !== id));
      setToast({ message: 'Student deleted', type: 'success' });
    } catch (err) {
      setToast({ message: err.message, type: 'error' });
    }
  };

  if (loading) return <div className="loading">Loading students...</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <div className="page-subtitle">
            Manage your student records and information
          </div>
        </div>
        <button className="btn" onClick={handleAdd}>
          <span>+</span> Add Student
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon indigo">👥</div>
          <div>
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{stats.total}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📚</div>
          <div>
            <div className="stat-label">Active Courses</div>
            <div className="stat-value">{stats.uniqueCourses}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">📈</div>
          <div>
            <div className="stat-label">Average Year</div>
            <div className="stat-value">{stats.avgYear}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon rose">✨</div>
          <div>
            <div className="stat-label">New This Month</div>
            <div className="stat-value">{stats.newThisMonth}</div>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by name, email, or roll number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="">All Courses</option>
          {courses.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="filter-select"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
        >
          <option value="">All Years</option>
          <option value="1">1st Year</option>
          <option value="2">2nd Year</option>
          <option value="3">3rd Year</option>
          <option value="4">4th Year</option>
          <option value="5">5th Year</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🎓</div>
          <h3>
            {students.length === 0 ? 'No students yet' : 'No students match your filters'}
          </h3>
          <p>
            {students.length === 0
              ? 'Get started by adding your first student record.'
              : 'Try adjusting your search or filters.'}
          </p>
          {students.length === 0 && (
            <button className="btn" onClick={handleAdd}>
              + Add your first student
            </button>
          )}
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Roll Number</th>
                <th>Course</th>
                <th>Year</th>
                <th>Grade</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s._id}
                  onClick={() => navigate(`/students/${s._id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <div className="student-cell">
                      <div className="student-avatar">{initials(s.name)}</div>
                      <div className="student-info">
                        <span className="student-name">{s.name}</span>
                        <span className="student-email">{s.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-gray">{s.rollNumber}</span>
                  </td>
                  <td>{s.course}</td>
                  <td>
                    <span className="badge badge-indigo">Year {s.year}</span>
                  </td>
                  <td>
                    <span className="badge badge-green">{s.grade || 'N/A'}</span>
                  </td>
                  <td>
                    <div className="action-btns" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="icon-btn primary"
                        title="Edit"
                        onClick={(e) => handleEdit(s, e)}
                      >
                        ✏️
                      </button>
                      <button
                        className="icon-btn danger"
                        title="Delete"
                        onClick={(e) => handleDelete(s._id, s.name, e)}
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

      {showForm && (
        <StudentForm
          student={editing}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          saving={saving}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}

export default Dashboard;
