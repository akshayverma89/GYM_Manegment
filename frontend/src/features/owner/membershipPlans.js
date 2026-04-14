export const membershipPlanOptions = [
  { value: "monthly", label: "Monthly", months: 1 },
  { value: "three_months", label: "3 Months", months: 3 },
  { value: "annual", label: "Annual", months: 12 },
];

const membershipPlanMap = Object.fromEntries(
  membershipPlanOptions.map((item) => [item.value, item])
);

function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

export function getMembershipPlanLabel(plan) {
  return membershipPlanMap[plan]?.label || "N/A";
}

export function calculateMembershipEndDate(plan, startDate) {
  if (!plan || !startDate) {
    return "";
  }

  const selectedPlan = membershipPlanMap[plan];
  if (!selectedPlan) {
    return "";
  }

  const [year, month, day] = startDate.split("-").map(Number);
  if (!year || !month || !day) {
    return "";
  }

  const targetMonthIndex = month - 1 + selectedPlan.months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedTargetMonth = targetMonthIndex % 12;
  const targetDay = Math.min(day, daysInMonth(targetYear, normalizedTargetMonth));

  return `${targetYear}-${String(normalizedTargetMonth + 1).padStart(2, "0")}-${String(targetDay).padStart(2, "0")}`;
}
