"use client"

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addMonths,
    subMonths,
    isSameMonth,
    isSameDay
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useGetAllRepaymentSchedulesApi } from './api/get-all-repayment-schedules';
import { useDataTable } from '@/components/datatable/useDataTable';
import { formatCurrency, formatDate, parseDate } from '@/lib/utils';
import { eachDayOfInterval } from 'date-fns/eachDayOfInterval';
import Link from 'next/link';
import { Select, SelectContent, SelectTrigger } from '@/components/ui/select';
import { CustomSelect } from '@/components/form fields/custom-select';
import { useGetAllChannelsApi } from '../channels/api/get-all-channels';
import { Button } from '@/components/ui/button';
interface FullScreenCalendarProps {
    initialDate?: Date;
    onDayClick?: (date: Date, schedules: any[]) => void;
}




const FullScreenCalendar: React.FC<FullScreenCalendarProps> = ({
    initialDate = new Date(),
    onDayClick,
}) => {
    const {
        page,
        globalSearch,
        filterBy,
        setGlobalSearch,
        setFilterBy,
    } = useDataTable();
    const {
        filterBy: monthFilterBy,
        setFilterBy: monthSetFilterBy,
    } = useDataTable();
    const [currentDate, setCurrentDate] = useState<Date>(initialDate);
    const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate);
    const channels = useGetAllChannelsApi({});
    const channelOptions =
        channels.data?.data?.map((channel) => ({
            value: channel.id,
            label: channel.name,
        })) || [];

    useEffect(() => {
        setFilterBy({
            "schedulefrom": parseDate(selectedDate!),
            "scheduleto": parseDate(selectedDate!),

        })
    }, [])

    // Update filterBy whenever selectedDate changes
    useEffect(() => {
        if (selectedDate) {
            setFilterBy({
                ...filterBy,
                "schedulefrom": parseDate(selectedDate),
                "scheduleto": parseDate(selectedDate),
            });
        }
    }, [selectedDate]);

    // Get schedules for the current month
    const { data: monthData, isLoading: monthLoading } = useGetAllRepaymentSchedulesApi(
        {
            page,
            pageSize: 400,
            search: globalSearch,
            ...monthFilterBy,
            "schedulefrom": parseDate(startOfMonth(currentDate)),
            "scheduleto": parseDate(endOfMonth(currentDate))

        }
    );

    // Get schedules for selected day (when clicked)
    const { data: dayData, isLoading: dayLoading } = useGetAllRepaymentSchedulesApi(
        {
            page,
            pageSize: 400,
            sortDescending: true,
            ...filterBy
        }, { enabled: !!selectedDate, staleTime: 0, gcTime: 0 }
    );

    const monthSchedules = monthData?.data || [];
    const selectedDaySchedules = dayData?.data || [];


    // Group schedules by date for month view
    const schedulesByDate = useMemo(() => {
        const grouped: Record<string, any[]> = {};

        monthSchedules.forEach((schedule) => {
            if (!schedule.scheduleDate) return;

            const date = parseDate(new Date(schedule.scheduleDate));
            console.log({ date })
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(schedule);
        });

        return grouped;
    }, [monthSchedules]);

    // Get month view days
    const monthDays = useMemo(() => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(currentDate);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        return eachDayOfInterval({ start: startDate, end: endDate });
    }, [currentDate]);

    // Handle day click
    const handleDayClick = (day: Date) => {
        setSelectedDate(day);
        setFilterBy({ ...filterBy, "schedulefrom": format(day, "yyyy-MM-dd"), "scheduleto": format(day, "yyyy-MM-dd") });

        const dateKey = format(day, 'yyyy-MM-dd');
        const daySchedules = schedulesByDate[dateKey] || [];

        if (onDayClick) {
            onDayClick(day, daySchedules);
        }
    };

    // Handle month click (when switching months)
    const handleMonthClick = (date: Date) => {
        setCurrentDate(date);
        setSelectedDate(startOfMonth(date));
    };

    // Navigation
    const prevMonth = () => {
        const newDate = subMonths(currentDate, 1);
        setCurrentDate(newDate);
        setSelectedDate(startOfMonth(newDate))
        handleMonthClick(newDate);
    };

    const nextMonth = () => {
        const newDate = addMonths(currentDate, 1);
        setCurrentDate(newDate);
        setSelectedDate(startOfMonth(newDate))
        handleMonthClick(newDate);
    };

    const goToToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
    };

    // Weekday headers
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];


    console.log({ "selectedDate": parseDate(selectedDate!) })
    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-6">
            {/* Header with Filters */}
            <div className="mb-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                        Repayment Schedule Calendar
                    </h1>

                    <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto items-end">
                        {/* Search Input */}
                        {/* <div className="relative flex-1 md:flex-none">
                            <input
                                type="text"
                                placeholder="Search loan applications..."
                                value={globalSearch}
                                onChange={(e) => setGlobalSearch(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            {globalSearch && (
                                <button
                                    onClick={() => setGlobalSearch('')}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                >
                                    ✕
                                </button>
                            )}
                        </div> */}

                        <CustomSelect data={channelOptions} label={'Filter by Channel'} onChange={(value) => {
                            monthSetFilterBy({ ...monthFilterBy, "channelId": value as string })
                            setFilterBy({ ...filterBy, "channelId": value as string })
                        }}
                            selectProp={
                                {
                                    isClearable: true
                                }
                            }
                        />

                        <Button
                            onClick={goToToday}
                        >
                            Today
                        </Button>
                    </div>
                </div>

                {/* Month Navigation */}
                <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-xl shadow">
                    <button
                        onClick={prevMonth}
                        className="p-3 rounded-full hover:bg-gray-100 transition-colors flex items-center gap-2"
                        aria-label="Previous month"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span className="hidden md:inline">Previous Month</span>
                    </button>

                    <div className="text-center">
                        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
                            {formatDate(currentDate)}
                        </h2>
                        <p className="text-sm text-gray-600 mt-1">
                            {monthSchedules.length} scheduled repayments this month
                        </p>
                    </div>

                    <button
                        onClick={nextMonth}
                        className="p-3 rounded-full hover:bg-gray-100 transition-colors flex items-center gap-2"
                        aria-label="Next month"
                    >
                        <span className="hidden md:inline">Next Month</span>
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Calendar Grid */}
                <div className="lg:w-2/3 bg-white rounded-xl shadow-lg p-4">
                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 gap-2 mb-4">
                        {weekdays.map((day) => (
                            <div
                                key={day}
                                className="text-center font-semibold text-gray-600 py-2"
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Loading State */}
                    {monthLoading ? (
                        <div className="flex justify-center items-center h-96">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        /* Calendar Days */
                        <div className="grid grid-cols-7 gap-2">
                            {monthDays.map((day: any, index: number) => {
                                const dateKey = format(day, 'yyyy-MM-dd');
                                const daySchedules = schedulesByDate[dateKey] || [];
                                const isCurrentMonth = isSameMonth(day, currentDate);
                                const isToday = isSameDay(day, new Date());
                                const isSelected = selectedDate && isSameDay(day, selectedDate);

                                return (
                                    <button
                                        key={index}
                                        onClick={() => handleDayClick(day)}
                                        className={`
                      min-h-24 md:min-h-32 p-2 rounded-lg border transition-all
                      ${!isCurrentMonth ? 'bg-gray-50 text-gray-400' : 'hover:bg-gray-50 hover:shadow'}
                      ${isToday ? 'border-blue-500 border-2 bg-blue-50' : 'border-gray-200'}
                      ${isSelected ? 'bg-blue-300 border-blue-400 shadow-md' : ''}
                      flex flex-col items-start relative
                      ${daySchedules.length > 0 ? 'cursor-pointer' : 'cursor-default'}
                    `}
                                        disabled={!isCurrentMonth}
                                    >
                                        {/* Date Number */}
                                        <div className="flex justify-between w-full mb-1">
                                            <span className={`
                        font-semibold text-lg
                        ${!isCurrentMonth ? 'text-gray-400' : 'text-gray-800'}
                        ${isToday ? 'text-blue-700 font-bold' : ''}
                        ${isSelected ? 'text-blue-800 font-bold' : ''}
                      `}>
                                                {format(day, 'd')}
                                                {isToday && (
                                                    <span className="ml-1 text-xs font-normal text-blue-600">
                                                        (Today)
                                                    </span>
                                                )}
                                            </span>

                                            {/* Schedule Count Badge */}
                                            {daySchedules.length > 0 && (
                                                <span className={`
                          text-xs rounded-full px-2 py-0.5 font-semibold
                          ${daySchedules.some(s => s.paymentId)
                                                        ? 'bg-green-500 text-white'
                                                        : 'bg-red-500 text-white'}
                        `}>
                                                    {daySchedules.length}
                                                </span>
                                            )}
                                        </div>

                                        {/* Loan Application IDs */}
                                        <div className="flex-grow overflow-y-auto w-full space-y-1">
                                            {daySchedules.slice(0, 3).map((schedule) => (
                                                <div
                                                    key={schedule.id}
                                                    className={`text-xs p-1 rounded truncate ${schedule.paymentId
                                                        ? 'bg-green-100 text-green-800 border border-green-200'
                                                        : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                                                        }`}
                                                    title={`Rewuest ID: ${schedule.loanApplicationId} - ${schedule.paymentId ? 'Paid' : 'Pending'
                                                        }`}
                                                >
                                                    <div className="flex justify-between">
                                                        <span>#{schedule.loanApplicationId}</span>
                                                        <span className="text-xs opacity-75">
                                                            {schedule.paymentId ? '✓' : '...'}
                                                        </span>
                                                    </div>
                                                    {schedule.loanApplication && (
                                                        <div className="text-xs opacity-75 truncate">
                                                            ${schedule.loanApplication.approvedAmount?.toLocaleString()}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                            {daySchedules.length > 3 && (
                                                <div className="text-xs text-gray-500 italic text-center border-t border-gray-200 pt-1">
                                                    +{daySchedules.length - 3} more
                                                </div>
                                            )}
                                        </div>

                                        {/* Day loading indicator */}
                                        {isSelected && dayLoading && (
                                            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Selected Day Details Panel */}
                <div className="lg:w-1/3 bg-white rounded-xl shadow-lg p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800">
                            {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
                        </h3>
                        <span className="text-sm text-gray-500">
                            {format(selectedDate || new Date(), 'EEEE')}
                        </span>
                    </div>

                    {dayLoading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : selectedDaySchedules.length === 0 ? (
                        <div className="text-gray-500 italic text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                            No loan repayments scheduled for this day
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="font-semibold text-gray-700">
                                    Scheduled Repayments ({selectedDaySchedules.length})
                                </h4>
                                <div className="flex gap-2">
                                    <span className={`px-2 py-1 text-xs rounded-full ${selectedDaySchedules.some(s => s.paymentId)
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {selectedDaySchedules.filter(s => s.isPaid).length} Paid
                                    </span>
                                    <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                        {selectedDaySchedules.filter(s => !s.isPaid).length} Pending
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                                {selectedDaySchedules.map((schedule) => (
                                    <div
                                        key={schedule.id}
                                        className="p-4 border border-gray-200 rounded-lg hover:shadow transition-shadow bg-white"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h5 className="font-bold text-gray-800 flex items-center gap-2">
                                                    <div className=' flex items-center gap-6'>

                                                        <Link href={`/facility-requests/${schedule.loanApplicationId}`}>
                                                            Facility Request #{schedule.loanApplicationId}
                                                        </Link>
                                                        <Link href={`/repayments/${schedule.loanApplicationId}`} className='text-gray-500'>
                                                            Schedule #{schedule.id}
                                                        </Link>
                                                    </div>
                                                    {schedule.isPaid && (
                                                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                                                            Paid
                                                        </span>
                                                    )}
                                                </h5>
                                                {schedule.loanApplication && (
                                                    <>
                                                        <p className="text-sm text-gray-600">
                                                            App: {schedule.loanApplication.applicationNumber}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Status: {schedule.loanApplication.status}
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="text-gray-500 block">Amount:</span>
                                                <span className="font-medium text-lg">
                                                    {formatCurrency(schedule?.amount) || 'N/A'}
                                                </span>
                                            </div>
                                        </div>

                                        {schedule.payment && (
                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                <p className="text-sm text-gray-600">
                                                    <span className="font-medium">Payment Ref:</span>{' '}
                                                    {schedule.payment.paymentReference || 'N/A'}
                                                </p>
                                                {schedule.payment.amount && (
                                                    <p className="text-sm text-gray-600">
                                                        <span className="font-medium">Paid:</span>{' '}
                                                        ${formatCurrency(schedule.payment.amount)}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <div className="mt-3 text-xs text-gray-500">
                                            Created: {formatDate(schedule.createdAt)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Footer */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl shadow">
                    <h4 className="text-sm text-gray-500 mb-1">This Month</h4>
                    <p className="text-2xl font-bold text-gray-800">{monthSchedules.length}</p>
                    <p className="text-sm text-gray-600">Scheduled Repayments</p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow">
                    <h4 className="text-sm text-gray-500 mb-1">Today</h4>
                    <p className="text-2xl font-bold text-gray-800">
                        {schedulesByDate[parseDate(new Date())]?.length || 0}
                    </p>
                    <p className="text-sm text-gray-600">Due Today</p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow">
                    <h4 className="text-sm text-gray-500 mb-1">Paid</h4>
                    <p className="text-2xl font-bold text-green-600">
                        {monthSchedules.filter(s => s.isPaid).length}
                    </p>
                    <p className="text-sm text-gray-600">This Month</p>
                </div>

                <div className="bg-white p-4 rounded-xl shadow">
                    <h4 className="text-sm text-gray-500 mb-1">Pending</h4>
                    <p className="text-2xl font-bold text-yellow-600">
                        {monthSchedules.filter(s => !s.isPaid).length}
                    </p>
                    <p className="text-sm text-gray-600">This Month</p>
                </div>
            </div>
        </div>
    );
};

export default FullScreenCalendar;
