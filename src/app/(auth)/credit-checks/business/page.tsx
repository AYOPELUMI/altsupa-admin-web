import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import BusinessReviewQueue from "./components/BusinessReviewQueue";

export default function BusinessCreditCheckReviewPage() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Business Credit Check Review</h1>
          <p className="text-gray-600">
            Review business credit checks before they proceed to statement
            analysis.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/credit-checks">
            <ArrowLeftIcon />
            Back to Credit Checks
          </Link>
        </Button>
      </div>

      <div className="rounded bg-white p-4 shadow">
        <BusinessReviewQueue />
      </div>
    </div>
  );
}
