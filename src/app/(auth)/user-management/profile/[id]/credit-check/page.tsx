import { CreditCheckFlow } from "./components/credit-check/credit-check-flow";


export const metadata = {
    title: 'Credit Check Verification',
    description: 'Complete your credit check verification process',
};

export default function Home() {
    return (
        <main className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 py-8 px-4 sm:py-12">
            <div className="w-full max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center">
                    <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2">
                        Credit Check Verification
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Complete a quick verification process to proceed with your application
                    </p>
                </div>

                {/* Credit Check Flow */}
                <CreditCheckFlow />

                {/* Footer Info */}
                <div className="mt-8 text-center text-sm text-slate-500">
                    <p>
                        Your information is secure and encrypted. We never share your data with third parties.
                    </p>
                </div>
            </div>
        </main>
    );
}
