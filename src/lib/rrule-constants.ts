export const frequencyOptions = [
    { label: "Daily", value: "DAILY" },
    { label: "Weekly", value: "WEEKLY" },
    { label: "Monthly", value: "MONTHLY" },
    { label: "Yearly", value: "YEARLY" },
];

export const dayOptions = [
    { label: "Monday", value: "MO" },
    { label: "Tuesday", value: "TU" },
    { label: "Wednesday", value: "WE" },
    { label: "Thursday", value: "TH" },
    { label: "Friday", value: "FR" },
    { label: "Saturday", value: "SA" },
    { label: "Sunday", value: "SU" },
];

export const monthOptions = [
    { label: "January", value: 1 },
    { label: "February", value: 2 },
    { label: "March", value: 3 },
    { label: "April", value: 4 },
    { label: "May", value: 5 },
    { label: "June", value: 6 },
    { label: "July", value: 7 },
    { label: "August", value: 8 },
    { label: "September", value: 9 },
    { label: "October", value: 10 },
    { label: "November", value: 11 },
    { label: "December", value: 12 },
];

// Days in each month (non-leap year)
export const daysInMonth = {
    1: 31, // January
    2: 28, // February (29 in leap year)
    3: 31, // March
    4: 30, // April
    5: 31, // May
    6: 30, // June
    7: 31, // July
    8: 31, // August
    9: 30, // September
    10: 31, // October
    11: 30, // November
    12: 31, // December
} as const;

// Utility function to check if a year is a leap year
export const isLeapYear = (year: number): boolean => {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
};

// Function to get the number of days in a specific month and year
export const getDaysInMonth = (month: number, year: number): number => {
    if (month < 1 || month > 12) {
        throw new Error("Month must be between 1 and 12");
    }

    if (month === 2 && isLeapYear(year)) {
        return 29;
    }

    return daysInMonth[month as keyof typeof daysInMonth];
};

// Array of days 1-31 for form dropdowns
export const dayNumberOptions = Array.from({ length: 31 }, (_, i) => ({
    label: (i + 1).toString(),
    value: i + 1,
}));

// Function to get valid day options for a specific month/year
export const getValidDayOptions = (month: number, year: number) => {
    const maxDays = getDaysInMonth(month, year);
    return dayNumberOptions.slice(0, maxDays);
};

// Function to get valid day options for a specific month/year with current date context
export const getValidDayOptionsForDate = (dtstart: string) => {
    const date = new Date(dtstart);
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // getMonth() returns 0-11, we need 1-12
    const maxDays = getDaysInMonth(month, year); // Use the actual month from the date
    return dayNumberOptions.slice(0, maxDays);
};

// Function to get total days in a year
export const getDaysInYear = (year: number): number => {
    return isLeapYear(year) ? 366 : 365;
};

// Array of days 1-366 for yearly form dropdowns
export const yearlyDayNumberOptions = Array.from({ length: 366 }, (_, i) => ({
    label: (i + 1).toString(),
    value: i + 1,
}));

// Function to get valid day options for a specific year (1-365 or 1-366)
export const getValidYearlyDayOptions = (year: number) => {
    const maxDays = getDaysInYear(year);
    return yearlyDayNumberOptions.slice(0, maxDays);
};

// Function to get valid yearly day options based on DTSTART date
export const getValidYearlyDayOptionsForDate = (dtstart: string) => {
    const date = new Date(dtstart);
    const year = date.getFullYear();
    const maxDays = getDaysInYear(year);
    return yearlyDayNumberOptions.slice(0, maxDays);
};

// Hour options (0-23)
export const hourOptions = Array.from({ length: 24 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i,
}));

// Minute options (0-59)
export const minuteOptions = Array.from({ length: 60 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i,
}));

// Second options (0-59)
export const secondOptions = Array.from({ length: 60 }, (_, i) => ({
    label: i.toString().padStart(2, "0"),
    value: i,
}));

// Week start options
export const weekStartOptions = [
    { label: "Monday", value: "MO" },
    { label: "Tuesday", value: "TU" },
    { label: "Wednesday", value: "WE" },
    { label: "Thursday", value: "TH" },
    { label: "Friday", value: "FR" },
    { label: "Saturday", value: "SA" },
    { label: "Sunday", value: "SU" },
];

// Set position options (for nth occurrence)
export const setPositionOptions = [
    { label: "1st", value: 1 },
    { label: "2nd", value: 2 },
    { label: "3rd", value: 3 },
    { label: "4th", value: 4 },
    { label: "5th", value: 5 },
    { label: "Last (-1)", value: -1 },
    { label: "2nd to Last (-2)", value: -2 },
    { label: "3rd to Last (-3)", value: -3 },
];

// Week number options (1-53)
export const weekNumberOptions = Array.from({ length: 53 }, (_, i) => ({
    label: (i + 1).toString(),
    value: i + 1,
}));
