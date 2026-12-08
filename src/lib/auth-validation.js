export function validateEmail(value) {
  const trimmed = value.trim()
  if (!trimmed) return "Email address is required."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Enter a valid email address."
  }
  return ""
}

export function validatePassword(value) {
  if (!value) return "Password is required."
  if (value.length < 8) return "Password must be at least 8 characters."
  return ""
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password."
  if (password !== confirmPassword) return "Passwords do not match."
  return ""
}

export function validateName(value) {
  const trimmed = value.trim()
  if (!trimmed) return "Full name is required."
  if (trimmed.length < 2) return "Name must be at least 2 characters."
  return ""
}

export function validatePhone(value) {
  const trimmed = value.trim()
  if (!trimmed) return "Phone number is required."
  if (!/^\+?[\d\s\-()]{7,20}$/.test(trimmed)) {
    return "Enter a valid phone number."
  }
  const digits = trimmed.replace(/\D/g, "")
  if (digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number."
  }
  return ""
}

export function validateRole(value) {
  if (value !== "customer" && value !== "technician") {
    return "Please select an account role."
  }
  return ""
}

export function validateSignIn(values) {
  const errors = {}
  const email = validateEmail(values.email)
  if (email) errors.email = email
  const password = validatePassword(values.password)
  if (password) errors.password = password
  return errors
}

export function validateSignUp(values) {
  const errors = {}
  const name = validateName(values.name)
  if (name) errors.name = name
  const email = validateEmail(values.email)
  if (email) errors.email = email
  const phone = validatePhone(values.phone)
  if (phone) errors.phone = phone
  const password = validatePassword(values.password)
  if (password) errors.password = password
  const confirmPassword = validateConfirmPassword(
    values.password,
    values.confirmPassword
  )
  if (confirmPassword) errors.confirmPassword = confirmPassword
  const role = validateRole(values.role)
  if (role) errors.role = role
  return errors
}
