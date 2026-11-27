const DATE_ONLY_PATTERN = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

export function normalizeCreditLimitExpiry(value: string): string {
    const input = value.trim();
    const dateOnly = DATE_ONLY_PATTERN.exec(input);

    if (dateOnly) {
        const [, yearText, monthText, dayText] = dateOnly;
        const year = Number(yearText);
        const month = Number(monthText);
        const day = Number(dayText);
        const expiry = new Date(Date.UTC(year, month - 1, day, 23, 59, 59));

        if (
            expiry.getUTCFullYear() !== year ||
            expiry.getUTCMonth() !== month - 1 ||
            expiry.getUTCDate() !== day
        ) {
            throw new Error("Invalid credit limit expiry");
        }

        return expiry.toISOString().replace(".000Z", "Z");
    }

    const expiry = new Date(input);
    if (Number.isNaN(expiry.getTime()) || !input.includes("T")) {
        throw new Error("Invalid credit limit expiry");
    }

    return expiry.toISOString().replace(".000Z", "Z");
}
