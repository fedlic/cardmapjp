import SectionHeading, { CARD_CLASS } from './SectionHeading';

interface AISummaryProps {
  summary: string | null;
  tips: string | null;
}

// Visitor Tips内のURL（道案内動画など）をクリックできるリンクにする。
// テキストはReactの通常描画のままなので、HTMLとして解釈されることはない。
function renderTipsWithLinks(tips: string) {
  return tips.split(/(https?:\/\/[^\s]+)/g).map((part, i) => {
    if (!/^https?:\/\//.test(part)) return part;
    const trailing = part.match(/[。、）)\]}>]+$/)?.[0] ?? '';
    const url = trailing ? part.slice(0, -trailing.length) : part;
    return (
      <span key={i}>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-semibold text-[#8A6100] underline decoration-[#D9A400]/60 underline-offset-2 hover:decoration-[#D9A400]"
        >
          {url}
        </a>
        {trailing}
      </span>
    );
  });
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
            <div className="whitespace-pre-line text-[14px] leading-relaxed text-[#3D3D48]">{renderTipsWithLinks(tips)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
