import React, {useEffect, useState} from 'react';
import {renderReportCardCanvas, WallCardData} from '../card-canvas';

interface ReportCardImageProps {
  card: WallCardData;
  photoUrl?: string | null;
  captionPreset?: number;
  className?: string;
  alt: string;
}

/**
 * Renders the EXACT 600x840 Report Card canvas used in the Step 4 preview
 * so cards on Last Bench Wall look 100% identical before and after approval.
 */
export const ReportCardImage: React.FC<ReportCardImageProps> = ({
  card,
  photoUrl,
  captionPreset,
  className = '',
  alt,
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const enriched: WallCardData = {
      ...card,
      caption_preset:
        typeof captionPreset === 'number' ? captionPreset : card.caption_preset,
    };
    renderReportCardCanvas(enriched, photoUrl)
      .then((canvas) => {
        if (alive) setDataUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        // Keep placeholder if canvas rendering fails
      });
    return () => {
      alive = false;
    };
  }, [
    card.nickname,
    card.ink,
    card.roll_no,
    card.result,
    card.pages_flipped,
    card.bullets_fired,
    card.best_streak,
    card.weapon,
    card.grade,
    card.remark_id,
    card.rank,
    card.is_weekly_topper,
    captionPreset,
    photoUrl,
  ]);

  if (!dataUrl) {
    return (
      <div
        className={`aspect-[600/840] w-full bg-[#FDF8EC] border-2 border-[#2B2B2B]/30 rounded-lg animate-pulse flex items-center justify-center text-xs font-bold text-[#64748B] ${className}`}>
        Drawing card...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      loading="lazy"
      width={600}
      height={840}
      className={`aspect-[600/840] w-full h-auto block rounded-lg ${className}`}
    />
  );
};
