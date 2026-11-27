"use client";

export const Sidebar = () => {
    return (
        <div className="hidden md:flex flex-col justify-center px-8 rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 border border-gray-200 shadow-lg">
            <div className="flex items-center gap-4 mb-4">
                <img src="/logo/altbank-optimized.png" alt="logo" className="w-16 h-16 object-contain rounded-md" />
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900">AltSupa</h2>
                    <p className="text-xs text-gray-600">A product of the Alternative Bank</p>
                </div>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-gray-700">
                <li>• Create a strong, secure password</li>
                <li>• Enhanced account protection</li>
                <li>• Secure password encryption</li>
                <li>• Immediate account access</li>
            </ul>

            <p className="mt-6 text-sm text-gray-600">Need help? <a href="#" className="text-amber-600 hover:text-amber-700">Contact IT Support</a></p>
        </div>
    );
};