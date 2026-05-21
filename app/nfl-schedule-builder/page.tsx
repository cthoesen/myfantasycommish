'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Calendar,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { NFL_TEAMS, DIVISIONS, teamsInDivision, type TeamMapping } from '@/lib/nfl-teams';

type Schedule = Record<string, Record<number, string>>;

function generateMFLUpload(schedule: Schedule, mappings: TeamMapping[]): string {
  const abbrToId: Record<string, number> = {};
  for (const m of mappings) {
    abbrToId[m.espnAbbr.toUpperCase()] = m.mflId;
  }

  const sortedMappings = [...mappings].sort((a, b) => a.mflId - b.mflId);
  const lines: string[] = ['UPLOAD'];

  for (let week = 1; week <= 18; week++) {
    for (const m of sortedMappings) {
      const teamSchedule = schedule[m.espnAbbr.toUpperCase()];
      if (!teamSchedule) {
        lines.push('');
        continue;
      }
      const opponent = teamSchedule[week];
      if (!opponent?.startsWith('@')) {
        lines.push('');
        continue;
      }
      const homeAbbr = opponent.slice(1).toUpperCase();
      const awayId = abbrToId[m.espnAbbr.toUpperCase()];
      const homeId = abbrToId[homeAbbr];
      if (!awayId || !homeId) {
        lines.push('');
        continue;
      }
      const ww = String(week).padStart(2, '0');
      const aaaa = String(awayId).padStart(4, '0');
      const hhhh = String(homeId).padStart(4, '0');
      lines.push(`${ww},${aaaa},${hhhh}`);
    }
  }

  return lines.join('\n');
}

function getDuplicateIds(mappings: TeamMapping[]): Set<number> {
  const seen = new Map<number, number>();
  for (const m of mappings) {
    if (m.mflId > 0) seen.set(m.mflId, (seen.get(m.mflId) ?? 0) + 1);
  }
  const dupes = new Set<number>();
  seen.forEach((count, id) => { if (count > 1) dupes.add(id); });
  return dupes;
}

