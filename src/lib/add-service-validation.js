import { SERVICE_CATEGORIES } from "@/lib/services"

export const DESCRIPTION_MIN_LENGTH = 20
export const DESCRIPTION_MAX_LENGTH = 500

export const SERVICE_IMAGE_MAX_BYTES = 2 * 1024 * 1024
export const SERVICE_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"]

const ALLOWED_CATEGORY_VALUES = new Set(
  SERVICE_CATEGORIES.map((category) => category.value)
)

export function validateAddServiceForm(values) {
  const errors = {}

  const title = values.title.trim()
  if (!title) errors.title = "Service title is required."
  else if (title.length < 4) {
    errors.title = "Service title must be at least 4 characters."
  }

  if (!values.category) {
    errors.category = "Please select a category."
  } else if (!ALLOWED_CATEGORY_VALUES.has(values.category)) {
    errors.category = "Please select a valid category."
  }

  const description = values.description.trim()
  if (!description) {
    errors.description = "Description is required."
  } else if (description.length < DESCRIPTION_MIN_LENGTH) {
    errors.description = `Description must be at least ${DESCRIPTION_MIN_LENGTH} characters.`
  } else if (description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`
  }

  const basePrice = values.basePrice.trim()
  if (!basePrice) {
    errors.basePrice = "Base price is required."
  } else if (!/^\d+(\.\d{1,2})?$/.test(basePrice)) {
    errors.basePrice = "Enter a valid price, e.g. 25 or 25.50."
  } else if (Number(basePrice) <= 0) {
    errors.basePrice = "Base price must be greater than 0."
  }

  const duration = values.estimatedDuration.trim()
  if (!duration) {
    errors.estimatedDuration = "Estimated duration is required."
  } else if (duration.length < 2) {
    errors.estimatedDuration = "Enter a valid estimated duration."
  }

  if (!values.serviceMode) {
    errors.serviceMode = "Please select a service mode."
  }

  const area = values.serviceArea.trim()
  if (!area) errors.serviceArea = "Service area is required."
  else if (area.length < 2) {
    errors.serviceArea = "Service area must be at least 2 characters."
  }

  return errors
}

export function validateServiceImage(file) {
  if (!file) return "Service image is required."
  if (!SERVICE_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG or WebP image."
  }
  if (file.size > SERVICE_IMAGE_MAX_BYTES) {
    return "Image must be 2MB or smaller."
  }
  return ""
}
