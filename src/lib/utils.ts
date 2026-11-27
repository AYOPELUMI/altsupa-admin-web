import { clsx, type ClassValue } from "clsx"
import { format, isThisWeek, isToday, isTomorrow, isYesterday, isValid, parse } from "date-fns";
import { parseISO } from "date-fns/parseISO";
import { twMerge } from "tailwind-merge"
import imageCompression from "browser-image-compression";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function addCommas(value: string | number): string {
  if (value === "" || value == null) return "";
  const str = String(value).replace(/,/g, "");
  const [integer, decimal] = str.split(".");
  const formatted = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimal !== undefined ? `${formatted}.${decimal}` : formatted;
}

export const formatCurrency = (amount: number, { showCurrency = true }: { showCurrency?: boolean } = {}) => {
  return new Intl.NumberFormat('en-NG', {
    style: showCurrency ? "currency" : "percent",
    currency: showCurrency ? 'NGN' : undefined,

  }).format(showCurrency ? amount : amount / 100);
};

export const formatCurrencyCompact = (amount: number): string => {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  const thresholds = [
    { value: 1e12, suffix: 'T' },
    { value: 1e9, suffix: 'B' },
    { value: 1e6, suffix: 'M' },
    { value: 1e3, suffix: 'K' },
  ];

  for (const { value, suffix } of thresholds) {
    if (absAmount >= value) {
      const compact = absAmount / value;
      const formatted = compact % 1 === 0 ? compact.toFixed(0) : compact.toFixed(1).replace(/\.0$/, '');
      return `${sign}₦${formatted}${suffix}`;
    }
  }

  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};


export function dateFormatter(date: Date | string | undefined): string {
  if (!date) {
    return "-";
  }

  const parsedDate = normalizeDateInput(date);
  if (!parsedDate) {
    return "-";
  }

  if (isToday(parsedDate)) {
    return `Today at ${format(parsedDate, "h:mm a")}`;
  }

  if (isYesterday(parsedDate)) {
    return `Yesterday at ${format(parsedDate, "h:mm a")}`;
  }

  if (isTomorrow(parsedDate)) {
    return `Tomorrow at ${format(parsedDate, "h:mm a")}`;
  }

  if (isThisWeek(parsedDate)) {
    return `${format(parsedDate, "EEEE")} at ${format(parsedDate, "h:mm a")}`;
  }

  // For anything else
  return `${format(parsedDate, "do MMM, yyyy")} at ${format(parsedDate, "h:mm a")}`;
}
export function formatDate(date: Date | string | undefined): string {
  if (!date) {
    return "-";
  }

  // For anything else
  const parsedDate = normalizeDateInput(date);
  return parsedDate ? `${format(parsedDate, "do MMM, yyyy")}` : "-";
}

export function parseDate(date: Date | string | undefined): string {
  if (!date) {
    return "-";
  }

  // For anything else
  const parsedDate = normalizeDateInput(date);
  return parsedDate ? format(parsedDate, "yyyy-MM-dd") : "-";
}

export function parseReverseDate(date: Date | string | undefined): string {
  if (!date) {
    return "-";
  }

  // For anything else
  const parsedDate = normalizeDateInput(date);
  return parsedDate ? format(parsedDate, "dd-MM-yyyy") : "-";
}

function normalizeDateInput(date: Date | string): Date | null {
  if (date instanceof Date) {
    return isValid(date) ? date : null;
  }

  const trimmedDate = date.trim();
  if (!trimmedDate) {
    return null;
  }

  const parsedCandidates = [
    parseISO(trimmedDate),
    parse(trimmedDate, "yyyy-MM-dd", new Date()),
    parse(trimmedDate, "yyyy/M/d", new Date()),
    parse(trimmedDate, "dd-MM-yyyy", new Date()),
    parse(trimmedDate, "dd/MM/yyyy", new Date()),
    parse(trimmedDate, "MM/dd/yyyy", new Date()),
  ];

  return parsedCandidates.find((candidate) => isValid(candidate)) ?? null;
}

export async function convertToWebP(file: File) {
  const options = {
    maxSizeMB: 1,
    fileType: "image/webp",
    initialQuality: 0.8,
    useWebWorker: true,
  };
  if (file.type.toLocaleLowerCase() == options.fileType) return file;
  const webpFile = await imageCompression(file, options);

  console.log(webpFile); // File with type image/webp
  return webpFile;
}
