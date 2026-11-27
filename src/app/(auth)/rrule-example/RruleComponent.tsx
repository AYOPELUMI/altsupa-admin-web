'use client';

import { useState, useEffect } from 'react';
import { createRecurrenceRule, parseRecurrenceRule, formatRecurrenceRule, RecurrenceRuleInput } from '@/lib/rrule-utills';
import { format } from 'date-fns';

type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';
type Weekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU';

interface RecurrenceRuleFormProps {
    initialStartDate?: Date;
}

export default function RecurrenceRuleForm({

    initialStartDate = new Date()
}: RecurrenceRuleFormProps) {
    // Form state
    const [startDate, setStartDate] = useState<string>(
        format(initialStartDate, 'yyyy-MM-dd')
    );
    const [frequency, setFrequency] = useState<Frequency>('weekly');
    const [occurrences, setOccurrences] = useState<number>(5);
    const [interval, setInterval] = useState<number>(1);
    const [weekdays, setWeekdays] = useState<Weekday[]>(['MO', 'WE', 'FR']);

    // Advanced options
    const [endDate, setEndDate] = useState<string>('');
    const [useEndDate, setUseEndDate] = useState<boolean>(false);

    // Generated rule
    const [ruleString, setRuleString] = useState<string>('');
    const [generatedDates, setGeneratedDates] = useState<Date[]>([]);
    const [humanReadableRule, setHumanReadableRule] = useState<string>('');

    // Weekday options
    const weekdayOptions = [
        { value: 'MO', label: 'Monday' },
        { value: 'TU', label: 'Tuesday' },
        { value: 'WE', label: 'Wednesday' },
        { value: 'TH', label: 'Thursday' },
        { value: 'FR', label: 'Friday' },
        { value: 'SA', label: 'Saturday' },
        { value: 'SU', label: 'Sunday' },
    ];

    // Frequency options
    const frequencyOptions = [
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
        { value: 'monthly', label: 'Monthly' },
        { value: 'yearly', label: 'Yearly' },
    ];

    // Generate the recurrence rule using utility function
    const generateRule = () => {
        const dtstart = new Date(startDate);

        // Prepare input for the utility function
        const ruleInput: RecurrenceRuleInput = {
            startDate: dtstart,
            frequency: frequency,
            interval: interval,
            weekdays: frequency === 'weekly' && weekdays.length > 0 ? weekdays : undefined,
        };

        // Set count or until based on user selection
        if (useEndDate && endDate) {
            ruleInput.until = new Date(endDate);
        } else {
            ruleInput.count = occurrences;
        }

        try {
            // Use the utility function to create the rule
            const ruleStr = createRecurrenceRule(ruleInput);

            // Parse the rule to get dates
            const dates = parseRecurrenceRule(ruleStr);

            // Format for human-readable display
            const humanReadable = formatRecurrenceRule(ruleStr);

            setRuleString(ruleStr);
            setGeneratedDates(dates);
            setHumanReadableRule(humanReadable);

            const handleRuleChange = (ruleString: string, dates: Date[]) => {
                console.log('Generated Rule:', ruleString);
                console.log('Generated Dates:', dates);

                // You can save the rule string to your database
                // or use it in your application logic
            }
            handleRuleChange(ruleStr, dates)

        } catch (error) {
            console.error('Error generating rule:', error);
            alert('Error generating recurrence rule. Please check your inputs.');
        }
    };

    // Toggle weekday selection
    const toggleWeekday = (weekday: Weekday) => {
        setWeekdays(prev =>
            prev.includes(weekday)
                ? prev.filter(w => w !== weekday)
                : [...prev, weekday]
        );
    };

    // Initialize on component mount and when dependencies change
    useEffect(() => {
        generateRule();
    }, [startDate, frequency, occurrences, interval, weekdays, endDate, useEndDate]);

    // Handle manual generation if needed (e.g., for a generate button)
    const handleManualGenerate = () => {
        generateRule();
    };

    return (
        <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
                Recurrence Rule Generator
            </h2>

            <div className="space-y-6">
                {/* Start Date */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Start Date
                    </label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                {/* Frequency Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Frequency
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {frequencyOptions.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                onClick={() => setFrequency(option.value as Frequency)}
                                className={`px-4 py-2 rounded-md transition-colors ${frequency === option.value
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Interval */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Repeat every {frequency.slice(0, -2)}
                        {interval > 1 ? 's' : ''}
                    </label>
                    <div className="flex items-center space-x-4">
                        <input
                            type="range"
                            min="1"
                            max="30"
                            value={interval}
                            onChange={(e) => setInterval(parseInt(e.target.value))}
                            className="flex-1"
                        />
                        <span className="w-12 text-center font-semibold">{interval}</span>
                    </div>
                </div>

                {/* Weekday Selection (for weekly frequency) */}
                {frequency === 'weekly' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Days of the Week
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {weekdayOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => toggleWeekday(option.value as Weekday)}
                                    className={`px-3 py-2 rounded-md transition-colors ${weekdays.includes(option.value as Weekday)
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Occurrences/End Date Toggle */}
                <div className="flex items-center space-x-4">
                    <button
                        type="button"
                        onClick={() => setUseEndDate(false)}
                        className={`px-4 py-2 rounded-md ${!useEndDate
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700'
                            }`}
                    >
                        Number of Occurrences
                    </button>
                    <button
                        type="button"
                        onClick={() => setUseEndDate(true)}
                        className={`px-4 py-2 rounded-md ${useEndDate
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700'
                            }`}
                    >
                        End Date
                    </button>
                </div>

                {/* Occurrences Input */}
                {!useEndDate ? (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Number of Occurrences
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="365"
                            value={occurrences}
                            onChange={(e) => setOccurrences(parseInt(e.target.value) || 1)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                ) : (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                )}

                {/* Optional: Manual Generate Button */}
                <div className="pt-4">
                    <button
                        type="button"
                        onClick={handleManualGenerate}
                        className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Generate Recurrence Rule
                    </button>
                </div>

                {/* Human Readable Rule */}
                {humanReadableRule && (
                    <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
                        <h3 className="font-semibold text-blue-700 mb-2">Rule Description:</h3>
                        <p className="text-blue-800">{humanReadableRule}</p>
                    </div>
                )}

                {/* Generated Rule String */}
                {ruleString && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-md">
                        <h3 className="font-semibold text-gray-700 mb-2">Generated RRule:</h3>
                        <code className="text-sm bg-gray-800 text-gray-100 p-2 rounded block overflow-x-auto">
                            {ruleString}
                        </code>
                    </div>
                )}

                {/* Preview Dates */}
                {generatedDates.length > 0 && (
                    <div className="mt-6">
                        <h3 className="font-semibold text-gray-700 mb-2">
                            Next {Math.min(generatedDates.length, 10)} Occurrences:
                        </h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {generatedDates.slice(0, 10).map((date, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                >
                                    <span className="text-gray-700">
                                        {format(date, 'EEEE, MMMM d, yyyy')}
                                    </span>
                                    <span className="text-sm text-gray-500">
                                        {format(date, 'PPP')}
                                    </span>
                                </div>
                            ))}
                            {generatedDates.length > 10 && (
                                <p className="text-sm text-gray-500 text-center">
                                    ... and {generatedDates.length - 10} more
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}