import type { Metadata } from 'next';
import type { LucideIcon } from 'lucide-react';
import { Ban, Mail, MessageCircle, PencilLine, Store } from 'lucide-react';
import SectionHeading, { CARD_CLASS } from '@/components/ShopDetail/SectionHeading';

export const metadata: Metadata = {
  title: '店舗の方へ・お問い合わせ | CardMapJP',
  description:
    'CardMapJPへの新規掲載・掲載情報の修正・掲載停止のご依頼窓口。店舗関係者の方はこちらからメールでご連絡ください。',
};

const CONTACT_EMAIL = 'info@fedlic.tokyo';

function mailtoHref(subject: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

interface ContactCategory {
  title: string;
  description: string;
  subject: string;
  icon: LucideIcon;
}

const CATEGORIES: ContactCategory[] = [
  {
    title: '新規掲載のご依頼',
    description:
      '掲載をご希望の店舗様は、店名・所在地・公式サイトやXアカウントのURLをメールでお知らせください。',
    subject: '【掲載依頼】CardMapJP',
    icon: Store,
  },
  {
    title: '掲載情報の修正依頼',
    description:
      '店名・住所・営業時間・電話番号・公式サイト/Xリンクなど、掲載情報に誤りがある場合はお知らせください。該当の店舗ページURLを添えていただけるとスムーズです。',
    subject: '【修正依頼】CardMapJP',
    icon: PencilLine,
  },
  {
    title: '掲載の停止依頼',
    description:
      '掲載の停止をご希望の場合は、店舗名と店舗ページのURLをお知らせください。確認のうえ対応します。',
    subject: '【掲載停止依頼】CardMapJP',
    icon: Ban,
  },
  {
    title: 'その他のお問い合わせ',
    description: 'CardMapJP に関するその他のご質問・ご意見はこちらから。',
    subject: '【お問い合わせ】CardMapJP',
    icon: MessageCircle,
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-12">
      <SectionHeading title="店舗の方へ・お問い合わせ" label="CONTACT / FOR SHOP OWNERS" />

      <p className="text-[14px] leading-relaxed text-[#55555E]">
        このページは、CardMapJP に掲載されている店舗、または掲載をご検討中の店舗関係者の方向けの窓口です。
        掲載のご依頼や情報の修正・停止のご依頼は、下記の該当する区分からメールでご連絡ください。
        一般のお問い合わせもこちらで受け付けています。
      </p>

      <div className="mt-5 space-y-3">
        {CATEGORIES.map(({ title, description, subject, icon: Icon }) => (
          <section key={subject} className={`${CARD_CLASS} p-5`}>
            <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-[#101014]">
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {title}
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[#55555E]">{description}</p>
            <a
              href={mailtoHref(subject)}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#101014] px-5 text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(16,16,20,0.25)] transition-colors hover:bg-[#2A2A32]"
            >
              <Mail className="size-4" aria-hidden="true" />
              メールで連絡する
            </a>
          </section>
        ))}
      </div>

      <p className="mt-6 text-center text-[14px] text-[#55555E]">
        メール:{' '}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-bold text-[#101014] underline underline-offset-2 hover:text-[#2A2A32]"
        >
          {CONTACT_EMAIL}
        </a>
      </p>
    </div>
  );
}
