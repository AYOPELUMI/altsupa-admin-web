"use client"

import RecurrenceRuleForm from "./RruleComponent"

export default function Home() {


    return (
        <main className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <div className="mb-8 text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">
                        Recurrence Rule Generator
                    </h1>
                    <p className="text-gray-600">
                        Create recurrence rules for events, meetings, or any repeating schedule
                    </p>
                </div>

                <RecurrenceRuleForm  />

                <div className="mt-8 max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">
                        How to Use
                    </h2>
                    <ul className="space-y-2 text-gray-600 list-disc pl-5">
                        <li>Select your start date</li>
                        <li>Choose the frequency (daily, weekly, monthly, yearly)</li>
                        <li>Set the interval (repeat every X days/weeks/months/years)</li>
                        <li>For weekly frequency, select specific days of the week</li>
                        <li>Choose either number of occurrences or an end date</li>
                        <li>The recurrence rule will be generated automatically</li>
                        <li>Use the generated rule string in your database or application</li>
                    </ul>
                </div>
            </div>
        </main>
    );
}