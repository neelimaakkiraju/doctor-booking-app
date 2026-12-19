import { Info } from "lucide-react";

export default function SampleDataNotice({ what }: { what: string }) {
  return (
    <p className="flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-900">
      <Info className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
      <span>
        {what} on this page are <strong>sample data</strong> for demonstration. No real patient information is stored or shown.
      </span>
    </p>
  );
}
