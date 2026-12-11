import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Pause,
  Play,
  Search,
  Send,
  Trash2,
  Volume2,
} from 'lucide-react';
import { GREETINGS, GreetingEntry, Region, WORLD_CITIES } from './data/greetings';

interface GuestNote {
  id: string;
  greetingWord: string;
  language: string;
  recipient: string;
  sender: string;
  message: string;
  createdAt: string;
  isUserCreated?: boolean;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_welcome_pavilion_1796906136265.jpg';
const STORAGE_KEY = 'hello_studio_notes_v1';

const INITIAL_NOTES: GuestNote[] = [
  {
    id: 'note-1',
    greetingWord: 'Konnichiwa',
    language: 'Japanese',
    recipient: 'Friends in Tokyo',
    sender: 'Elena Vance',
    message: 'Wishing everyone a calm, bright morning across the timezone.',
    createdAt: 'Dec 10, 2026',
  },
  {
    id: 'note-2',
    greetingWord: 'Salam',
    language: 'Arabic',
    recipient: 'Studio Visitors',
    sender: 'Tariq Mansoor',
    message: 'May your week begin with clarity, warmth, and good company.',
    createdAt: 'Dec 10, 2026',
  },
  {
    id: 'note-3',
    greetingWord: 'Bonjour',
    language: 'French',
    recipient: 'World',
    sender: 'Claire Moreau',
    message: 'Stopping by to say hello and send creative energy from Lyon.',
    createdAt: 'Dec 10, 2026',
  },
];

const REGIONS: Array<'All' | Region> = ['All', 'Europe', 'Asia', 'Americas', 'Middle East'];

function getTimeOfDayGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Good night';
}

