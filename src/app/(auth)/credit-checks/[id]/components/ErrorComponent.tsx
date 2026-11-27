import { Button } from "@/components/ui/button";
import { XCircleIcon } from "lucide-react";

interface ErrorDisplayProps {
    message: string;
    onRetry?: () => void;
}

export default function ErrorDisplay({ message, onRetry }: ErrorDisplayProps) {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <XCircleIcon className="h-8 w-8 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Something went wrong
                </h2>
                <p className="text-gray-600 mb-8">{message}</p>
                <div className=" flex gap-4">
                    <Button
                        onClick={() => window.history.back()}
                        variant={"outline"}
                        className="w-full"
                    >
                        Go Back
                    </Button>
                    {onRetry && (
                        <Button
                            onClick={onRetry}
                            className="w-full"

                        >
                            Try Again
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}