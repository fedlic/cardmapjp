import SectionHeading, { CARD_CLASS } from './SectionHeading';

interface AISummaryProps {
  summary: string | null;
  tips: string | null;
}

export default function AISummary({ summary, tips }: AISummaryProps) {
  if (!summary && !tips) return null;

  return (
    <section aria-labelledby="shop-about-heading">
      <SectionHeading id="shop-about-heading" title="お店の特徴" label="ABOUT" />
      <div className="space-y-3">
        {summary && (
          <div className={`${CARD_CLASS} p-5`}>
            <p className="mb-2 inline-block rounded-full bg-[#FFF3D1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#8A6100]">
              AI Summary
            </p>
            <p className="text-[14px] italic leading-relaxed text-[#3D3D48]">{summary}</p>
          </div>
        )}

        {tips && (
          <div className="rounded-[24px] bg-[#FFF3D1]/60 border border-[#F5E3B0] p-5">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#8A6100]">Visitor Tips</p>
            <div className="whitespace-pre-line text-[14px] leading-relaxed text-[#3D3D48]">{tips}</div>
          </div>
        )}
      </div>
    </section>
  );
}
