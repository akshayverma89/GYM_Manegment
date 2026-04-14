import { getMembershipPlanLabel } from "./membershipPlans";

export const OWNER_PHONE_STORAGE_KEY = "gym-owner-phone";

export function getOwnerPhone() {
  return localStorage.getItem(OWNER_PHONE_STORAGE_KEY) || "";
}

export function saveOwnerPhone(phone) {
  localStorage.setItem(OWNER_PHONE_STORAGE_KEY, phone.trim());
}

export function normalizePhoneNumber(phone) {
  return String(phone || "").replace(/[^\d]/g, "");
}

export function isValidSharePhoneNumber(phone) {
  const normalized = normalizePhoneNumber(phone);
  return normalized.length >= 10;
}

export function buildMembershipInvoiceMessage(member) {
  const memberName = member?.user?.name || "Member";
  const trainerName = member?.trainer?.name || "Not assigned";

  return [
    `Hello ${memberName},`,
    "Your Gym Membership is Active.",
    "",
    `Plan: ${getMembershipPlanLabel(member?.plan)}`,
    `Amount Paid: ₹${member?.plan_price ?? "N/A"}`,
    `Start Date: ${member?.start_date || "N/A"}`,
    `End Date: ${member?.end_date || "N/A"}`,
    `Trainer: ${trainerName}`,
    "",
    "Thank you 💪",
  ].join("\n");
}

export function openInvoiceLink(channel, member) {
  const ownerPhone = getOwnerPhone();
  const memberPhone = member?.user?.phone || "";

  if (!isValidSharePhoneNumber(ownerPhone)) {
    window.alert("Please save the owner phone number in Dashboard settings first.");
    return false;
  }

  if (!isValidSharePhoneNumber(memberPhone)) {
    window.alert("Member phone number is missing or invalid.");
    return false;
  }

  const normalizedMemberPhone = normalizePhoneNumber(memberPhone);
  const message = encodeURIComponent(buildMembershipInvoiceMessage(member));

  if (channel === "whatsapp") {
    window.open(`https://wa.me/${normalizedMemberPhone}?text=${message}`, "_blank", "noopener,noreferrer");
    return true;
  }

  window.location.href = `sms:${normalizedMemberPhone}?body=${message}`;
  return true;
}
