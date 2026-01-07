import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../api/axiosClient'
import { useAuth } from '../context/AuthContext'

const expertiseOptions = [
  'Web Development',
  'AI',
  'Data Science',
  'Cyber Security',
  'Mobile Development',
  'Cloud Computing',
  'DevOps',
  'Machine Learning',
  'Blockchain',
  'UI/UX Design',
  'Software Engineering',
  'Database Management',
]

function EditProfile() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({
    role: 'student',
    name: '',
    bio: '',
    department: '',
    graduationYear: '',
    expertise: [],
    currentCompany: '',
    jobTitle: '',
    yearsOfExperience: '',
    linkedinUrl: '',
    areaOfInterest: [],
    yearOfStudy: '',
  })

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiClient.get('/api/users/me')
        const data = res.data || {}
        setForm((prev) => ({
          ...prev,
          role: data.role === 'pending' ? 'student' : data.role || 'student',
          name: data.name || '',
          bio: data.bio || '',
          department: data.department || '',
          graduationYear: data.graduationYear || '',
          expertise: data.expertise || [],
          currentCompany: data.currentCompany || '',
          jobTitle: data.jobTitle || '',
          yearsOfExperience: data.yearsOfExperience || '',
          linkedinUrl: data.linkedinUrl || '',
          areaOfInterest: data.areaOfInterest || [],
          yearOfStudy: data.yearOfStudy || '',
        }))
      } catch (err) {
        const message =
          err.response?.data?.message || err.response?.data?.error || 'Failed to load profile.'
        setError(message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleCheckboxList = (field, value, checked) => {
    setForm((prev) => {
      const current = prev[field] || []
      return {
        ...prev,
        [field]: checked ? [...current, value] : current.filter((v) => v !== value),
      }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await apiClient.put('/api/users/me', {
        ...form,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
        yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : undefined,
        yearOfStudy: form.yearOfStudy ? Number(form.yearOfStudy) : undefined,
      })
      await refreshUser()
      setSuccess('Profile updated successfully.')

      // Redirect based on role selection
      if (form.role === 'student') {
        navigate('/student', { replace: true })
      } else if (form.role === 'alumni') {
        navigate('/alumni', { replace: true })
      }
    } catch (err) {
      const message =
        err.response?.data?.message || err.response?.data?.error || 'Failed to update profile.'
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="auth-message">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 900 }}>
        <h1 className="auth-title">Complete Your Profile</h1>
        <p className="auth-subtitle">Choose your path and add details (LinkedIn-style).</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-label">
            <span>I am a</span>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="auth-input"
              required
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
            </select>
          </label>

          <label className="auth-label">
            <span>Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="auth-input"
              required
            />
          </label>

          <label className="auth-label">
            <span>Department</span>
            <input
              type="text"
              name="department"
              value={form.department}
              onChange={handleChange}
              className="auth-input"
            />
          </label>

          <label className="auth-label">
            <span>Graduation Year</span>
            <input
              type="number"
              name="graduationYear"
              value={form.graduationYear}
              onChange={handleChange}
              className="auth-input"
              min="1990"
              max="2100"
            />
          </label>

          <label className="auth-label">
            <span>Bio</span>
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className="auth-input"
              rows={3}
              placeholder="Tell students about your journey and what you can help with."
            />
          </label>

          {form.role === 'alumni' && (
            <>
              <div className="auth-label">
                <span>Areas of Mastery</span>
                <div style={{ marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', padding: '0.5rem' }}>
                  {expertiseOptions.map((exp) => (
                    <label
                      key={exp}
                      style={{ display: 'block', padding: '0.4rem', cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        value={exp}
                        checked={form.expertise?.includes(exp) || false}
                        onChange={(e) => handleCheckboxList('expertise', exp, e.target.checked)}
                        style={{ marginRight: '0.5rem' }}
                      />
                      {exp}
                    </label>
                  ))}
                </div>
              </div>

              <label className="auth-label">
                <span>Current Company</span>
                <input
                  type="text"
                  name="currentCompany"
                  value={form.currentCompany}
                  onChange={handleChange}
                  className="auth-input"
                />
              </label>

              <label className="auth-label">
                <span>Job Title</span>
                <input
                  type="text"
                  name="jobTitle"
                  value={form.jobTitle}
                  onChange={handleChange}
                  className="auth-input"
                />
              </label>

              <label className="auth-label">
                <span>Years of Experience</span>
                <input
                  type="number"
                  name="yearsOfExperience"
                  value={form.yearsOfExperience}
                  onChange={handleChange}
                  className="auth-input"
                  min="0"
                  max="80"
                />
              </label>

              <label className="auth-label">
                <span>LinkedIn URL</span>
                <input
                  type="url"
                  name="linkedinUrl"
                  value={form.linkedinUrl}
                  onChange={handleChange}
                  className="auth-input"
                  placeholder="https://www.linkedin.com/in/yourprofile"
                />
              </label>
            </>
          )}

          {form.role === 'student' && (
            <>
              <div className="auth-label">
                <span>Areas of Interest</span>
                <div style={{ marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '4px', padding: '0.5rem' }}>
                  {expertiseOptions.map((exp) => (
                    <label
                      key={exp}
                      style={{ display: 'block', padding: '0.4rem', cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        value={exp}
                        checked={form.areaOfInterest?.includes(exp) || false}
                        onChange={(e) => handleCheckboxList('areaOfInterest', exp, e.target.checked)}
                        style={{ marginRight: '0.5rem' }}
                      />
                      {exp}
                    </label>
                  ))}
                </div>
              </div>

              <label className="auth-label">
                <span>Year of Study</span>
                <input
                  type="number"
                  name="yearOfStudy"
                  value={form.yearOfStudy}
                  onChange={handleChange}
                  className="auth-input"
                  min="1"
                  max="8"
                />
              </label>
            </>
          )}

          {error && <p className="auth-message auth-error">{error}</p>}
          {success && <p className="auth-message auth-success">{success}</p>}

          <button className="auth-button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save & Continue'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default EditProfile
