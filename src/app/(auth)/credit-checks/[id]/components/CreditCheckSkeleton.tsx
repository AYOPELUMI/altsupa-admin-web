export default function CreditCheckSkeleton() {
    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header Skeleton */}
                <div className="mb-8 space-y-4">
                    <div className="h-10 w-24 bg-gray-300 rounded animate-pulse"></div>
                    <div className="flex items-center justify-between">
                        <div className="space-y-2">
                            <div className="h-8 w-64 bg-gray-300 rounded animate-pulse"></div>
                            <div className="h-4 w-48 bg-gray-300 rounded animate-pulse"></div>
                        </div>
                        <div className="h-8 w-24 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                </div>

                {/* Content Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-1 space-y-6">
                        {[1, 2].map((i) => (
                            <div key={i} className="bg-white rounded-xl shadow p-6">
                                <div className="space-y-4">
                                    <div className="h-6 w-32 bg-gray-300 rounded animate-pulse"></div>
                                    <div className="space-y-3">
                                        {[1, 2, 3].map((j) => (
                                            <div key={j} className="space-y-2">
                                                <div className="h-3 w-24 bg-gray-300 rounded animate-pulse"></div>
                                                <div className="h-4 w-full bg-gray-300 rounded animate-pulse"></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Score Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {[1, 2].map((i) => (
                                <div key={i} className="bg-white rounded-xl shadow p-6">
                                    <div className="h-6 w-32 bg-gray-300 rounded animate-pulse mb-6"></div>
                                    <div className="space-y-4">
                                        <div className="h-12 w-24 bg-gray-300 rounded animate-pulse"></div>
                                        <div className="h-32 w-32 bg-gray-300 rounded-full animate-pulse mx-auto"></div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Status Card */}
                        <div className="bg-white rounded-xl shadow p-6">
                            <div className="h-6 w-32 bg-gray-300 rounded animate-pulse mb-6"></div>
                            <div className="space-y-4">
                                <div className="h-16 bg-gray-300 rounded animate-pulse"></div>
                                <div className="h-20 bg-gray-300 rounded animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}