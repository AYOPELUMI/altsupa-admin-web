import ReviewQueueTable from "@/app/(auth)/credit-checks/manual-statements/components/ReviewQueueTable";

export default async function ChannelManualStatementReviewPage({
  params,
}: {
  params: Promise<{ channelId: string }>;
}) {
  const { channelId } = await params;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Channel Manual Statement Review Queue</h1>
        <p className="text-gray-600">
          Pending manual statement uploads for channel <strong>{channelId}</strong>.
        </p>
      </div>

      <div className="bg-white rounded shadow p-4">
        <ReviewQueueTable channelId={channelId} />
      </div>
    </div>
  );
}
