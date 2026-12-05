const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short" });

export const formatDate = (value: string | Date) => dateFormat.format(new Date(value));

// "2026-07" -> "Jul"
export const formatMonthKey = (key: string) => {
  const [year, month] = key.split("-").map(Number);
  return monthFormat.format(new Date(Date.UTC(year, month - 1, 1)));
};

export const formatPrice = (cents: number) => (cents === 0 ? "Free" : `$${(cents / 100).toFixed(0)}/mo`);

export const errorMessage = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong");
