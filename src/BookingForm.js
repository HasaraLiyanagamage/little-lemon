import React, { useState, useEffect } from "react";
import { format, addDays, isBefore, isAfter, parseISO } from "date-fns";

// Available time slots
const AVAILABLE_TIMES = [
  "17:00", "17:30", "18:00", "18:30", "19:00", 
  "19:30", "20:00", "20:30", "21:00", "21:30"
];

// Occasion options
const OCCASIONS = [
  { value: "", label: "None" },
  { value: "birthday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "business", label: "Business" },
  { value: "celebration", label: "Celebration" },
  { value: "date", label: "Date Night" },
  { value: "other", label: "Other" },
];

// Party size options
const PARTY_SIZES = Array.from({ length: 10 }, (_, i) => ({
  value: (i + 1).toString(),
  label: `${i + 1} ${i === 0 ? 'person' : 'people'}`
}));

/**
 * FormField Component
 * Reusable form field with consistent styling and error handling
 */
const FormField = ({
  id,
  label,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  required = false,
  disabled = false,
  placeholder = "",
  options = null,
  icon = null,
  className = "",
  ...props
}) => {
  const fieldId = `${id}-field`;
  const errorId = `${id}-error`;
  const isSelect = type === 'select';
  const isTextarea = type === 'textarea';
  const hasError = !!error;
  const inputClass = `form-control ${hasError ? 'is-invalid' : ''} ${value ? 'has-value' : ''} ${className}`;

  const renderInput = () => {
    if (isSelect) {
      return (
        <div className="select-wrapper">
          <select
            id={fieldId}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            disabled={disabled}
            className={inputClass}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : undefined}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {icon && <span className="icon">{icon}</span>}
        </div>
      );
    }

    if (isTextarea) {
      return (
        <textarea
          id={fieldId}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={inputClass}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          placeholder={placeholder}
          {...props}
        />
      );
    }
    
    return (
      <div className="input-wrapper">
        <input
          id={fieldId}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          className={inputClass}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          placeholder={placeholder}
          {...props}
        />
        {icon && <span className="icon">{icon}</span>}
      </div>
    );
  };

  return (
    <div className={`form-group ${hasError ? 'error' : ''} ${className}`}>
      {label && (
        <label htmlFor={fieldId} className={required ? 'required' : ''}>
          {label}
        </label>
      )}
      {renderInput()}
      {hasError && (
        <div id={errorId} className="error-message">
          {error}
        </div>
      )}
    </div>
  );
};

/**
 * BookingForm Component
 * - Handles form submission and validation
 * - Provides real-time feedback
 * - Accessible form controls with improved UI/UX
 */
