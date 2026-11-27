import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import ReviewQueueTable from "./components/ReviewQueueTable";

export default function ManualStatementReviewPage() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manual Statement Review Queue</h1>
          <p className="text-gray-600">
            Pending manual statement uploads waiting for admin review.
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
        <ReviewQueueTable />
      </div>
    </div>
  );
}
