'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { createRecurrenceRule, parseRecurrenceRule, formatRecurrenceRule, RecurrenceRuleInput } from '@/lib/rrule-utills';
import { format, addMonths, addDays, addWeeks, addYears, isBefore, isEqual, differenceInDays, differenceInMonths, differenceInYears } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Plus, Trash2, Calendar, CheckCircle, XCircle, Clock, CalendarDays, Info, List } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatCurrency, addCommas } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import { useApproveLoanApplicationApi } from '@/app/(auth)/facility-requests/api/approve-loan-application';
import { useRejectLoanApplicationApi } from '@/app/(auth)/facility-requests/api/reject-loan-application';
import toast from 'react-hot-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { RRule } from 'rrule';
import { RuleInput, useGetAllLoanApplicationsApi } from '@/app/(auth)/facility-requests/api/get-all-loan-applications';
import useAuthStore from '@/store/auth';
import { parseISO } from 'date-fns/parseISO';
import { CustomSelect } from '@/components/form fields/custom-select';
import { useGetALoanApplicationApi } from '../../api/get-a-loan-application';
import { useRescheduleRepaymentApi } from '@/app/(auth)/repayments/api/repayment-reschedule';

type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';
type Weekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU';
type MonthDayType = 'specific' | 'relative';
type ScheduleType = 'AUTO' | 'MANUAL';

interface PaymentScheduleItem {
    dueDate: Date;
    amount: number;
    installmentNumber: number;
}

interface ManualScheduleItem {
    date: string; // Format: YYYY-MM-DD
    amount: number;
    installmentNumber?: number;
}


