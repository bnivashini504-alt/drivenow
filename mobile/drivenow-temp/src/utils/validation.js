const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export function validateRegistration(values) {
  const errors = {};

  if (values.full_name.trim().length < 3) {
    errors.full_name = "Enter at least 3 characters.";
  }

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!PHONE_REGEX.test(values.phone.trim())) {
    errors.phone = "Enter exactly 10 digits.";
  }

  if (!PASSWORD_REGEX.test(values.password)) {
    errors.password =
      "Use 8+ characters with uppercase, lowercase, number and symbol.";
  }

  if (values.confirm_password !== values.password) {
    errors.confirm_password = "Passwords do not match.";
  }

  return errors;
}

export function validateLogin(values) {
  const errors = {};

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
}