export default function NFLScheduleBuilder() {
  const [year, setYear] = useState(2026);
  const [mappings, setMappings] = useState<TeamMapping[]>(NFL_TEAMS.map(t => ({ ...t })));
  const [uploadText, setUploadText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);

  const updateMflId = (index: number, raw: string) => {
    const val = parseInt(raw, 10);
    setMappings(prev => {
      const next = [...prev];
      next[index] = { ...next[index], mflId: isNaN(val) ? 0 : val };
      return next;
    });
    setUploadText(null);
  };

  const dupes = getDuplicateIds(mappings);
  const hasInvalid = mappings.some(m => m.mflId <= 0) || dupes.size > 0;

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setUploadText(null);

    try {
      const res = await fetch(`/api/nfl-schedule?year=${year}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to fetch schedule from ESPN.');
      const text = generateMFLUpload(data.schedule as Schedule, mappings);
      setUploadText(text);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!uploadText) return;
    const blob = new Blob([uploadText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mfl-schedule-upload-${year}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    if (!uploadText) return;
    await navigator.clipboard.writeText(uploadText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const matchupCount = uploadText
    ? uploadText.split('\n').filter(l => /^\d{2},\d{4},\d{4}$/.test(l)).length
    : 0;

  const previewLines = uploadText?.split('\n') ?? [];
  const visibleLines = showFullPreview ? previewLines : previewLines.slice(0, 40);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="font-semibold text-slate-100 tracking-tight hover:text-emerald-400 transition-colors">
            MyFantasyCommish
          </Link>
          <span className="text-xs text-slate-500 font-mono">Commissioner Tools for MFL</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Back + Title */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 transition-colors mb-8"
        >
          <ArrowLeft size={15} />
          Back to Tools
        </Link>

        <div className="flex items-start gap-4 mb-2">
          <div className="bg-emerald-950 p-2.5 rounded-lg shrink-0 mt-0.5">
            <Calendar size={22} className="text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-50">NFL Schedule Builder</h1>
            <p className="text-slate-400 text-sm mt-1">
              Generates the MFL schedule upload file for 32-team leagues that mirror the NFL schedule.
              Each fantasy team maps to one NFL team and follows their exact schedule.
            </p>
          </div>
        </div>

        <div className="section-divider" />

        {/* Step 1: Season Year */}
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">
            Season Year
          </h2>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={year}
              min={2020}
              max={2040}
              onChange={e => { setYear(parseInt(e.target.value) || 2026); setUploadText(null); }}
              className="input-field w-28 text-center font-mono text-lg"
            />
            <span className="text-sm text-slate-500">
              Schedule pulled from ESPN when you click Generate.
            </span>
          </div>
        </section>

        {/* Step 2: Team ID Mapping */}
        <section className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                MFL Team ID Mapping
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter the MFL team ID for each NFL team. Defaults to 1–32 — update if your league uses different IDs.
              </p>
            </div>
            {dupes.size > 0 && (
              <span className="badge border border-red-800 bg-red-950 text-red-400 shrink-0">
                {dupes.size} duplicate ID{dupes.size > 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Two-column layout: AFC left, NFC right */}
          <div className="grid md:grid-cols-2 gap-6">
            {(['AFC', 'NFC'] as const).map(conf => (
              <div key={conf} className="card p-0 overflow-hidden">
                <div className={`px-4 py-2.5 border-b border-slate-800 ${conf === 'AFC' ? 'bg-blue-950/30' : 'bg-red-950/20'}`}>
                  <span className={`badge border font-semibold ${conf === 'AFC' ? 'badge-afc' : 'badge-nfc'}`}>
                    {conf}
                  </span>
                </div>
                <div>
                  {DIVISIONS.filter(d => d.conf === conf).map(({ div }, divIdx) => {
                    const teams = teamsInDivision(mappings, conf, div);
                    return (
                      <div key={div} className={divIdx > 0 ? 'border-t border-slate-800/60' : ''}>
                        <div className="px-4 py-1.5 bg-slate-900/50">
                          <span className="text-xs text-slate-500 font-medium">{conf} {div}</span>
                        </div>
                        {teams.map(team => {
                          const globalIdx = mappings.findIndex(m => m.id === team.id);
                          const isDupe = dupes.has(team.mflId);
                          return (
                            <div
                              key={team.id}
                              className="flex items-center justify-between px-4 py-2 hover:bg-slate-800/30 transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-xs font-mono text-slate-500 w-7 shrink-0">
                                  {team.espnAbbr}
                                </span>
                                <span className="text-sm text-slate-200 truncate">{team.nflName}</span>
                              </div>
                              <input
                                type="number"
                                value={team.mflId || ''}
                                min={1}
                                max={9999}
                                onChange={e => updateMflId(globalIdx, e.target.value)}
                                className={`input-field w-16 text-center font-mono text-sm py-1 shrink-0 ${
                                  isDupe ? 'border-red-500 focus:ring-red-500' : ''
                                }`}
                                placeholder="ID"
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Generate Button */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={handleGenerate}
            disabled={loading || hasInvalid}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Fetching from ESPN…
              </>
            ) : (
              'Generate Upload File'
            )}
          </button>
          {hasInvalid && !loading && (
            <span className="text-xs text-slate-500">
              {dupes.size > 0 ? 'Fix duplicate IDs before generating.' : 'All team IDs must be greater than 0.'}
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 bg-red-950/40 border border-red-800 rounded-lg p-4 mb-8">
            <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-300 font-medium">Failed to generate schedule</p>
              <p className="text-xs text-red-400 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {uploadText && (
          <section>
            <div className="section-divider" />
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                  Generated Upload File
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  <span className="text-emerald-400 font-medium">{matchupCount} matchups</span> across 18 weeks ·{' '}
                  {previewLines.length} total lines
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleCopy} className="btn-secondary flex items-center gap-1.5 text-sm">
                  {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={handleDownload} className="btn-primary flex items-center gap-1.5 text-sm">
                  <Download size={14} />
                  Download .txt
                </button>
              </div>
            </div>

            <div className="card p-0 overflow-hidden">
              <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono">mfl-schedule-upload-{year}.txt</span>
                <span className="text-xs text-slate-600">Paste into MFL Schedule Upload</span>
              </div>
              <pre className="text-xs font-mono text-slate-300 p-4 overflow-x-auto leading-relaxed bg-slate-950 max-h-96 overflow-y-auto">
                {visibleLines.join('\n')}
                {!showFullPreview && previewLines.length > 40 && (
                  <span className="text-slate-600">{'\n'}… {previewLines.length - 40} more lines</span>
                )}
              </pre>
              {previewLines.length > 40 && (
                <button
                  onClick={() => setShowFullPreview(v => !v)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 text-xs text-slate-500 hover:text-slate-300 border-t border-slate-800 transition-colors bg-slate-900"
                >
                  {showFullPreview ? <><ChevronUp size={13} /> Show less</> : <><ChevronDown size={13} /> Show all {previewLines.length} lines</>}
                </button>
              )}
            </div>

            <p className="text-xs text-slate-600 mt-3">
              In MFL: Admin → Schedule → Import Schedule → paste the contents above or upload the file.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
