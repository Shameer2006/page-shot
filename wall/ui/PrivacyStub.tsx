import React, {useState} from 'react';
import {ArrowLeft, Trash2} from 'lucide-react';
import {deleteAllMyWallData} from '../api';

export const PrivacyStub: React.FC<{onClose: () => void}> = ({onClose}) => {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleDeleteAll = async () => {
    setBusy(true);
    try {
      await deleteAllMyWallData();
      setStatus('All of your Last Bench Wall cards, photos, and reactions have been deleted.');
    } catch {
      setStatus("Couldn't delete your data right now. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#C8965A] p-4 overflow-y-auto font-notebook text-[#1E293B]">
      <div className="w-full max-w-lg rounded-2xl bg-[#FDF8EC] border-[3px] border-[#2B2B2B] shadow-[6px_6px_0px_#2B2B2B] p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between border-b-2 border-dashed border-[#2B2B2B]/25 pb-2">
          <h1 className="font-stamp text-3xl font-bold">Last Bench Wall — Privacy</h1>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 rounded-xl bg-white border-2 border-[#2B2B2B] font-bold inline-flex items-center gap-1 cursor-pointer">
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>

        <ul className="list-disc pl-5 space-y-2 text-sm font-semibold text-[#334155]">
          <li>No real names, school names, phone numbers, or locations are collected or shown.</li>
          <li>When Sketch Filter is on, your original unfiltered photo is never uploaded.</li>
          <li>Photos are resized on your device and re-encoded to JPEG to strip EXIF metadata (including GPS).</li>
          <li>Cards are stored in a private bucket and automatically deleted after 7 days.</li>
          <li>Players under 13 are view-only and cannot post cards or photos.</li>
          <li>All captions and remarks use friendly presets — no free-text comments or chat.</li>
        </ul>

        <div className="rounded-xl bg-[#FEE2E2]/70 border-2 border-[#DC2626] p-3 flex flex-col gap-2">
          <p className="text-xs font-bold text-[#991B1B]">
            Want to remove everything you posted? This deletes all your cards, photos, and reactions immediately.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={handleDeleteAll}
            className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
            <Trash2 size={16} />
            <span>{busy ? 'Deleting...' : 'Delete all my wall data'}</span>
          </button>
          {status && (
            <p className="text-xs font-bold text-[#1E293B] text-center">{status}</p>
          )}
        </div>
      </div>
    </div>
  );
};
