import Link from "next/link";
import { FileText, RotateCcw, ShieldCheck } from "lucide-react";

const tabs = [
  { href: "/legal/terms", label: "قوانین و مقررات", icon: FileText },
  { href: "/legal/privacy", label: "حریم خصوصی", icon: ShieldCheck },
  { href: "/legal/refund", label: "بازگشت وجه", icon: RotateCcw }
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-app max-w-4xl py-12">
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link key={tab.href} href={tab.href} className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm text-muted-foreground transition hover:border-primary/50 hover:text-foreground">
            <tab.icon className="h-4 w-4" /> {tab.label}
          </Link>
        ))}
      </div>
      <article className="space-y-6 rounded-2xl border border-border bg-card/40 p-6 text-sm leading-8 text-muted-foreground sm:p-10 [&_h1]:text-2xl [&_h1]:font-black [&_h1]:text-foreground [&_h2]:mt-8 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-foreground [&_li]:my-1 [&_ul]:list-disc [&_ul]:pr-5">
        {children}
      </article>
    </div>
  );
}
