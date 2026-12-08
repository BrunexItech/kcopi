import Icon from "@/components/Icon";

export type Status = { type: "success" | "error"; text: string } | null;

export function extractDetail(err: unknown, fallback: string): string {
  if (err instanceof Error) {
    const match = err.message.match(/"detail":"([^"]+)"/);
    if (match) return match[1];
  }
  return fallback;
}

export default function StatusBanner({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <div
      className={`mt-5 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${
        status.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"
      }`}
    >
      {status.type === "success" ? (
        <Icon name="check" className="h-5 w-5 flex-shrink-0" />
      ) : (
        <span className="flex-shrink-0 text-base leading-none">⚠</span>
      )}
      <span>{status.text}</span>
    </div>
  );
}
