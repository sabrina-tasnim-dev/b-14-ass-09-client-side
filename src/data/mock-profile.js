// Mock signed-in user for the customer profile screens.
// Field names mirror the FixMate users collection (name, email, phone, area,
// bio, role, image) so the UI can be wired to the real API later.
const profileImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%230d9488'/%3E%3Ctext x='60' y='60' dy='0.35em' text-anchor='middle' font-family='Arial, sans-serif' font-size='42' font-weight='600' fill='white'%3EAR%3C/text%3E%3C/svg%3E";

const mockProfile = {
  id: "usr-001",
  name: "Ayesha Rahman",
  email: "ayesha.rahman@example.com",
  phone: "+1 415 555 0138",
  area: "North District, Maple Heights",
  bio: "Homeowner who books trusted FixMate technicians for regular apartment maintenance. Prefer morning appointments and message updates before arrival.",
  role: "customer",
  image: profileImage,
  joinedAt: "2025-08-14",
};

export default mockProfile;
