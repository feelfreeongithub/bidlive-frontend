export const STATUS_BADGE = {
  live: { label: "Live", className: "bg-red-50 text-red-700" },
  approved: { label: "Upcoming", className: "bg-blue-50 text-blue-700" },
  ended: { label: "Ended", className: "bg-stone-100 text-stone-600" },
  pending: { label: "Pending review", className: "bg-amber-50 text-amber-700" },
  rejected: { label: "Rejected", className: "bg-stone-100 text-stone-600" },
};

// Must match the Auction model's `condition` enum
export const CONDITIONS = [
  { value: "new", label: "New" },
  { value: "used-good", label: "Used – good" },
  { value: "used-fair", label: "Used – fair" },
];

export const conditionLabel = (value) =>
  CONDITIONS.find((c) => c.value === value)?.label || value;
