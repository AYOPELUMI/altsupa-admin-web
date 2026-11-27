'use client';

import { useState, useEffect } from 'react';
import {
	Bar,
	Pie,
	Doughnut
} from 'react-chartjs-2';
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	BarElement,
	Title,
	Tooltip,
	Legend,
	ArcElement
} from 'chart.js';
import {
	Users,
	User,
	Shield,
	Award,
	CheckCircle,
	AlertTriangle,
	Clock,
	TrendingUp,
	BarChart3,
	PieChart,
	Activity,
	UserCheck,
	UserCog,
	UserPlus,
	UserMinus
} from 'lucide-react';
import { useGetDashboardStatssApi } from './api/get-dashboard-stats';

ChartJS.register(
	CategoryScale,
	LinearScale,
	BarElement,
	Title,
	Tooltip,
	Legend,
	ArcElement
);

type RoleDistribution = {
	roleId: number;
	roleName: string;
	description: string | null;
	userCount: number;
};

type DashboardStats = {
	totalUsers: number;
	totalSystemUsers: number;
	totalAppUsers: number;
	roleDistribution: RoleDistribution[];
};

export default function FacilityManagementDashboard() {
	const { data: stats, isLoading } = useGetDashboardStatssApi();
	const [activeView, setActiveView] = useState<'overview' | 'system' | 'app'>('overview');

	// Format numbers with K/M suffix
	const formatNumber = (num: number) => {
		if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
		if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
		return num.toString();
	};

	// Calculate role distribution for active roles only
	const activeRoles = stats?.roleDistribution.filter(role => role.userCount > 0) || [];

	// Prepare role distribution data for pie chart
	const roleDistributionData = {
		labels: activeRoles.map(role => role.roleName),
		datasets: [{
			data: activeRoles.map(role => role.userCount),
			backgroundColor: [
				'#3b82f6', // Blue
				'#10b981', // Green
				'#8b5cf6', // Purple
				'#f59e0b', // Amber
				'#ef4444', // Red
				'#06b6d4', // Cyan
				'#6366f1', // Indigo
			],
			borderWidth: 2,
			borderColor: '#ffffff',
			hoverOffset: 15
		}]
	};

	// Prepare user type distribution data
	const userTypeData = {
		labels: ['System Users', 'App Users'],
		datasets: [{
			data: [stats?.totalSystemUsers || 0, stats?.totalAppUsers || 0],
			backgroundColor: ['#3b82f6', '#10b981'],
			borderWidth: 2,
			borderColor: '#ffffff'
		}]
	};

	// Prepare role bar chart data
	const roleBarChartData = {
		labels: activeRoles.map(role => role.roleName),
		datasets: [{
			label: 'Users per Role',
			data: activeRoles.map(role => role.userCount),
			backgroundColor: '#8b5cf6',
			borderColor: '#7c3aed',
			borderWidth: 2,
			borderRadius: 6,
		}]
	};

	// Summary cards data
	const summaryCards = [
		{
			label: 'Total Users',
			value: stats?.totalUsers || 0,
			icon: Users,
			color: 'bg-blue-500',
			description: 'All platform users'
		},
		{
			label: 'System Users',
			value: stats?.totalSystemUsers || 0,
			icon: UserCog,
			color: 'bg-green-500',
			description: 'Admin & management users'
		},
		{
			label: 'App Users',
			value: stats?.totalAppUsers || 0,
			icon: UserCheck,
			color: 'bg-purple-500',
			description: 'Mobile/Web app users'
		},
		{
			label: 'Active Roles',
			value: activeRoles.length,
			icon: Shield,
			color: 'bg-amber-500',
			description: 'Roles with assigned users'
		}
	];

	// Top roles by user count
	const topRoles = [...(stats?.roleDistribution || [])]
		.sort((a, b) => b.userCount - a.userCount)
		.slice(0, 5);

	if (isLoading) {
		return (
			<main className="min-h-screen p-6 bg-gray-50">
				<div className="max-w-7xl mx-auto">
					<div className="animate-pulse">
						<div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
							{[1, 2, 3, 4].map(i => (
								<div key={i} className="bg-white p-6 rounded-xl shadow-sm">
									<div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
									<div className="h-8 bg-gray-200 rounded w-3/4"></div>
								</div>
							))}
						</div>
					</div>
				</div>
			</main>
		);
	}

	return (
		<main className="min-h-screen p-6 bg-gray-50">
			<div className="max-w-7xl mx-auto space-y-8">
				{/* Header */}
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold text-gray-900">Facility Management Dashboard</h1>
						<p className="text-gray-600 mt-1">User management and role distribution overview</p>
					</div>
					<div className="flex items-center gap-2 text-sm text-gray-500">
						<Activity className="w-4 h-4" />
						<span>Last updated: Just now</span>
					</div>
				</div>



				{/* KPI Cards */}
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
					{summaryCards.map((card) => {
						const IconComponent = card.icon;
						return (
							<div key={card.label} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transform hover:-translate-y-1 transition-all duration-200 border border-gray-100">
								<div className="flex items-center justify-between mb-4">
									<div className={`p-3 rounded-lg ${card.color} bg-opacity-10`}>
										<IconComponent className={`w-6 h-6 ${card.color.replace('bg-', 'text-')}`} />
									</div>
									<span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-800">
										{card.description}
									</span>
								</div>
								<div className="text-sm text-gray-500 mb-1">{card.label}</div>
								<div className="text-2xl font-bold text-gray-900">
									{formatNumber(card.value)}
								</div>
							</div>
						);
					})}
				</div>

				{/* Charts Row */}
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{/* Role Distribution Pie Chart */}
					<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
						<div className="flex items-center justify-between mb-6">
							<h2 className="text-lg font-semibold text-gray-900">Role Distribution</h2>
							<PieChart className="w-5 h-5 text-purple-500" />
						</div>
						<div className="h-80">
							<Pie
								data={roleDistributionData}
								options={{
									responsive: true,
									maintainAspectRatio: false,
									plugins: {
										legend: {
											position: 'right',
											labels: {
												usePointStyle: true,
												padding: 15,
												font: {
													size: 11
												}
											}
										},
										tooltip: {
											callbacks: {
												label: (context) => {
													const label = context.label || '';
													const value = context.parsed;
													const total = context.dataset.data.reduce((a, b) => a + b, 0);
													const percentage = Math.round((value / total) * 100);
													return `${label}: ${value} users (${percentage}%)`;
												}
											}
										}
									}
								}}
							/>
						</div>
					</div>

					{/* User Type Distribution */}
					<div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
						<div className="flex items-center justify-between mb-6">
							<h2 className="text-lg font-semibold text-gray-900">User Type Distribution</h2>
							<BarChart3 className="w-5 h-5 text-blue-500" />
						</div>
						<div className="h-80">
							<Doughnut
								data={userTypeData}
								options={{
									responsive: true,
									maintainAspectRatio: false,
									plugins: {
										legend: {
											position: 'bottom',
											labels: {
												usePointStyle: true,
												padding: 15
											}
										},
										tooltip: {
											callbacks: {
												label: (context) => {
													const label = context.label || '';
													const value = context.parsed;
													const total = context.dataset.data.reduce((a, b) => a + b, 0);
													const percentage = Math.round((value / total) * 100);
													return `${label}: ${value} users (${percentage}%)`;
												}
											}
										}
									},
									cutout: '70%'
								}}
							/>
						</div>
					</div>
				</div>

				{/* Summary Stats */}
				<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
					<div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-blue-100 rounded-lg">
								<UserPlus className="w-5 h-5 text-blue-600" />
							</div>
							<h3 className="font-semibold text-gray-900">System Users</h3>
						</div>
						<p className="text-sm text-gray-600">
							Administrators and internal users who manage the platform. Includes roles like SuperAdmin, Admin, and Managerial Directors.
						</p>
					</div>

					<div className="bg-green-50 p-6 rounded-xl border border-green-200">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-green-100 rounded-lg">
								<UserCheck className="w-5 h-5 text-green-600" />
							</div>
							<h3 className="font-semibold text-gray-900">App Users</h3>
						</div>
						<p className="text-sm text-gray-600">
							External users including customers and vendors who interact through mobile/web applications. Primarily consists of Users and Vendors.
						</p>
					</div>

					<div className="bg-purple-50 p-6 rounded-xl border border-purple-200">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-purple-100 rounded-lg">
								<UserCog className="w-5 h-5 text-purple-600" />
							</div>
							<h3 className="font-semibold text-gray-900">Role Insights</h3>
						</div>
						<p className="text-sm text-gray-600">
							The platform uses a hierarchical role system with 5 active roles. User and Vendor roles comprise the majority (66 users combined).
						</p>
					</div>
				</div>
			</div>
		</main>
	);
}