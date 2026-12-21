import { useState } from 'react';
import { SERVICE_CATEGORIES, YEAR_OPTIONS } from '../data/sampleQueue';

// Accessible token request form with field-level validation.
export default function TokenForm({ onSubmitToken }) {
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    department: '',
    yearOfStudy: YEAR_OPTIONS[0],
    serviceType: SERVICE_CATEGORIES[0],
    description: '',
    priorityRequested: false,
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const required = ['studentName', 'studentId', 'department', 'yearOfStudy', 'serviceType'];
    const nextErrors = Object.fromEntries(required.map((key) => [key, String(formData[key] || '').trim() ? '' : 'This field is required.']));
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    onSubmitToken?.({ ...formData, studentName: formData.studentName.trim(), studentId: formData.studentId.trim(), department: formData.department.trim(), description: formData.description.trim() });
  };

  return (
    <form className="token-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="studentName">Student Name</label>
        <input
          id="studentName"
          name="studentName"
          type="text"
          value={formData.studentName}
          onChange={handleChange}
          placeholder="Enter full name"
          required aria-invalid={Boolean(errors.studentName)} aria-describedby="studentName-error"
        />
        {errors.studentName && <span className="field-error" id="studentName-error">{errors.studentName}</span>}
      </div>

      <div className="form-group checkbox-group"><label htmlFor="priorityRequested"><input id="priorityRequested" name="priorityRequested" type="checkbox" checked={formData.priorityRequested} onChange={(event) => setFormData((prev) => ({ ...prev, priorityRequested: event.target.checked }))} /> Request priority review (staff approval required)</label></div>

      <div className="form-group">
        <label htmlFor="studentId">Student ID</label>
        <input
          id="studentId"
          name="studentId"
          type="text"
          value={formData.studentId}
          onChange={handleChange}
          placeholder="e.g. CS2023014"
          required aria-invalid={Boolean(errors.studentId)} aria-describedby="studentId-error"
        />
        {errors.studentId && <span className="field-error" id="studentId-error">{errors.studentId}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="department">Department</label>
        <input
          id="department"
          name="department"
          type="text"
          value={formData.department}
          onChange={handleChange}
          placeholder="e.g. Computer Science"
          required aria-invalid={Boolean(errors.department)} aria-describedby="department-error"
        />
        {errors.department && <span className="field-error" id="department-error">{errors.department}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="yearOfStudy">Year of Study</label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          value={formData.yearOfStudy}
          onChange={handleChange}
          required aria-invalid={Boolean(errors.yearOfStudy)}
        >
          {YEAR_OPTIONS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        {errors.yearOfStudy && <span className="field-error">{errors.yearOfStudy}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="serviceType">Service Required</label>
        <select
          id="serviceType"
          name="serviceType"
          value={formData.serviceType}
          onChange={handleChange}
          required aria-invalid={Boolean(errors.serviceType)}
        >
          {SERVICE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.serviceType && <span className="field-error">{errors.serviceType}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="description">Optional Description</label>
        <textarea
          id="description"
          name="description"
          rows="3"
          value={formData.description}
          onChange={handleChange}
          placeholder="Any notes (e.g. number of pages, binding type)"
        />
      </div>

      <button type="submit">Request Token</button>
    </form>
  );
}