function formatCityClock(date: Date, timeZone: string) {
  const timeStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);

  const hourNum = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      hour12: false,
    }).format(date)
  );

  return {
    timeStr,
    periodGreeting: getTimeOfDayGreeting(Number.isNaN(hourNum) ? 12 : hourNum),
  };
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoCycling, setIsAutoCycling] = useState(true);
  const [recipientName, setRecipientName] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | Region>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  // Composer state
  const [composerGreetingId, setComposerGreetingId] = useState('en');
  const [composerRecipient, setComposerRecipient] = useState('World');
  const [composerSender, setComposerSender] = useState('');
  const [composerMessage, setComposerMessage] = useState(
    'Wishing you a bright, welcoming day wherever you are.'
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [cardCopied, setCardCopied] = useState(false);

  const [notes, setNotes] = useState<GuestNote[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read failures
    }
    return INITIAL_NOTES;
  });

  const composerSenderRef = useRef<HTMLInputElement>(null);

  const activeGreeting: GreetingEntry = GREETINGS[activeIndex] ?? GREETINGS[0];
  const composerGreeting: GreetingEntry =
    GREETINGS.find((g) => g.id === composerGreetingId) ?? GREETINGS[0];

  // Auto-cycle hero greeting every 5.5s when enabled
  useEffect(() => {
    if (!isAutoCycling) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % GREETINGS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isAutoCycling]);

  // Live 1-second clock update for local & world clocks
  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  // Persist guestbook notes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage write failures
    }
  }, [notes]);

  const filteredGreetings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return GREETINGS.filter((item) => {
      const matchesRegion = regionFilter === 'All' || item.region === regionFilter;
      if (!matchesRegion) return false;
      if (!query) return true;
      return (
        item.word.toLowerCase().includes(query) ||
        item.language.toLowerCase().includes(query) ||
        item.nativeScript.toLowerCase().includes(query) ||
        item.region.toLowerCase().includes(query)
      );
    });
  }, [regionFilter, searchQuery]);

  const localTimeInfo = useMemo(() => {
    const formatted = new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
    const period = getTimeOfDayGreeting(now.getHours());
    return { formatted, period };
  }, [now]);

  const displayRecipient = recipientName.trim() || 'World';

  const handleNextGreeting = () => {
    setIsAutoCycling(false);
    setActiveIndex((prev) => (prev + 1) % GREETINGS.length);
  };

  const handleSelectGreeting = (entry: GreetingEntry) => {
    const idx = GREETINGS.findIndex((g) => g.id === entry.id);
    if (idx >= 0) {
      setIsAutoCycling(false);
      setActiveIndex(idx);
    }
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  const handleSpeak = (entry: GreetingEntry) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(entry.word);
      utterance.lang = entry.speechLang;
      utterance.rate = 0.92;
      setSpeakingId(entry.id);
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingId(null);
    }
  };

  const handleJumpToComposer = () => {
    const section = document.getElementById('say-hi');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
    window.setTimeout(() => {
      composerSenderRef.current?.focus();
    }, 350);
  };

  const handleComposerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const cleanSender = composerSender.trim();
    const cleanRecipient = composerRecipient.trim() || 'World';
    const cleanMessage = composerMessage.trim();

    if (!cleanSender) {
      setFormError('Please enter your name before posting your hello note.');
      return;
    }
    if (cleanMessage.length < 4) {
      setFormError('Please write a short greeting message (at least 4 characters).');
      return;
    }

    const newNote: GuestNote = {
      id: `note-${Date.now()}`,
      greetingWord: composerGreeting.word,
      language: composerGreeting.language,
      recipient: cleanRecipient,
      sender: cleanSender,
      message: cleanMessage,
      createdAt: new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
      isUserCreated: true,
    };

    setNotes((prev) => [newNote, ...prev]);
    setComposerSender('');
    setFormSuccess(`Your ${composerGreeting.language} hello note to ${cleanRecipient} was added.`);
    window.setTimeout(() => setFormSuccess(null), 4000);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleCopyComposedCard = async () => {
    const cleanRecipient = composerRecipient.trim() || 'World';
    const cleanSender = composerSender.trim() || 'A Friend';
    const text = `${composerGreeting.word}, ${cleanRecipient} — ${composerMessage.trim()} (From ${cleanSender})`;
    try {
      await navigator.clipboard.writeText(text);
      setCardCopied(true);
      window.setTimeout(() => setCardCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadCard = () => {
    const cleanRecipient = composerRecipient.trim() || 'World';
    const cleanSender = composerSender.trim() || 'A Friend';
    const cleanMsg = composerMessage.trim() || 'Warmest greetings.';
    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="460" viewBox="0 0 800 460">
  <rect width="800" height="460" fill="#F8F9FA"/>
  <rect x="24" y="24" width="752" height="412" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
  <text x="64" y="84" font-family="system-ui, -apple-system, sans-serif" font-size="14" font-weight="600" fill="#1E40AF">${escapeXml(composerGreeting.language)} · ${escapeXml(composerGreeting.phonetic)}</text>
  <text x="64" y="168" font-family="system-ui, -apple-system, sans-serif" font-size="56" font-weight="700" fill="#0F172A">${escapeXml(composerGreeting.word)}, ${escapeXml(cleanRecipient)}.</text>
  <text x="64" y="236" font-family="system-ui, -apple-system, sans-serif" font-size="20" fill="#475569">${escapeXml(cleanMsg.slice(0, 74))}</text>
  <line x1="64" y1="340" x2="736" y2="340" stroke="#E2E8F0" stroke-width="1"/>
  <text x="64" y="388" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" fill="#0F172A">From ${escapeXml(cleanSender)}</text>
  <text x="736" y="388" text-anchor="end" font-family="system-ui, -apple-system, sans-serif" font-size="14" fill="#64748B">Hello Studio</text>
</svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hello-${cleanRecipient.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F9FA] text-slate-900">
      {/* Top Bar Contract: Zone 1 Brand — Zone 2 4 Nav Links — Zone 3 1 Primary Action */}
      <header className="sticky top-0 z-30 bg-[#F8F9FA]/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
          >
            Hello.
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#greetings"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              Greetings
            </a>
            <a
              href="#world-clock"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              World Clock
            </a>
            <a
              href="#say-hi"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              Custom Note
            </a>
            <a
              href="#guestbook"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
            >
              Guestbook
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleJumpToComposer}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
            >
              Say Hello
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:items-stretch">
            {/* Left Dominant Greeting Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div>
                <p className="text-sm font-medium text-slate-500 flex flex-wrap items-center gap-2">
                  <span>{activeGreeting.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGreeting.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeGreeting.phonetic}</span>
                </p>

                <h1
                  className="mt-4 font-display font-bold tracking-tight text-slate-900 leading-[1.05] text-balance"
                  style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)' }}
                >
                  {activeGreeting.word},{' '}
                  <span className="text-blue-700">{displayRecipient}.</span>
                </h1>

                {activeGreeting.nativeScript !== activeGreeting.word && (
                  <p className="mt-3 text-2xl font-medium text-slate-700 tracking-tight">
                    {activeGreeting.nativeScript}
                  </p>
                )}

                <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                  {activeGreeting.meaningNote} Every conversation begins with a single word of
                  welcome—personalize the greeting below or explore how people say hello across the
                  globe.
                </p>
              </div>

              {/* Interactive Personalization & Hero Controls */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <label htmlFor="hero-name-input" className="sr-only">
                    Personalize greeting name
                  </label>
                  <input
                    id="hero-name-input"
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Personalize with a name (e.g. Maya)"
                    maxLength={28}
                    className="w-full sm:w-72 px-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleNextGreeting}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                    >
                      <span>Next Greeting</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSpeak(activeGreeting)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                      aria-label={`Pronounce ${activeGreeting.word}`}
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>{speakingId === activeGreeting.id ? 'Speaking...' : 'Listen'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAutoCycling((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                      aria-label={isAutoCycling ? 'Pause greeting rotation' : 'Resume greeting rotation'}
                    >
                      {isAutoCycling ? (
                        <>
                          <Pause className="w-4 h-4" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" aria-hidden="true" />
                          <span>Auto-Cycle</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Architectural Visual */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
              {/* Styled CSS fallback underneath image (Zero-Broken-Image Policy) */}
              <div
                className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 via-slate-200 to-blue-50"
                aria-hidden={!heroImgFailed}
              >
                <Globe className="w-10 h-10 text-blue-700 mb-3" />
                <p className="font-display text-2xl font-semibold text-slate-900">
                  {activeGreeting.word}
                </p>
                <p className="text-sm text-slate-600 mt-1">{activeGreeting.sampleTranslation}</p>
              </div>

              {!heroImgFailed && (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Sunlit minimalist modern gallery entrance welcoming guests"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="relative z-10 w-full h-full object-cover"
                />
              )}

              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6">
                <p className="text-sm font-medium text-white">{activeGreeting.samplePhrase}</p>
                <p className="text-xs text-slate-200 mt-1">{activeGreeting.sampleTranslation}</p>
              </div>
            </div>
          </div>

          {/* 4-Column Summary Strip Below Hero Split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Active Language</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-900">
                {activeGreeting.language}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Native Script</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-900 truncate">
                {activeGreeting.nativeScript}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Phonetic Guide</p>
              <p className="mt-1 font-display text-lg font-semibold text-slate-900 truncate">
                {activeGreeting.phonetic}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Your Local Time</p>
              <p className="mt-1 font-mono text-lg font-medium text-slate-900 tabular-nums">
                {localTimeInfo.formatted}{' '}
                <span className="font-sans text-sm font-normal text-slate-500">
                  · {localTimeInfo.period}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Section 1: Greetings Directory */}
        <section id="greetings" className="border-t border-slate-200 bg-white py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  Greetings Around the World
                </h2>
                <p className="mt-2 text-base text-slate-600 max-w-xl">
                  Select any greeting to bring it into the spotlight, listen to its pronunciation,
                  or copy it for your next message.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Interactive Segmented Filter Control */}
                <div
                  role="group"
                  aria-label="Filter greetings by region"
                  className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
                >
                  {REGIONS.map((region) => {
                    const isSelected = regionFilter === region;
                    return (
                      <button
                        key={region}
                        type="button"
                        onClick={() => setRegionFilter(region)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                          isSelected
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {region}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search language or word"
                    aria-label="Search greetings by language or word"
                    className="w-full sm:w-52 pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>
              </div>
            </div>

            {filteredGreetings.length === 0 ? (
              <div className="mt-10 py-14 px-6 text-center border border-slate-200 rounded-xl bg-[#F8F9FA]">
                <p className="font-display text-lg font-semibold text-slate-900">
                  No greetings match "{searchQuery}"
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Try clearing your search or selecting All regions.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setRegionFilter('All');
                  }}
                  className="mt-4 px-4 py-2 text-sm font-medium text-blue-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGreetings.map((entry) => {
                  const isActive = entry.id === activeGreeting.id;
                  const isCopied = copiedId === entry.id;
                  return (
                    <article
                      key={entry.id}
                      className={`rounded-xl border p-6 flex flex-col justify-between transition-colors ${
                        isActive
                          ? 'border-blue-700 bg-blue-50/30 ring-1 ring-blue-700/15'
                          : 'border-slate-200 bg-[#F8F9FA] hover:border-slate-300'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                          <span>
                            {entry.language} · {entry.region}
                          </span>
                          {isActive && (
                            <span className="font-semibold text-blue-700">Active</span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelectGreeting(entry)}
                          className="mt-3 text-left w-full group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                        >
                          <h3 className="font-display text-2xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                            {entry.word}
                          </h3>
                          {entry.nativeScript !== entry.word && (
                            <p className="mt-0.5 text-base font-medium text-slate-700">
                              {entry.nativeScript}
                            </p>
                          )}
                        </button>

                        <p className="mt-1 text-xs font-mono text-slate-500">{entry.phonetic}</p>
                        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                          {entry.meaningNote}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectGreeting(entry)}
                          className="text-xs font-semibold text-slate-800 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                        >
                          Show in Hero
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSpeak(entry)}
                            aria-label={`Listen to ${entry.word}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                          >
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Listen</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(entry.id, `${entry.word} — ${entry.samplePhrase}`)
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                                <span className="text-blue-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Live World Welcome Clocks */}
        <section id="world-clock" className="border-t border-slate-200 bg-[#F8F9FA] py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Hello in Real Time Across Four Cities
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Every hour carries a different greeting—see what time it is right now and how locals
                welcome the moment.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WORLD_CITIES.map((city) => {
                const { timeStr, periodGreeting } = formatCityClock(now, city.timeZone);
                return (
                  <div
                    key={city.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {city.city} · {city.country}
                      </p>
                      <p className="mt-3 font-mono text-2xl font-medium text-slate-900 tabular-nums">
                        {timeStr}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <p className="text-sm font-semibold text-slate-900">{periodGreeting}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {city.localHello} · {city.language}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: Custom Greeting Composer & Live Card */}
        <section id="say-hi" className="border-t border-slate-200 bg-white py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Craft a Custom Hello Note
              </h2>
              <p className="mt-2 text-base text-slate-600">
                Compose a personal greeting card, download it as a clean graphic, or sign the
                guestbook below.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Form */}
              <form
                onSubmit={handleComposerSubmit}
                noValidate
                className="lg:col-span-6 rounded-xl border border-slate-200 bg-[#F8F9FA] p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="composer-greeting"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Greeting Word
                    </label>
                    <select
                      id="composer-greeting"
                      value={composerGreetingId}
                      onChange={(e) => setComposerGreetingId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"
                    >
                      {GREETINGS.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.word} ({g.language})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="composer-recipient"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      To (Recipient)
                    </label>
                    <input
                      id="composer-recipient"
                      type="text"
                      value={composerRecipient}
                      onChange={(e) => setComposerRecipient(e.target.value)}
                      placeholder="World"
                      maxLength={32}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="composer-sender"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    From (Your Name)
                  </label>
                  <input
                    ref={composerSenderRef}
                    id="composer-sender"
                    type="text"
                    value={composerSender}
                    onChange={(e) => setComposerSender(e.target.value)}
                    placeholder="Enter your name"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="composer-message"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Welcome Message
                  </label>
                  <textarea
                    id="composer-message"
                    rows={3}
                    value={composerMessage}
                    onChange={(e) => setComposerMessage(e.target.value)}
                    maxLength={160}
                    placeholder="Write a warm note..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20 resize-none"
                  />
                  <p className="mt-1 text-xs text-slate-500 text-right tabular-nums">
                    {composerMessage.length}/160
                  </p>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
                  >
                    {formError}
                  </p>
                )}

                {formSuccess && (
                  <p
                    role="status"
                    className="text-sm text-blue-800 bg-blue-50 border border-blue-200 rounded-lg px-3.5 py-2.5"
                  >
                    {formSuccess}
                  </p>
                )}

                <div className="pt-1 flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Post to Guestbook</span>
                  </button>
                </div>
              </form>

              {/* Right: Live Greeting Card Preview */}
              <div className="lg:col-span-6 space-y-4">
                <div className="rounded-xl border border-slate-200 bg-white p-8 sm:p-10 min-h-[296px] flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-medium text-blue-700">
                      {composerGreeting.language} · {composerGreeting.phonetic}
                    </p>
                    <h3 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                      {composerGreeting.word}, {composerRecipient.trim() || 'World'}.
                    </h3>
                    <p className="mt-4 text-base text-slate-600 leading-relaxed">
                      {composerMessage.trim() || 'Your warm message will appear here.'}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex items-center justify-between gap-4 text-sm">
                    <span className="font-medium text-slate-900">
                      From {composerSender.trim() || 'A Friend'}
                    </span>
                    <span className="text-xs text-slate-500">Hello Studio</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyComposedCard}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-[#F8F9FA] border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    {cardCopied ? (
                      <>
                        <Check className="w-4 h-4 text-blue-700" aria-hidden="true" />
                        <span className="text-blue-700">Copied Note</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Note</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-[#F8F9FA] border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download SVG Card</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Guestbook Notes */}
        <section id="guestbook" className="border-t border-slate-200 bg-[#F8F9FA] py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900">
                  Recent Hello Notes
                </h2>
                <p className="mt-2 text-base text-slate-600">
                  Greetings saved locally in your browser from visitors and friends.
                </p>
              </div>
              <p className="text-sm font-mono text-slate-500 tabular-nums">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </p>
            </div>

            {notes.length === 0 ? (
              <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-display text-lg font-semibold text-slate-900">
                  The guestbook is quiet right now
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Use the composer above to leave the first hello note.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {notes.map((note) => (
                  <article
                    key={note.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          {note.language} · {note.createdAt}
                        </span>
                        {note.isUserCreated && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note.id)}
                            aria-label={`Remove note from ${note.sender}`}
                            className="text-slate-400 hover:text-red-700 transition-colors p-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
                        {note.greetingWord}, {note.recipient}.
                      </h3>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{note.message}</p>
                    </div>
                    <p className="mt-5 pt-4 border-t border-slate-100 text-xs font-semibold text-slate-800">
                      — {note.sender}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span className="font-display font-bold text-slate-900">Hello.</span>
            <span aria-hidden="true">·</span>
            <span>A welcoming corner of the web</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500">
            <a href="#greetings" className="hover:text-slate-900 transition-colors">
              Greetings
            </a>
            <a href="#world-clock" className="hover:text-slate-900 transition-colors">
              World Clock
            </a>
            <a href="#say-hi" className="hover:text-slate-900 transition-colors">
              Custom Note
            </a>
            <a href="#top" className="hover:text-slate-900 transition-colors">
              Back to Top
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
