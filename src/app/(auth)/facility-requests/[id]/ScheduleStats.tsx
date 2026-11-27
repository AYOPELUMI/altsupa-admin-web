import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Layers,
    CalendarCheck,
    TrendingUp,
    CheckCircle2,
    Clock,
    Archive
} from 'lucide-react';
import { ScheduleGroup } from '../../repayments/api/get-loan-application-repayment-schedules';
import { formatCurrency } from '@/lib/utils';
import { TbCurrencyNaira } from "react-icons/tb";


interface ScheduleStatsProps {
    groups: ScheduleGroup[];
    totalGroups: number;
    totalSchedules: number;
}



export const ScheduleStats = ({ groups, totalGroups, totalSchedules }: ScheduleStatsProps) => {
    const activeGroups = groups.filter(g => !g.isArchived && !g.isOriginal);
    const archivedGroups = groups.filter(g => g.isArchived);
    const originalGroup = groups.find(g => g.isOriginal);

    const allSchedules = groups.flatMap(g => g.repaymentSchedules);
    const paidSchedules = allSchedules.filter(s => s.isPaid || s.isManualPaid);
    const pendingSchedules = allSchedules.filter(s => !s.isPaid && !s.isManualPaid);

    const totalAmount = groups[0]?.amount || 0; // Assuming all groups have the same amount, otherwise sum them up
    const totalPaid = paidSchedules.reduce((sum, s) => sum + s.amount, 0);
    const totalPending = pendingSchedules.reduce((sum, s) => sum + s.amount, 0);

    const currentActiveGroup = activeGroups[0];
    const currentProgress = currentActiveGroup
        ? (currentActiveGroup.repaymentSchedules.filter(s => s.isPaid || s.isManualPaid).length /
            currentActiveGroup.repaymentSchedules.length) * 100
        : 0;

    const stats = [
        {
            title: 'Total Schedule Groups',
            value: totalGroups,
            subtitle: `${activeGroups.length} active, ${archivedGroups.length} archived`,
            icon: Layers,
            iconBg: 'bg-primary/10',
            iconColor: 'text-primary',
        },
        {
            title: 'Total Schedules',
            value: totalSchedules,
            subtitle: `${paidSchedules.length} paid, ${pendingSchedules.length} pending`,
            icon: CalendarCheck,
            iconBg: 'bg-blue-500/10',
            iconColor: 'text-blue-600',
        },
        {
            title: 'Total Amount',
            value: formatCurrency(totalAmount),
            subtitle: `${formatCurrency(totalPaid)} collected`,
            icon: TbCurrencyNaira,
            iconBg: 'bg-emerald-500/10',
            iconColor: 'text-emerald-600',
        },
        {
            title: 'Current Progress',
            value: `${currentProgress.toFixed(1)}%`,
            subtitle: currentActiveGroup ? `${currentActiveGroup.repaymentSchedules.length} schedules` : 'No active group',
            icon: TrendingUp,
            iconBg: 'bg-amber-500/10',
            iconColor: 'text-amber-600',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
                <Card key={stat.title} className="relative overflow-hidden">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-lg ${stat.iconBg}`}>
                                <stat.icon className={`w-4 h-4 ${stat.iconColor}`} />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                        <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
};

export const QuickStatsBar = ({ groups }: { groups: ScheduleGroup[] }) => {
    const activeGroup = groups.find(g => !g.isArchived && !g.isOriginal);
    const archivedCount = groups.filter(g => g.isArchived).length;
    const hasOriginal = groups.some(g => g.isOriginal);

    return (
        <div className="flex flex-wrap gap-3 text-sm">
            {activeGroup && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Active Schedule</span>
                </div>
            )}
            {hasOriginal && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Original Preserved</span>
                </div>
            )}
            {archivedCount > 0 && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted text-muted-foreground border">
                    <Archive className="w-3.5 h-3.5" />
                    <span>{archivedCount} Archived</span>
                </div>
            )}
        </div>
    );
};