export default function BookingForm() {
  // Initialize form state with default values
  const [form, setForm] = useState({
    name: "",
    email: "",
    date: "",
    time: "",
    partySize: "2",
    occasion: "",
    requests: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [touched, setTouched] = useState({});

  // Set min and max dates for the date picker
  const today = new Date();
  const minDate = format(today, "yyyy-MM-dd");
  const maxDate = format(addDays(today, 30), "yyyy-MM-dd");

  // Update available times when date changes
  useEffect(() => {
    if (form.date) {
      // Simulate API call to get available times
      const timer = setTimeout(() => {
        setAvailableTimes(AVAILABLE_TIMES);
        // Clear time if no longer available for the new date
        if (form.time && !AVAILABLE_TIMES.includes(form.time)) {
          setForm(prev => ({ ...prev, time: "" }));
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setAvailableTimes([]);
      setForm(prev => ({ ...prev, time: "" }));
    }
  }, [form.date, form.time]);

  // Field validators
  const validators = {
    name: (v) => {
      const trimmed = v.trim();
      if (!trimmed) return "Full name is required";
      if (trimmed.length < 2) return "Name must be at least 2 characters";
      return null;
    },
    email: (v) => {
      if (!v) return "Email address is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Please enter a valid email address";
      return null;
    },
    date: (v) => {
      if (!v) return "Please select a date";
      const selectedDate = parseISO(v);
      if (isBefore(selectedDate, today)) return "Please select a future date";
      if (isAfter(selectedDate, addDays(today, 30))) return "Maximum booking window is 30 days";
      return null;
    },
    time: (v) => v ? null : "Please select a time",
    partySize: (v) => {
      const num = parseInt(v, 10);
      if (isNaN(num) || num < 1) return "Please enter a valid party size";
      if (num > 10) return "Maximum party size is 10. For larger groups, please call us.";
      return null;
    },
  };

  // Validate a single field
  const validateField = (name, value) => {
    const validator = validators[name];
    return validator ? validator(value) : null;
  };

  // Handle input changes with validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    
    // Validate field when it changes and has been touched
    if (touched[name] || (errors[name] && value)) {
      setErrors(prev => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  // Handle blur events to mark fields as touched
  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!touched[name]) {
      setTouched(prev => ({ ...prev, [name]: true }));
      // Validate on first blur
      setErrors(prev => ({
        ...prev,
        [name]: validateField(name, value)
      }));
    }
  };

  // Check if form is valid
  const isFormValid = () => {
    const newErrors = {};
    let isValid = true;
    
    Object.keys(validators).forEach(key => {
      const error = validateField(key, form[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });
    
    setErrors(newErrors);
    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allTouched = {};
    Object.keys(form).forEach(key => { allTouched[key] = true; });
    setTouched(allTouched);
    
    // Validate all fields
    if (!isFormValid()) {
      // Focus first error field
      const firstError = Object.keys(errors)[0];
      if (firstError) {
        document.getElementById(`${firstError}-field`)?.focus();
      }
      return;
    }
    
    // Form is valid, submit it
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show success message
      setSuccess({
        message: `Thank you, ${form.name}! Your table for ${form.partySize} on ${format(parseISO(form.date), 'EEEE, MMMM d, yyyy')} at ${form.time} has been confirmed.`,
      });
      
      // Reset form
      setForm({
        name: "",
        email: "",
        date: "",
        time: "",
        partySize: "2",
        occasion: "",
        requests: "",
      });
      setErrors({});
      setTouched({});
      
      // Scroll to success message
      setTimeout(() => {
        const successElement = document.getElementById("success-message");
        if (successElement) {
          successElement.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
      
    } catch (error) {
      setSuccess({
        error: "An error occurred while processing your reservation. Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format time options for better display
  const timeOptions = availableTimes.map(time => ({
    value: time,
    label: time
  }));

  // Add empty option for time select
  const timeSelectOptions = [
    { value: "", label: "Select a time" },
    ...timeOptions
  ];

  return (
    <div className="booking-form-container">
      <h2 className="form-title">Reserve a Table</h2>
      <p className="form-subtitle">
        Please fill in your details to complete your reservation. All fields marked with <span className="required-mark">*</span> are required.
      </p>
      
      <form onSubmit={handleSubmit} className="booking-form" noValidate>
        {success ? (
          <div id="success-message" className="success-message">
            <div className="success-icon">✓</div>
            <h3>Reservation Confirmed!</h3>
            <p>{success.message || success.error}</p>
            {success.message && (
              <button 
                type="button" 
                className="button primary"
                onClick={() => setSuccess(null)}
              >
                Make Another Reservation
              </button>
            )}
            {success.error && (
              <button 
                type="button" 
                className="button primary"
                onClick={() => setSuccess(null)}
              >
                Try Again
              </button>
            )}
          </div>
        ) : (
          <div className="form-grid">
            {/* Name Field */}
            <FormField
              id="name"
              label="Full Name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.name && errors.name}
              required
              disabled={isSubmitting}
              placeholder="John Doe"
              autoComplete="name"
            />

            {/* Email Field */}
            <FormField
              id="email"
              label="Email Address"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email && errors.email}
              required
              disabled={isSubmitting}
              placeholder="your@email.com"
              autoComplete="email"
            />

            <div className="form-row-group">
              {/* Date Field */}
              <FormField
                id="date"
                label="Date"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.date && errors.date}
                required
                disabled={isSubmitting}
                min={minDate}
                max={maxDate}
                icon="📅"
              />

              {/* Time Field */}
              <FormField
                id="time"
                label="Time"
                type="select"
                name="time"
                value={form.time}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched.time && errors.time}
                required
                disabled={!form.date || isSubmitting}
                options={timeSelectOptions}
                icon="⏰"
              />
            </div>

            {/* Party Size */}
            <FormField
              id="partySize"
              label="Party Size"
              type="select"
              name="partySize"
              value={form.partySize}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.partySize && errors.partySize}
              required
              disabled={isSubmitting}
              options={PARTY_SIZES}
            />

            {/* Occasion */}
            <FormField
              id="occasion"
              label="Occasion (Optional)"
              type="select"
              name="occasion"
              value={form.occasion}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
              options={OCCASIONS}
            />

            {/* Special Requests */}
            <FormField
              id="requests"
              label="Special Requests (Optional)"
              type="textarea"
              name="requests"
              value={form.requests}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
              placeholder="Any special requirements, dietary restrictions, or allergies we should know about?"
              className="full-width"
              rows="3"
            />

            {/* Submit Button */}
            <div className="form-actions full-width">
              <button
                type="submit"
                className={`button primary ${isSubmitting ? 'loading' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner"></span>
                    <span>Processing...</span>
                  </>
                ) : (
                  'Reserve Table'
                )}
              </button>
              
              <p className="form-note">
                By submitting this form, you agree to our <a href="/privacy-policy">privacy policy</a> and <a href="/terms">terms of service</a>.
              </p>
            </div>
          </div>
        
      )}
      </form>
    </div>
  );

}
