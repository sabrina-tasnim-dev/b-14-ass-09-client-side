import { validateName, validatePhone } from "@/lib/auth-validation"

export const BIO_MAX_LENGTH = 300

export function validateProfileForm(values) {
  const errors = {}

  const name = validateName(values.name)
  if (name) errors.name = name

  const phone = validatePhone(values.phone)
  if (phone) errors.phone = phone

  const area = values.area.trim()
  if (!area) errors.area = "Area is required."
  else if (area.length < 2) errors.area = "Area must be at least 2 characters."

  if (values.bio.trim().length > BIO_MAX_LENGTH) {
    errors.bio = `Bio must be ${BIO_MAX_LENGTH} characters or fewer.`
  }

  return errors
}
