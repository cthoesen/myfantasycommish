import Link from 'next/link';
import { Calendar, Shuffle, BarChart3, FileText } from 'lucide-react';

const tools = [
  {
    href: '/nfl-schedule-builder',
    icon: Calendar,
    title: 'NFL Schedule Builder',
    subtitle: '32-Team Leagues',
    description:
      'Generate a matchup upload file for leagues that mirror the exact NFL schedule. Maps each fantasy team to its NFL counterpart and outputs the MFL-ready upload format.',
    status: 'available' as const,
    accent: 'emerald',
  },
  {
    href: '#',
    icon: Shuffle,
    title: 'Custom Schedule Builder',
    subtitle: '12 & 16-Team Leagues',
    description:
      'Build randomized schedules for standard-size leagues. Weight opponents by prior-year records and stagger division matchups NFL-style instead of clustering them.',
    status: 'soon' as const,
    accent: 'blue',
  },
  {
    href: '#',
    icon: BarChart3,
    title: 'Standings & Tiebreaker Tool',
    subtitle: 'League Management',
    description:
      'Calculate playoff seeding, tiebreakers, and clinching scenarios mid-season. Supports custom tiebreaker orders.',
    status: 'soon' as const,
    accent: 'violet',
  },
  {
    href: '#',
    icon: FileText,
    title: 'Keeper / Contract Manager',
    subtitle: 'Dynasty & Keeper Leagues',
    description:
      'Track keeper costs, contract years, and salary cap implications. Export formatted reports for your league.',
    status: 'soon' as const,
    accent: 'amber',
  },
];

const accentMap: Record<string, { border: string; iconBg: string; icon: string; badge: string }> = {
  emerald: {
    border: 'border-emerald-500/30 hover:border-emerald-500/70',
    iconBg: 'bg-emerald-950',
    icon: 'text-emerald-400',
    badge: 'bg-emerald-950 text-emerald-400 border-emerald-800',
  },
  blue: {
    border: 'border-blue-500/20 hover:border-blue-500/50',
    iconBg: 'bg-blue-950',
    icon: 'text-blue-400',
    badge: 'bg-slate-800 text-slate-400 border-slate-700',
  },
  violet: {
    border: 'border-violet-500/20 hover:border-violet-500/50',
    iconBg: 'bg-violet-950',
    icon: 'text-violet-400',
    badge: 'bg-slate-800 text-slate-400 border-slate-700',
  },
  amber: {
    border: 'border-amber-500/20 hover:border-amber-500/50',
    iconBg: 'bg-amber-950',
    icon: 'text-amber-400',
    badge: 'bg-slate-800 text-slate-400 border-slate-700',
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <span className="font-semibold text-slate-100 tracking-tight">
            MyFantasyCommish
          </span>
          <span className="text-xs text-slate-500 font-mono">Commissioner Tools for MFL</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-950 border border-emerald-800 rounded-full px-3 py-1 text-xs text-emerald-400 font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Built for MyFantasyLeague.com
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-50 mb-4 leading-tight">
            Commissioner tools that<br />
            <span className="text-emerald-400">save you hours every season.</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
            Schedule builders, upload generators, and league utilities designed specifically
            for MFL commissioners. Stop doing manually what a tool can do in seconds.
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {tools.map((tool) => {
            const a = accentMap[tool.accent];
            const Icon = tool.icon;
            const isAvailable = tool.status === 'available';

            const card = (
              <div
                className={`card border-2 ${a.border} transition-all duration-200 h-full ${isAvailable ? 'cursor-pointer' : 'opacity-60 cursor-default'}`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={`${a.iconBg} p-2.5 rounded-lg shrink-0`}>
                    <Icon size={22} className={a.icon} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-semibold text-slate-100">{tool.title}</h2>
                      <span className={`badge border ${a.badge}`}>
                        {isAvailable ? 'Available' : 'Coming Soon'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{tool.subtitle}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">{tool.description}</p>
                {isAvailable && (
                  <p className={`mt-4 text-sm font-medium ${a.icon}`}>Open tool →</p>
                )}
              </div>
            );

            return isAvailable ? (
              <Link key={tool.title} href={tool.href} className="block">
                {card}
              </Link>
            ) : (
              <div key={tool.title}>{card}</div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-20 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            MyFantasyCommish is not affiliated with MyFantasyLeague.com.
          </p>
          <p className="text-xs text-slate-600 font-mono">
            Built with Next.js · Deployed on Vercel
          </p>
        </div>
      </main>
    </div>
  );
}
