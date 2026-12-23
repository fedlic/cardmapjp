// /ja/* pages are Japanese. The root layout's <html lang="en"> is static and
// switching it per route would require headers() in the root layout, which
// makes every route (incl. / and /blog) dynamic. Marking the subtree instead
// keeps static generation intact.
export default function JaLayout({ children }: { children: React.ReactNode }) {
  return <div lang="ja">{children}</div>;
}
