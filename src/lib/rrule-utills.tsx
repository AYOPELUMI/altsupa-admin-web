import { Frequency, RRule, Weekday, ALL_WEEKDAYS, ByWeekday, type WeekdayStr, rrulestr } from 'rrule';
import type { Options } from 'rrule';
import { format } from 'date-fns';
import { RuleInput } from '@/app/(auth)/facility-requests/api/get-all-loan-applications';

export interface RecurrenceRuleInput {
    startDate: Date;
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval?: number;
    count?: number;
    until?: Date;
    weekdays?: string[];
    monthDay?: number;
    monthDayType?: 'specific' | 'relative';
    weekPosition?: number;
    specificDays?: number[];
    timesPerWeek?: number;
}

function parseWeekdays(days: string[]): Weekday[] {
    const dayMap: Record<string, number> = {
        'MO': 0,
        'TU': 1,
        'WE': 2,
        'TH': 3,
        'FR': 4,
        'SA': 5,
        'SU': 6,
    };

    return days.map(code => new Weekday(dayMap[code] ?? 0));
}

export function createRecurrenceRule(input: RecurrenceRuleInput): string {
    const {
        startDate,
        frequency,
        interval = 1,
        count,
        until,
        weekdays = [],
        monthDay,
        monthDayType = 'specific',
        weekPosition = 1,
        specificDays = [],
    } = input;

    const FREQ_MAP: Record<RecurrenceRuleInput['frequency'], Frequency> = {
        daily: RRule.DAILY,
        weekly: RRule.WEEKLY,
        monthly: RRule.MONTHLY,
        yearly: RRule.YEARLY,
    };

    const ruleOptions: any = {
        dtstart: startDate,
        freq: FREQ_MAP[frequency],
    };

    if (interval > 1) {
        ruleOptions.interval = interval;
    }

    // Handle specific days for both daily and monthly frequencies
    if (specificDays && specificDays.length > 0) {
        ruleOptions.bymonthday = specificDays;
    }

    // Monthly frequency with specific single day
    else if (frequency === 'monthly' && monthDayType === 'specific' && monthDay) {
        ruleOptions.bymonthday = monthDay;
    }

    // Monthly frequency with relative days
    else if (frequency === 'monthly' && monthDayType === 'relative' && weekdays.length > 0) {
        ruleOptions.byweekday = parseWeekdays(weekdays);
        ruleOptions.bysetpos = weekPosition;
    }

    // Weekly frequency
    else if (frequency === 'weekly' && weekdays.length > 0) {
        ruleOptions.byweekday = parseWeekdays(weekdays);
    }

    if (count) {
        ruleOptions.count = count;
    } else if (until) {
        ruleOptions.until = until;
    }

    return new RRule(ruleOptions).toString();
}

export function parseRecurrenceRule(ruleString: string): Date[] {
    try {
        return rrulestr(ruleString).all();
    } catch (error) {
        console.error('Error parsing recurrence rule:', error);
        return [];
    }
}

export function formatRecurrenceRule(ruleString: string): string {
    try {
        const rule = rrulestr(ruleString);
        const options = rule.options;

        let description = '';

        if (options.interval && options.interval > 1) {
            description += `Every ${options.interval} `;
        } else {
            description += 'Every ';
        }

        switch (options.freq) {
            case RRule.DAILY:
                description += 'day';
                break;
            case RRule.WEEKLY:
                description += 'week';
                if (options.byweekday) {
                    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    const weekdaysArray = Array.isArray(options.byweekday) ? options.byweekday : [options.byweekday];
                    const days = weekdaysArray.map((w: any) =>
                        typeof w === 'number' ? dayNames[w] : dayNames[w.weekday]
                    );
                    description += ` on ${days.join(', ')}`;
                }
                break;
            case RRule.MONTHLY:
                description += 'month';
                if (options.bymonthday) {
                    const days = Array.isArray(options.bymonthday) ? options.bymonthday : [options.bymonthday];
                    if (days.length === 1) {
                        description += ` on day ${days[0]}`;
                    } else {
                        description += ` on days ${days.join(', ')}`;
                    }
                } else if (options.byweekday && options.bysetpos) {
                    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                    const positions: Record<number, string> = {
                        1: 'first',
                        2: 'second',
                        3: 'third',
                        4: 'fourth',
                        [-1]: 'last'
                    };
                    const weekdaysArray = Array.isArray(options.byweekday) ? options.byweekday : [options.byweekday];
                    const day = weekdaysArray.map((w: any) =>
                        typeof w === 'number' ? dayNames[w] : dayNames[w.weekday]
                    )[0];
                    description += ` on the ${positions[options.bysetpos as any] || options.bysetpos} ${day}`;
                }
                break;
            case RRule.YEARLY:
                description += 'year';
                break;
        }

        if (options.count) {
            description += `, ${options.count} times`;
        }

        return description;
    } catch (error) {
        console.error('Error formatting recurrence rule:', error);
        return ruleString;
    }
}
