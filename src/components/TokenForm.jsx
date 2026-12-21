import { useState } from 'react';
import { SERVICE_CATEGORIES, YEAR_OPTIONS } from '../data/sampleQueue';

export default function TokenForm({ onSubmitToken }) {
  const [formData, setFormData] = useState({
    studentName: '',
    studentId: '',
    department: '',
    yearOfStudy: YEAR_OPTIONS[0],
    serviceType: SERVICE_CATEGORIES[0],
    description: '',
  });

  const [errors, setErrors] = useState({});

  const validate = (data) => {
    const nextErrors = {};
    if (!data.studentName.trim() || data.studentName.trim().length < 2) {
      nextErrors.studentName = 'Please enter your full name (at least 2 characters).';
    }
    if (!data.studentId.trim() || !/^[a-zA-Z0-9_-]{3,20}$/.test(data.studentId.trim())) {
      nextErrors.studentId = 'Please enter a valid Student ID (3–20 letters/numbers).';
    }
    if (!data.department.trim() || data.department.trim().length < 2) {
      nextErrors.department = 'Please enter your academic department.';
    }
    if (!data.yearOfStudy) {
      nextErrors.yearOfStudy = 'Please select your year of study.';
    }
    if (!data.serviceType) {
      nextErrors.serviceType = 'Please select a service category.';
    }
    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanedData = {
      studentName: formData.studentName.trim(),
      studentId: formData.studentId.trim().toUpperCase(),
      department: formData.department.trim(),
      yearOfStudy: formData.yearOfStudy,
      serviceType: formData.serviceType,
      description: formData.description.trim(),
    };

    if (onSubmitToken) {
      onSubmitToken(cleanedData);
    }
  };

  return (
    <form className="token-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="studentName">
          Student Name <span className="required">*</span>
        </label>
        <input
          id="studentName"
          name="studentName"
          type="text"
          value={formData.studentName}
          onChange={handleChange}
          placeholder="Enter full name"
          aria-invalid={Boolean(errors.studentName)}
        />
        {errors.studentName && <p className="error-text">{errors.studentName}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="studentId">
          Student ID <span className="required">*</span>
        </label>
        <input
          id="studentId"
          name="studentId"
          type="text"
          value={formData.studentId}
          onChange={handleChange}
          placeholder="e.g. CS2023014"
          aria-invalid={Boolean(errors.studentId)}
        />
        {errors.studentId && <p className="error-text">{errors.studentId}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="department">
          Department <span className="required">*</span>
        </label>
        <input
          id="department"
          name="department"
          type="text"
          value={formData.department}
          onChange={handleChange}
          placeholder="e.g. Computer Science"
          aria-invalid={Boolean(errors.department)}
        />
        {errors.department && <p className="error-text">{errors.department}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="yearOfStudy">
          Year of Study <span className="required">*</span>
        </label>
        <select
          id="yearOfStudy"
          name="yearOfStudy"
          value={formData.yearOfStudy}
          onChange={handleChange}
        >
          {YEAR_OPTIONS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
        {errors.yearOfStudy && <p className="error-text">{errors.yearOfStudy}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="serviceType">
          Service Required <span className="required">*</span>
        </label>
        <select
          id="serviceType"
          name="serviceType"
          value={formData.serviceType}
          onChange={handleChange}
        >
          {SERVICE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.serviceType && <p className="error-text">{errors.serviceType}</p>}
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

      <button type="submit" className="btn-primary">
        Request Token
      </button>
    </form>
  );
}
