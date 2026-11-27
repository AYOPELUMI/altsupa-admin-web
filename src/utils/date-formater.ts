import { format, isToday, isYesterday, isTomorrow, isThisWeek } from "date-fns";

export function dateFormatter(date: Date | string | undefined): string {
  if (!date) {
    return "-";
  }

  if (isToday(date)) {
    return `Today at ${format(date, "h:mm a")}`;
  }

  if (isYesterday(date)) {
    return `Yesterday at ${format(date, "h:mm a")}`;
  }

  if (isTomorrow(date)) {
    return `Tomorrow at ${format(date, "h:mm a")}`;
  }

  if (isThisWeek(date)) {
    return `${format(date, "EEEE")} at ${format(date, "h:mm a")}`;
  }

  // For anything else
  return `${format(date, "do MMM, yyyy")} at ${format(date, "h:mm a")}`;
}
