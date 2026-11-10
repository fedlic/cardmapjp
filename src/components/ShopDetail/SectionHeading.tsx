interface SectionHeadingProps {
  title: string;
  label: string;
  id?: string;
}

/** Section title (20px / 800) with a small uppercase English label, matching the top page. */
export default function SectionHeading({ title, label, id }: SectionHeadingProps) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-[20px] font-extrabold tracking-tight text-[#101014]">
        {title}
      </h2>
      <span className="shrink-0 text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC]">{label}</span>
    </div>
  );
}

/** Shared card surface: white, 24px radius, soft shadow. */
export const CARD_CLASS =
  'rounded-[24px] border border-[#EEEEE8] bg-white shadow-[0_4px_16px_rgba(16,16,20,0.05)]';