export default function PaymentScheduleDisplay() {
    const searchParams = useSearchParams();
    const { id } = useParams()
    const router = useRouter();

    // Use the mutation hooks
    const approveLoanMutation = useRescheduleRepaymentApi();


    const { data: loanRequest, refetch } = useGetALoanApplicationApi(id as string);


    // Get parameters from URL
    const tenureParam = searchParams?.get('tenure');
    const amountParam = searchParams?.get('amount');


    // Parse parameters with defaults
    const defaultTenure = tenureParam ? parseInt(tenureParam) : 12;

    const defaultAmount = amountParam ? parseFloat(amountParam) : 0;

    // Form state
    const [startDate, setStartDate] = useState<string>(
        format(addMonths(new Date(), 1), 'yyyy-MM-dd')
    );
    const [frequency, setFrequency] = useState<Frequency>('monthly');
    const [interval, setInterval] = useState<number>(1);
    const [approvalNote, setApprovalNote] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [rejectReason, setRejectReason] = useState<string>('');
    const [rejectNotes, setRejectNotes] = useState<string>('');
    const [endDate, setEndDate] = useState<string>(
        format(addMonths(new Date(), (defaultTenure + 1)), 'yyyy-MM-dd')
    );

    // Weekly configuration
    const [selectedWeekdays, setSelectedWeekdays] = useState<Weekday[]>(['MO']);
    const [timesPerWeek, setTimesPerWeek] = useState<number>(1);

    // Monthly configuration
    const [monthDayType, setMonthDayType] = useState<MonthDayType>('specific');
    const [specificDay, setSpecificDay] = useState<number>(1);
    const [weekPosition, setWeekPosition] = useState<number>(1);
    const [monthWeekday, setMonthWeekday] = useState<Weekday>('MO');

    // Daily configuration - specific days
    const [specificDays, setSpecificDays] = useState<number[]>([1]);

    // Generated rule and schedule
    const [ruleString, setRuleString] = useState<string>('');
    const [humanReadableRule, setHumanReadableRule] = useState<string>('');
    const [paymentSchedule, setPaymentSchedule] = useState<PaymentScheduleItem[]>([]);
    const [installmentAmount, setInstallmentAmount] = useState<number>(0);
    const [isGenerating, setIsGenerating] = useState<boolean>(false);

    // Count-based tenure (calculated automatically)
    const [calculatedInstallmentCount, setCalculatedInstallmentCount] = useState<number>(0);

    // Manual schedule state
    const [scheduleType, setScheduleType] = useState<ScheduleType>('AUTO');
    const [manualScheduleItems, setManualScheduleItems] = useState<ManualScheduleItem[]>(() => {
        if (defaultTenure <= 0 || defaultAmount <= 0) {
            return [
                { date: format(addMonths(new Date(), 1), 'yyyy-MM-dd'), amount: defaultAmount }
            ];
        }

        console.log({ defaultTenure }, { tenureParam })

        const items: ManualScheduleItem[] = [];
        const monthlyAmount = defaultAmount / defaultTenure;
        const roundedAmount = parseFloat(monthlyAmount.toFixed(2));

        // Calculate the total with rounding
        let distributedTotal = 0;

        for (let i = 0; i < defaultTenure; i++) {
            let amount = roundedAmount;
            distributedTotal += roundedAmount;

            // Adjust last payment to match exact total
            if (i === defaultTenure - 1) {
                const difference = parseFloat((defaultAmount - distributedTotal + roundedAmount).toFixed(2));
                amount = difference;
            }

            items.push({
                date: format(addMonths(new Date(), i + 1), 'yyyy-MM-dd'),
                amount: amount
            });
        }

        return items;
    });

    const [amount, setAmount] = useState<number>(defaultAmount);
    const [ruleInput, setRuleInput] = useState<RecurrenceRuleInput | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>('');
    const [activeTab, setActiveTab] = useState<string>('approve');
    const loanId = loanRequest?.id;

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

    // Week position options
    const weekPositionOptions = [
        { value: 1, label: 'First' },
        { value: 2, label: 'Second' },
        { value: 3, label: 'Third' },
        { value: 4, label: 'Fourth' },
        { value: -1, label: 'Last' },
    ];

    // Schedule type options
    const scheduleTypeOptions = [
        { value: 'AUTO', label: 'Recurring Schedule (RRule)', icon: CalendarDays },
        { value: 'MANUAL', label: 'Manual Schedule', icon: List },
    ];

    // Add this helper function for ordinal suffixes
    const getOrdinalSuffix = (n: number): string => {
        if (n % 10 === 1 && n % 100 !== 11) return 'st';
        if (n % 10 === 2 && n % 100 !== 12) return 'nd';
        if (n % 10 === 3 && n % 100 !== 13) return 'rd';
        return 'th';
    };

    // Generate day options for dropdown (1-31)
    const dayOptions = Array.from({ length: 31 }, (_, i) => ({
        value: i + 1,
        label: `${i + 1}${getOrdinalSuffix(i + 1)}`,
    }));

    // Validate parameters on mount
    useEffect(() => {


        setIsLoading(false);
        setError('');
    }, []);
    // Add this useEffect to parse existing rule data when loanApplication is available
    useEffect(() => {
        if (loanRequest) {
            const loanData = loanRequest;

            // Set amount from loan application
            if (loanData.approvedAmount) {
                setAmount(loanData.approvedAmount);
            } else if (loanData.requestedAmount) {
                setAmount(loanData.requestedAmount);
            }

            // Check if loan has existing rules
            if (loanData.rules && loanData.rules.length > 0) {
                // Handle existing rule
                const existingRule = loanData.rules[0];

                // Set schedule type based on presence of manualSchedule
                if (loanData.manualSchedule) {
                    setScheduleType('MANUAL');
                    // Parse manual schedule if it exists
                    const manualSchedule: ManualScheduleItem[] = Object.entries(loanData.manualSchedule).map(([date, amount], index) => ({
                        date,
                        amount: amount as number,
                        installmentNumber: index + 1
                    }));
                    setManualScheduleItems(manualSchedule);
                } else if (existingRule) {
                    setScheduleType('AUTO');
                    parseExistingRRule(existingRule);
                }
            } else {
                // No existing rule, use default configuration
                const defaultTenure = loanData.tenureMonths || 12;
                const defaultAmount = loanData.totalAmount;

                // Set default manual schedule based on tenure
                if (scheduleType === 'MANUAL') {
                    const items: ManualScheduleItem[] = [];
                    const monthlyAmount = defaultAmount / defaultTenure;
                    const roundedAmount = parseFloat(monthlyAmount.toFixed(2));
                    let distributedTotal = 0;

                    for (let i = 0; i < defaultTenure; i++) {
                        let amount = roundedAmount;
                        distributedTotal += roundedAmount;

                        if (i === defaultTenure - 1) {
                            const difference = parseFloat((defaultAmount - distributedTotal + roundedAmount).toFixed(2));
                            amount = difference;
                        }

                        items.push({
                            date: format(addMonths(new Date(), i + 1), 'yyyy-MM-dd'),
                            amount: amount
                        });
                    }
                    setManualScheduleItems(items);
                }
            }

            // Set approval note if it exists
            if (loanData.approvalNotes) {
                setApprovalNote(loanData.approvalNotes);
            }
        }
    }, [loanRequest]);

    // Function to parse existing RRule
    const parseExistingRRule = (rule: RuleInput) => {
        try {
            // Set start date
            if (rule.dtstart) {
                setStartDate(format(new Date(rule.dtstart), 'yyyy-MM-dd'));
            }

            // Set end date (if using until)
            if (rule.until) {
                setEndDate(format(new Date(rule.until), 'yyyy-MM-dd'));
            }

            // Set frequency
            const frequencyMap: Record<string, Frequency> = {
                'YEARLY': 'yearly',
                'MONTHLY': 'monthly',
                'WEEKLY': 'weekly',
                'DAILY': 'daily'
            };
            if (rule.frequency && frequencyMap[rule.frequency]) {
                setFrequency(frequencyMap[rule.frequency]);
            }

            // Set interval
            if (rule.interval) {
                setInterval(rule.interval);
            }

            // Parse byweekday for weekly frequency
            if (rule.frequency === 'WEEKLY' && rule.byweekday && Array.isArray(rule.byweekday)) {
                const weekdays = rule.byweekday.map(day => {
                    if (typeof day === 'string') {
                        return day as Weekday;
                    }
                    return 'MO' as Weekday; // default fallback
                });
                setSelectedWeekdays(weekdays);
                setTimesPerWeek(weekdays.length);
            }

            // Parse bymonthday for monthly frequency with specific days
            if (rule.frequency === 'MONTHLY' && rule.bymonthday && Array.isArray(rule.bymonthday)) {
                if (rule.bymonthday.length === 1) {
                    // Single specific day
                    setMonthDayType('specific');
                    setSpecificDay(rule.bymonthday[0]);
                } else if (rule.bymonthday.length > 1) {
                    // Multiple specific days
                    setSpecificDays(rule.bymonthday);
                }
            }

            // Parse relative day (e.g., first Monday) for monthly frequency
            if (rule.frequency === 'MONTHLY' && rule.bysetpos && rule.byweekday) {
                if (rule.bysetpos.length === 1 && rule.byweekday.length === 1) {
                    setMonthDayType('relative');
                    setWeekPosition(rule.bysetpos[0]);
                    setMonthWeekday(rule.byweekday[0] as Weekday);
                }
            }

            // Parse bymonthday for daily frequency with specific days
            if (rule.frequency === 'DAILY' && rule.bymonthday && Array.isArray(rule.bymonthday)) {
                setSpecificDays(rule.bymonthday);
            }



            // Generate the rule string from the parsed data
            setTimeout(() => {
                if (amount > 0) {
                    generatePaymentSchedule();
                }
            }, 100);

        } catch (error) {
            console.error('Error parsing existing rule:', error);
            toast.error('Failed to parse existing payment schedule');
        }
    };

    // Add a function to handle manual schedule parsing from existing data
    useEffect(() => {
        if (scheduleType === 'MANUAL' && loanRequest?.manualSchedule) {
            const manualSchedule: ManualScheduleItem[] = Object.entries(loanRequest.manualSchedule).map(([date, amount], index) => ({
                date,
                amount: amount as number,
                installmentNumber: index + 1
            }));
            setManualScheduleItems(manualSchedule);
        }
    }, [scheduleType, loanRequest?.manualSchedule]);

    // Update the approval payload to handle updates
    const handleApproveLoan = async () => {
        if (!loanId) {
            setError('Request ID is required to save schedule');
            toast.error("Facility Request ID is missing.");
            return;
        }

        if (!approvalNote.trim()) {
            setError('Approval note is required');
            toast.error("Please add an approval note.");
            return;
        }

        // Check if this is an update or new approval
        const isUpdate = loanRequest?.status === 'APPROVED' || (loanRequest?.rules ?? []).length > 0;

        // Validate based on schedule type
        if (scheduleType === 'MANUAL') {
            if (!validateManualSchedule()) {
                return;
            }
        } else {
            if (!ruleString || !paymentSchedule.length) {
                setError('No schedule generated. Please generate a schedule first.');
                toast.error("Please generate a valid payment schedule first.");
                return;
            }
        }

        // Prepare base payload
        const payload: any = {
            reason: approvalNote.trim(),
            loanApplicationId: loanId,
            scheduleType: scheduleType,
        };

        // Add schedule-specific data
        if (scheduleType === 'AUTO') {
            // Parse the RRule to get all options for the API
            const rule = RRule.fromString(ruleString);
            const options = rule.options;

            // Map frequency number to string
            const frequencyMap = {
                0: 'YEARLY',
                1: 'MONTHLY',
                2: 'WEEKLY',
                3: 'DAILY'
            };

            // Prepare the rule payload according to API expectations
            const rulePayload: any = {
                wkst: 'MO',
                interval: options.interval || 1,
                Frequency: frequencyMap[options.freq as keyof typeof frequencyMap] || 'MONTHLY',
                dtstart: startDate,
            };

            // Handle byweekday (for weekly frequency)
            if (frequency === 'weekly' && selectedWeekdays.length > 0) {
                rulePayload.byweekday = selectedWeekdays;
            } else if (options.byweekday) {
                rulePayload.byweekday = Array.isArray(options.byweekday)
                    ? options.byweekday.map((w: any) => {
                        if (typeof w === 'number') return w;
                        if (typeof w === 'string') return w;
                        return w.weekday;
                    })
                    : [options.byweekday];
            }

            // Handle bymonthday (for monthly frequency with specific days)
            if (frequency === 'monthly') {
                if (specificDays.length > 0) {
                    rulePayload.bymonthday = specificDays;
                } else if (monthDayType === 'specific' && specificDay) {
                    rulePayload.bymonthday = [specificDay];
                } else if (monthDayType === 'relative') {
                    rulePayload.bysetpos = [weekPosition];
                    rulePayload.byweekday = [monthWeekday];
                }
            }

            // Handle bymonthday for daily frequency with specific days
            if (frequency === 'daily' && specificDays.length > 0) {
                rulePayload.bymonthday = specificDays;
            }

            // Always use count for the API
            if (options.count) {
                rulePayload.count = options.count;
            } else if (paymentSchedule.length > 0) {
                rulePayload.count = paymentSchedule.length;
            }

            // Add until date if using date-based scheduling
            if (endDate) {
                rulePayload.until = endDate;
            }

            payload.rule = rulePayload;
        } else {
            // Manual schedule payload
            const manualSchedulePayload: { [key: string]: string | number | boolean } = {};

            manualScheduleItems.forEach((item) => {
                manualSchedulePayload[item.date] = item.amount;
            });

            payload.manualSchedule = manualSchedulePayload;
        }



        console.log('Approval Payload:', JSON.stringify(payload, null, 2));

        try {
            await approveLoanMutation.mutateAsync(payload);
            toast.success(`Facility application ${isUpdate ? 'updated' : 'approved'} with ${scheduleType === 'MANUAL' ? 'manual' : 'recurring'} schedule!`);
            router.push(`/facility-requests/${loanId}`);
        } catch (error: any) {
            console.error('Error approving loan:', error);
            const errorMessage = error?.response?.data?.message || error?.message || 'Failed to approve request. Please try again.';
            setError(errorMessage);
        }
    };

    // Add a button to reset to original schedule if editing
    const [originalRule, setOriginalRule] = useState<RuleInput | null>(null);
    const [originalManualSchedule, setOriginalManualSchedule] = useState<ManualScheduleItem[]>([]);

    useEffect(() => {
        if (loanRequest) {
            if (loanRequest.rules?.[0]) {
                setOriginalRule(loanRequest.rules[0]);
            }
            if (loanRequest?.manualSchedule) {
                const manualSchedule: ManualScheduleItem[] = Object.entries(loanRequest.manualSchedule).map(([date, amount]) => ({
                    date,
                    amount: amount as number
                }));
                setOriginalManualSchedule(manualSchedule);
            }
        }
    }, [loanRequest]);

    // Function to reset to original schedule
    const resetToOriginalSchedule = () => {
        if (originalRule) {
            setScheduleType('AUTO');
            parseExistingRRule(originalRule);
            toast.success('Reset to original recurring schedule');
        } else if (originalManualSchedule.length > 0) {
            setScheduleType('MANUAL');
            setManualScheduleItems(originalManualSchedule);
            toast.success('Reset to original manual schedule');
        }
    };

    // Calculate number of intervals between start and end date
    const calculateNumberOfIntervals = useCallback((start: Date, end: Date): number => {
        const diffDays = differenceInDays(end, start);

        switch (frequency) {
            case 'daily':
                return Math.ceil(diffDays / interval);

            case 'weekly':
                const diffWeeks = differenceInDays(end, start) / 7;
                return Math.ceil(diffWeeks / interval);

            case 'monthly':
                const diffMonths = differenceInMonths(end, start);
                return Math.ceil(diffMonths / interval);

            case 'yearly':
                const diffYears = differenceInYears(end, start);
                return Math.ceil(diffYears / interval);

            default:
                return 0;
        }
    }, [frequency, interval]);

    // Generate RRule from current configuration
    const generateRRule = useCallback((): { ruleString: string; count: number } => {
        const dtstart = new Date(startDate);
        const until = new Date(endDate);

        if (isBefore(until, dtstart)) {
            return { ruleString: '', count: 0 };
        }

        // Calculate number of intervals between start and end
        let count = calculateNumberOfIntervals(dtstart, until);

        // For weekly with specific weekdays, adjust count
        if (frequency === 'weekly' && selectedWeekdays.length > 0) {
            // Calculate approximate number of occurrences
            const totalDays = differenceInDays(until, dtstart);
            const daysPerWeek = selectedWeekdays.length;
            const weeks = Math.ceil(totalDays / 7);
            count = Math.ceil((weeks * daysPerWeek) / interval);
        }

        // For monthly with specific days, adjust count
        if (frequency === 'monthly' && specificDays.length > 0) {
            const monthsDiff = differenceInMonths(until, dtstart);
            count = Math.ceil((monthsDiff * specificDays.length) / interval);
        }

        // Ensure at least 1 installment
        count = Math.max(1, count);

        const ruleInput: RecurrenceRuleInput = {
            startDate: dtstart,
            frequency: frequency,
            interval: interval,
            count: count,
        };

        // Handle weekdays for weekly frequency
        if (frequency === 'weekly' && selectedWeekdays.length > 0) {
            ruleInput.weekdays = selectedWeekdays;
        }

        // Handle month days configuration
        if (frequency === 'monthly') {
            if (specificDays.length > 0) {
                // Multiple specific days
                ruleInput.specificDays = specificDays;
            } else if (monthDayType === 'specific') {
                // Single specific day
                ruleInput.monthDay = specificDay;
            } else if (monthDayType === 'relative') {
                // Relative day (e.g., first Monday)
                ruleInput.weekdays = [monthWeekday];
                ruleInput.weekPosition = weekPosition;
                ruleInput.monthDayType = 'relative';
            }
        }

        // Handle specific days for daily frequency
        if (frequency === 'daily' && specificDays.length > 0) {
            ruleInput.specificDays = specificDays;
        }

        try {
            setRuleInput(ruleInput);
            const generatedRuleString = createRecurrenceRule(ruleInput);
            return { ruleString: generatedRuleString, count };
        } catch (error) {
            console.error('Error generating RRule:', error);
            return { ruleString: '', count: 0 };
        }
    }, [
        startDate, endDate, frequency, interval,
        specificDays, monthDayType, specificDay, monthWeekday,
        weekPosition, selectedWeekdays, calculateNumberOfIntervals
    ]);

    // Generate payment schedule from RRule
    const generatePaymentSchedule = useCallback(() => {
        if (!amount || amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isBefore(end, start)) {
            setError('End date must be after start date');
            return;
        }

        setIsGenerating(true);
        setError('');

        try {
            const { ruleString: newRuleString, count } = generateRRule();

            if (!newRuleString) {
                setError('Failed to generate schedule rule');
                setIsGenerating(false);
                return;
            }

            setRuleString(newRuleString);
            setCalculatedInstallmentCount(count);

            // Parse dates from rule
            let dates = parseRecurrenceRule(newRuleString);

            // Filter dates to only include those on or before end date
            dates = dates.filter(date => isBefore(date, end) || isEqual(date, end));

            if (dates.length === 0) {
                setPaymentSchedule([]);
                setError('No payment dates generated within the specified period.');
                setIsGenerating(false);
                return;
            }

            // Generate human readable rule
            const humanReadable = formatRecurrenceRule(newRuleString);
            setHumanReadableRule(humanReadable);

            // Calculate installment amount based on actual number of dates
            const actualInstallmentCount = dates.length;
            const calculatedInstallmentAmount = amount / actualInstallmentCount;
            const roundedAmount = parseFloat(calculatedInstallmentAmount.toFixed(2));

            setInstallmentAmount(roundedAmount);

            const schedule = dates.map((date, index) => ({
                dueDate: date,
                amount: roundedAmount,
                installmentNumber: index + 1,
            }));

            setPaymentSchedule(schedule);
            setError('');

        } catch (error) {
            console.error('Error generating schedule:', error);
            setError('Error generating payment schedule. Please check your inputs.');
            setPaymentSchedule([]);
        } finally {
            setIsGenerating(false);
        }
    }, [amount, startDate, endDate, generateRRule]);


    // Handle manual schedule operations
    const addManualScheduleItem = () => {
        const lastItem = manualScheduleItems[manualScheduleItems.length - 1];
        const lastDate = lastItem ? new Date(lastItem.date) : new Date();
        const nextDate = addMonths(lastDate, 1);

        const itemsCount = manualScheduleItems.length + 1;
        const remainingAmount = amount - manualScheduleItems.reduce((sum, item) => sum + item.amount, 0);
        const defaultAmount = remainingAmount > 0 ? remainingAmount / 2 : amount / itemsCount;

        setManualScheduleItems([
            ...manualScheduleItems,
            {
                date: format(nextDate, 'yyyy-MM-dd'),
                amount: parseFloat(defaultAmount.toFixed(2))
            }
        ]);
    };

    const removeManualScheduleItem = (index: number) => {
        if (manualScheduleItems.length <= 1) {
            toast.error('At least one payment is required');
            return;
        }

        setManualScheduleItems(manualScheduleItems.filter((_, i) => i !== index));
    };

    const updateManualScheduleItem = (index: number, field: keyof ManualScheduleItem, value: string | number) => {
        const updatedItems = [...manualScheduleItems];

        if (field === 'date') {
            updatedItems[index].date = value as string;
        } else if (field === 'amount') {
            const numValue = parseFloat(value as string) || 0;
            updatedItems[index].amount = numValue;
        }

        setManualScheduleItems(updatedItems);
    };

    const distributeAmountEqually = () => {
        const equalAmount = amount / manualScheduleItems.length;
        const roundedAmount = parseFloat(equalAmount.toFixed(2));

        const updatedItems = manualScheduleItems.map(item => ({
            ...item,
            amount: roundedAmount
        }));

        setManualScheduleItems(updatedItems);
    };


    // Handle schedule type change
    const handleScheduleTypeChange = (value: ScheduleType) => {
        setScheduleType(value);
        setError('');

        if (value === 'MANUAL') {
            // Initialize manual schedule with distributed amount
            const defaultItemCount = manualScheduleItems.length > 0 ? manualScheduleItems.length : defaultTenure;
            const defaultAmountPerItem = amount / defaultItemCount;

            const defaultSchedule: ManualScheduleItem[] = Array.from({ length: defaultItemCount }, (_, i) => ({
                date: format(addMonths(new Date(startDate), i + 1), 'yyyy-MM-dd'),
                amount: parseFloat(defaultAmountPerItem.toFixed(2))
            }));

            setManualScheduleItems(defaultSchedule);
        }
    };

    // Handle frequency change
    const handleFrequencyChange = (value: Frequency) => {
        setFrequency(value);
        setInterval(1);
        setSelectedWeekdays(['MO']);
        setTimesPerWeek(1);
        setMonthDayType('specific');
        setSpecificDay(new Date(startDate).getDate());

        if (value !== 'daily') {
            setSpecificDays([]);
        } else {
            setSpecificDays([1, 15]);
        }

        // Clear schedule when frequency changes
        setPaymentSchedule([]);
        setRuleString('');
        setHumanReadableRule('');
    };

    // Handle weekday selection change
    const handleWeekdayChange = (value: string | number | boolean | number[] | string[] | boolean[] | null) => {
        if (!value) {
            setSelectedWeekdays([]);
            return;
        }

        if (Array.isArray(value)) {
            setSelectedWeekdays(value as Weekday[]);
            return;
        }

        setSelectedWeekdays([String(value) as Weekday]);

        // Clear schedule when weekdays change
        setPaymentSchedule([]);
        setRuleString('');
        setHumanReadableRule('');
    };

    // Handle specific days change
    const handleSpecificDaysChange = (value: string | number | boolean | number[] | string[] | boolean[] | null) => {
        if (!value) {
            setSpecificDays([]);
            return;
        }

        let valuesArray: (string | number | boolean)[];
        if (Array.isArray(value)) {
            valuesArray = value as (string | number | boolean)[];
        } else {
            valuesArray = [value as string | number | boolean];
        }

        const numericValues = valuesArray.map(v => Number(v));
        setSpecificDays(numericValues);

        // Clear schedule when specific days change
        setPaymentSchedule([]);
        setRuleString('');
        setHumanReadableRule('');
    };

    // Handle form field changes that should clear schedule
    const handleFieldChange = (setter: React.Dispatch<React.SetStateAction<any>>, value: any) => {
        setter(value);

        // Clear generated schedule when configuration changes
        if (paymentSchedule.length > 0) {
            setPaymentSchedule([]);
            setRuleString('');
            setHumanReadableRule('');
            setInstallmentAmount(0);
            setCalculatedInstallmentCount(0);
        }
    };

    // Calculate suggested end date based on frequency and interval
    const calculateSuggestedEndDate = (frequency: Frequency, interval: number, startDate: Date, numberOfInstallments: number = 12): Date => {
        switch (frequency) {
            case 'daily':
                return addDays(startDate, (numberOfInstallments - 1) * interval);
            case 'weekly':
                return addWeeks(startDate, (numberOfInstallments - 1) * interval);
            case 'monthly':
                return addMonths(startDate, (numberOfInstallments - 1) * interval);
            case 'yearly':
                return addYears(startDate, (numberOfInstallments - 1) * interval);
            default:
                return addMonths(startDate, 12);
        }
    };

    // Handle frequency change with suggested end date
    const handleFrequencyChangeWithSuggestion = (value: Frequency) => {
        handleFrequencyChange(value);

        // Suggest an end date based on the new frequency
        const start = new Date(startDate);
        const suggestedEndDate = calculateSuggestedEndDate(value, interval, start, 12);
        setEndDate(format(suggestedEndDate, 'yyyy-MM-dd'));
    };


    // Validate manual schedule
    const validateManualSchedule = (): boolean => {
        if (manualScheduleItems.length === 0) {
            setError('Please add at least one payment to the manual schedule');
            return false;
        }

        // Check for valid dates
        const invalidDates = manualScheduleItems.filter(item => !item.date || isNaN(new Date(item.date).getTime()));
        if (invalidDates.length > 0) {
            setError('Please enter valid dates for all payments');
            return false;
        }

        // Check for valid amounts
        const invalidAmounts = manualScheduleItems.filter(item => isNaN(item.amount) || item.amount <= 0);
        if (invalidAmounts.length > 0) {
            setError('Please enter valid positive amounts for all payments');
            return false;
        }

        // Sort dates to ensure they're in chronological order
        const sortedItems = [...manualScheduleItems].sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        // Check if dates are in order
        for (let i = 1; i < sortedItems.length; i++) {
            const prevDate = new Date(sortedItems[i - 1].date);
            const currentDate = new Date(sortedItems[i].date);

            if (currentDate <= prevDate) {
                setError('Payment dates must be in chronological order');
                return false;
            }
        }

        // Calculate total amount
        const totalScheduledAmount = manualScheduleItems.reduce((sum, item) => sum + item.amount, 0);
        const difference = Math.abs(totalScheduledAmount - amount);

        if (difference > 0.01) {
            setError(`Total scheduled amount (${formatCurrency(totalScheduledAmount)}) doesn't match amount (${formatCurrency(amount)}). Difference: ${formatCurrency(difference)}`);
            return false;
        }

        return true;
    };

    // Calculate total amount
    const totalAmount = paymentSchedule.reduce((sum, item) => sum + item.amount, 0);

    // Calculate manual schedule total
    const manualScheduleTotal = manualScheduleItems.reduce((sum, item) => sum + item.amount, 0);

    // Calculate amount difference for manual schedule
    const manualScheduleDifference = Math.abs(manualScheduleTotal - amount);

    // Mutation loading states
    const isApproving = approveLoanMutation.isPending;

    // Helper function to format date range
    const formatDateRange = () => {
        if (paymentSchedule.length === 0) return '';
        const firstDate = paymentSchedule[0].dueDate;
        const lastDate = paymentSchedule[paymentSchedule.length - 1].dueDate;
        return `${format(firstDate, 'MMM d, yyyy')} - ${format(lastDate, 'MMM d, yyyy')}`;
    };


    // Format manual schedule items for display
    const formattedManualSchedule = manualScheduleItems
        .map((item, index) => ({
            ...item,
            installmentNumber: index + 1,
            dueDate: parseISO(item.date)
        }))
        .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading payment schedule...</p>
                </div>
            </div>
        );
    }

    return (
        <Card className="w-full max-w-6xl mx-auto">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Facility Request Reschedule</CardTitle>
                        <CardDescription>
                            {loanId ? `Facility Request ID: ${loanId}` : 'New Facility Request'}
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <Badge variant="outline" className="text-lg px-4 py-2">
                            {formatCurrency(amount)}
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">

                {/* Action Tabs */}



                {/* Approve Tab Content */}
                <div className="space-y-6">
                    {/* Approval Notes Section */}
                    <div className="space-y-4 p-4 border rounded-lg">
                        <h3 className="font-semibold">Approval Details</h3>
                        <div className="grid ">
                            <div className="space-y-2">
                                <Label htmlFor="approval-note">Approval Note *</Label>
                                <Textarea
                                    id="approval-note"
                                    placeholder="Add approval notes..."
                                    value={approvalNote}
                                    onChange={(e) => setApprovalNote(e.target.value)}
                                    rows={3}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Required. Provide reason for approval.
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Summary Section */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                        <div className="space-y-2">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium text-muted-foreground">Total Facility Amount</Label>
                                <Input
                                    type="text"
                                    inputMode="decimal"
                                    min="0.01"
                                    step="0.01"
                                    value={amount ? addCommas(amount) : ''}
                                    onChange={(e) => {
                                        const raw = e.target.value.replace(/,/g, '');
                                        if (raw !== '' && !/^\d*\.?\d*$/.test(raw)) return;
                                        handleFieldChange(setAmount, parseFloat(raw) || 0);
                                    }}
                                    className="text-2xl font-bold h-12"
                                />
                            </div>
                            {scheduleType === 'AUTO' && paymentSchedule.length > 0 && (
                                <div className="space-y-1">
                                    <Label className="text-sm font-medium text-muted-foreground">Installment Amount</Label>
                                    <p className="text-2xl font-bold text-primary">{formatCurrency(installmentAmount)}</p>
                                </div>
                            )}
                        </div>
                        <div className="space-y-2">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium text-muted-foreground">Schedule Type</Label>
                                <Select value={scheduleType} onValueChange={handleScheduleTypeChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select schedule type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {scheduleTypeOptions.map((option) => {
                                            const Icon = option.icon;
                                            return (
                                                <SelectItem key={option.value} value={option.value}>
                                                    <div className="flex items-center gap-2">
                                                        <Icon className="h-4 w-4" />
                                                        <span>{option.label}</span>
                                                    </div>
                                                </SelectItem>
                                            );
                                        })}
                                    </SelectContent>
                                </Select>
                            </div>
                            {scheduleType === 'AUTO' && paymentSchedule.length > 0 && (
                                <div className="space-y-1">
                                    <Label className="text-sm font-medium text-muted-foreground">Calculated Installments</Label>
                                    <p className="text-xl font-bold">
                                        {calculatedInstallmentCount} payment{calculatedInstallmentCount !== 1 ? 's' : ''}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <Separator />

                    {/* Configuration Section */}
                    {scheduleType == "AUTO" ? (<div className="space-y-6">
                        <div className="space-y-1">
                            <Label className="text-sm font-medium text-muted-foreground">Schedule Duration</Label>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">Start Date</Label>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => handleFieldChange(setStartDate, e.target.value)}
                                        className="h-9"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">End Date</Label>
                                    <Input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => handleFieldChange(setEndDate, e.target.value)}
                                        className="h-9"
                                    />
                                </div>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Payments will be calculated between these dates
                            </p>
                        </div>
                        {/* First row - Start Date and Frequency */}
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="frequency">Payment Frequency *</Label>
                                <Select value={frequency} onValueChange={handleFrequencyChangeWithSuggestion}>
                                    <SelectTrigger id="frequency">
                                        <SelectValue placeholder="Select frequency" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {frequencyOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Payment Interval *</Label>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">Every</span>
                                    <div className="w-32">
                                        <Input
                                            type="number"
                                            min="1"
                                            max={frequency === 'daily' ? 30 : frequency === 'weekly' ? 12 : frequency === 'monthly' ? 6 : 1}
                                            value={interval}
                                            onChange={(e) => handleFieldChange(setInterval, Math.max(1, parseInt(e.target.value) || 1))}
                                            className="text-center"
                                        />
                                    </div>
                                    <span className="text-sm font-medium">
                                        {interval === 1 ? (
                                            <>
                                                {frequency === 'daily' ? 'day' :
                                                    frequency === 'weekly' ? 'week' :
                                                        frequency === 'monthly' ? 'month' : 'year'}
                                            </>
                                        ) : (
                                            <>
                                                {frequency === 'daily' ? 'days' :
                                                    frequency === 'weekly' ? 'weeks' :
                                                        frequency === 'monthly' ? 'months' : 'years'}
                                            </>
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Frequency-specific Configuration */}
                        <div className="space-y-4 border rounded-lg p-4">
                            <h3 className="font-semibold">Payment Pattern Configuration</h3>

                            {frequency === 'daily' && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Select Specific Days of Month (Optional)</Label>
                                        <CustomSelect
                                            data={dayOptions}
                                            label=""
                                            value={specificDays}
                                            onChange={handleSpecificDaysChange}
                                            selectProp={{
                                                placeholder: "Select days of month...",
                                                isMultiple: true,
                                                isSearchable: true,
                                                isClearable: true,
                                            }}
                                            fieldProp={{
                                                description: "If selected, payments will occur only on these specific days each month"
                                            }}
                                        />
                                    </div>
                                    {specificDays.length === 0 && (
                                        <Alert>
                                            <Info className="h-4 w-4" />
                                            <AlertDescription>
                                                If no specific days are selected, payments will follow the interval (e.g., every {interval} day{interval > 1 ? 's' : ''})
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                </div>
                            )}

                            {frequency === 'weekly' && (
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Times per Week</Label>
                                            <div className="space-y-4">
                                                <div className="flex justify-center">
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        max="7"
                                                        value={timesPerWeek}
                                                        onChange={(e) => handleFieldChange(setTimesPerWeek, parseInt(e.target.value) || 1)}
                                                        className="w-24 text-center"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label>Select Weekday(s)</Label>
                                            <CustomSelect
                                                data={weekdayOptions}
                                                label=""
                                                value={selectedWeekdays}
                                                onChange={handleWeekdayChange}
                                                selectProp={{
                                                    placeholder: "Select weekdays...",
                                                    isMultiple: timesPerWeek > 1,
                                                    isSearchable: true,
                                                    isClearable: true,
                                                }}
                                                fieldProp={{
                                                    description: timesPerWeek === 1
                                                        ? 'Select one weekday for payment'
                                                        : `Select up to ${timesPerWeek} weekdays for payments`
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {frequency === 'monthly' && (
                                <div className="space-y-6">
                                    <div className="space-y-4">
                                        <Label>Monthly Payment Options</Label>
                                        <div className="space-y-2">
                                            <Label>Select Specific Days of Month (Optional)</Label>
                                            <CustomSelect
                                                data={dayOptions}
                                                label=""
                                                value={specificDays}
                                                onChange={handleSpecificDaysChange}
                                                selectProp={{
                                                    placeholder: "Select days of month...",
                                                    isMultiple: true,
                                                    isSearchable: true,
                                                    isClearable: true,
                                                }}
                                                fieldProp={{
                                                    description: "If selected, payments will occur only on these specific days each month"
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {frequency === 'yearly' && (
                                <div className="space-y-4">
                                    <Alert>
                                        <Calendar className="h-4 w-4" />
                                        <AlertDescription>
                                            Yearly payments will occur on the same date each year.
                                        </AlertDescription>
                                    </Alert>
                                </div>
                            )}
                        </div>

                        {/* Generate Schedule Button */}
                        <div className="flex justify-center pt-4">
                            <Button
                                onClick={generatePaymentSchedule}
                                disabled={isGenerating || !amount || amount <= 0}
                                className="min-w-[200px]"
                            >
                                {isGenerating ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Generating Schedule...
                                    </>
                                ) : (
                                    <>
                                        <Calendar className="mr-2 h-4 w-4" />
                                        Generate Payment Schedule
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>) : (
                        // Manual Schedule Configuration
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <h3 className="font-semibold">Manual Payment Schedule</h3>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={distributeAmountEqually}
                                        >
                                            Distribute Amount Equally
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addManualScheduleItem}
                                        >
                                            <Plus className="h-4 w-4 mr-2" />
                                            Add Payment
                                        </Button>
                                    </div>
                                </div>

                                {/* Manual Schedule Items */}
                                <div className="space-y-4">
                                    {manualScheduleItems.map((item, index) => (
                                        <div key={index} className="grid grid-cols-3 gap-4 p-4 border rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary" className="min-w-[2rem] justify-center">
                                                    {index + 1}
                                                </Badge>
                                                <span className="font-medium">Payment {index + 1}</span>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor={`date-${index}`} className="text-xs">Payment Date</Label>
                                                <Input
                                                    id={`date-${index}`}
                                                    type="date"
                                                    value={item.date}
                                                    onChange={(e) => updateManualScheduleItem(index, 'date', e.target.value)}
                                                    min={startDate}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between">
                                                    <Label htmlFor={`amount-${index}`} className="text-xs">Amount</Label>
                                                    {manualScheduleItems.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => removeManualScheduleItem(index)}
                                                            className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </Button>
                                                    )}
                                                </div>
                                                <Input
                                                    id={`amount-${index}`}
                                                    type="text"
                                                    inputMode="decimal"
                                                    min="0.01"
                                                    step="0.01"
                                                    value={item.amount ? addCommas(item.amount) : ''}
                                                    onChange={(e) => {
                                                        const raw = e.target.value.replace(/,/g, '');
                                                        if (raw !== '' && !/^\d*\.?\d*$/.test(raw)) return;
                                                        updateManualScheduleItem(index, 'amount', raw);
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Manual Schedule Summary */}
                                <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                    <div className="space-y-1">
                                        <Label className="text-sm font-medium text-blue-700 dark:text-blue-400">Total Payments</Label>
                                        <p className="text-2xl font-bold text-blue-800 dark:text-blue-300">{manualScheduleItems.length}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-sm font-medium text-blue-700 dark:text-blue-400">Scheduled Total</Label>
                                        <div className="flex items-baseline gap-2">
                                            <p className="text-2xl font-bold text-blue-800 dark:text-blue-300">
                                                {formatCurrency(manualScheduleTotal)}
                                            </p>
                                            {manualScheduleDifference > 0.01 && (
                                                <Badge variant="outline" className="text-red-600 border-red-300">
                                                    {manualScheduleTotal < amount ? 'Under' : 'Over'} by {formatCurrency(manualScheduleDifference)}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Validation Alert */}
                                {manualScheduleDifference > 0.01 && (
                                    <Alert variant="destructive">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            Total scheduled amount ({formatCurrency(manualScheduleTotal)}) doesn't match amount ({formatCurrency(amount)}).
                                            Please adjust payment amounts so they sum to exactly {formatCurrency(amount)}.
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>
                        </div>
                    )}

                    <Separator />

                    {/* Generated Rule and Schedule */}
                    <div className="space-y-6">
                        {/* Error Display */}
                        {error && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}


                        {/* Schedule Summary */}
                        {(scheduleType === 'AUTO' && paymentSchedule.length > 0) ||
                            (scheduleType === 'MANUAL' && manualScheduleItems.length > 0) ? (
                            <>
                                {scheduleType === 'AUTO' && humanReadableRule && (
                                    <div className="p-4 bg-muted rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Info className="h-4 w-4 text-muted-foreground" />
                                            <Label className="font-medium">Schedule Pattern</Label>
                                        </div>
                                        <p className="text-muted-foreground">{humanReadableRule}</p>
                                        <p className="text-sm text-muted-foreground mt-2">
                                            From {format(new Date(startDate), 'PPP')} to {format(new Date(endDate), 'PPP')}
                                        </p>
                                    </div>
                                )}

                                {/* Payment Schedule Table */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-lg font-semibold">
                                            Payment Schedule Preview
                                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                                ({scheduleType === 'MANUAL' ? 'Manual' : 'Recurring'} Schedule)
                                            </span>
                                        </h3>
                                        <div className="flex items-center gap-4">
                                            <Badge variant="secondary" className="text-base px-4 py-2">
                                                {scheduleType === 'MANUAL'
                                                    ? `${manualScheduleItems.length} payments`
                                                    : `${paymentSchedule.length} payments`}
                                            </Badge>
                                            {/* Add this near your approve button */}
                                            {(originalRule || originalManualSchedule.length > 0) && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={resetToOriginalSchedule}
                                                    className="min-w-[140px]"
                                                >
                                                    <Clock className="mr-2 h-4 w-4" />
                                                    Reset to Original
                                                </Button>
                                            )}
                                            <Button
                                                onClick={handleApproveLoan}
                                                type='button'
                                                disabled={isApproving || !loanId || !approvalNote.trim() ||
                                                    (scheduleType === 'AUTO' && paymentSchedule.length === 0) ||
                                                    (scheduleType === 'MANUAL' && manualScheduleItems.length === 0) ||
                                                    (scheduleType === 'MANUAL' && manualScheduleDifference > 0.01)}
                                                className="min-w-[140px] bg-green-600 hover:bg-green-700"
                                            >
                                                {isApproving ? (
                                                    <>
                                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                        Approving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="mr-2 h-4 w-4" />
                                                        Approve Facility
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="border rounded-lg overflow-hidden">
                                        <div className="grid grid-cols-2 bg-muted p-3 text-sm font-medium">
                                            <div className="flex items-center gap-4">
                                                <span className="w-12">#</span>
                                                <span>Due Date</span>
                                            </div>
                                            <div className="grid grid-cols-2">
                                                <div>Amount</div>
                                                <div>Status</div>
                                            </div>
                                        </div>

                                        <div className="divide-y max-h-96 overflow-y-auto">
                                            {(scheduleType === 'AUTO' ? paymentSchedule : formattedManualSchedule).map((item) => (
                                                <div key={item.installmentNumber} className="grid grid-cols-2 p-3 hover:bg-muted/50 transition-colors">
                                                    <div className="flex items-center gap-4">
                                                        <div className="font-medium w-12 text-center">
                                                            {item.installmentNumber}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                                            <div>
                                                                <div>{format(item.dueDate, 'EEE, MMM d, yyyy')}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2">
                                                        <div className="font-medium">
                                                            {formatCurrency(item.amount)}
                                                        </div>
                                                        <div>
                                                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                                                Pending
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Summary Footer */}
                                    <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                                        <div className="space-y-1">
                                            <Label className="text-sm font-medium text-muted-foreground">Total Payments</Label>
                                            <p className="text-2xl font-bold">
                                                {scheduleType === 'MANUAL'
                                                    ? manualScheduleItems.length
                                                    : paymentSchedule.length}
                                            </p>
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-sm font-medium text-muted-foreground">Total Amount</Label>
                                            <p className="text-2xl font-bold">
                                                {scheduleType === 'MANUAL'
                                                    ? formatCurrency(manualScheduleTotal)
                                                    : formatCurrency(totalAmount)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <Alert>
                                <Info className="h-4 w-4" />
                                <AlertDescription>
                                    {scheduleType === 'AUTO'
                                        ? 'Click "Generate Payment Schedule" to preview the payment dates based on your configuration.'
                                        : 'Add payment dates and amounts to create a manual schedule.'}
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Mutation Status */}
                        {approveLoanMutation.isError && (
                            <Alert variant="destructive">
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>
                                    {approveLoanMutation.error?.message || 'Failed to approve request. Please try again.'}
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </div>


            </CardContent >
        </Card >
    );
}