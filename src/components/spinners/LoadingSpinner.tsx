import React from "react";

export const LoadingSpinner: React.FC = () => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
            {/* container for the three spinning rings */}
            <div className="relative w-32 h-32 flex items-center justify-center">
                {/* outermost ring - slowest, clockwise */}
                <div
                    className="absolute w-28 h-28 border-4 border-t-transparent border-l-transparent border-r-transparent border-b-4 border-b-blue-500 rounded-full animate-spin-slow"
                    style={{ animationDuration: "2.5s", animationDirection: "normal" }}
                />

                {/* middle ring - medium pace, counter-clockwise */}
                <div
                    className="absolute w-20 h-20 border-4 border-t-transparent border-r-transparent border-b-transparent border-l-4 border-l-green-500 rounded-full animate-spin-medium"
                    style={{ animationDuration: "1.5s", animationDirection: "reverse" }}
                />

                {/* innermost ring - fastest, clockwise */}
                <div
                    className="absolute w-12 h-12 border-4 border-t-transparent border-b-transparent border-l-transparent border-r-4 border-r-purple-500 rounded-full animate-spin-fast"
                    style={{ animationDuration: "0.8s", animationDirection: "normal" }}
                />
            </div>
        </div>
    );
};