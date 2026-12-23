import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Copy,
  Check,
  Plus,
  Trash2,
  Download,
  History,
  X,
  Edit3,
  BookOpen,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS } from '../data/lessonData';
import { RichText } from './RichText';
import { normalizeUserMathInput } from '../lib/mathExact';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

interface TutorTabProps {
  lang: 'vi' | 'en';
  pendingPrompt?: { text: string; title: string; nonce: number } | null;
  onConsumePendingPrompt?: () => void;
}

const STORAGE_KEY = 'toan10_cd2_b4_tutor_chats_v1';

const MATH_SYMBOLS: { label: string; insert: string; offset?: number }[] = [
  { label: 'a/b', insert: '\\dfrac{}{}', offset: 7 },
  { label: '√', insert: '\\sqrt{}', offset: 6 },
  { label: 'Cₙᵏ', insert: 'C_n^k' },
  { label: 'xⁿ', insert: '^{}', offset: 2 },
  { label: 'xₙ', insert: '_{}', offset: 2 },
  { label: 'x²', insert: 'x^2' },
  { label: 'x₁', insert: 'x_1' },
  { label: '≥', insert: '\\ge ' },
  { label: '≤', insert: '\\le ' },
  { label: '≠', insert: '\\ne ' },
  { label: '∈', insert: '\\in ' },
  { label: '∉', insert: '\\notin ' },
  { label: 'ℝ', insert: '\\mathbb{R}' },
  { label: '∖', insert: '\\setminus ' },
  { label: '∞', insert: '\\infty' },
  { label: '[a; b]', insert: '[a; b]' },
  { label: '(a; b)', insert: '(a; b)' },
  { label: '∀', insert: '\\forall ' },
  { label: '⇒', insert: '\\Rightarrow ' },
  { label: '⇔', insert: '\\iff ' },
  { label: '∪', insert: '\\cup ' },
  { label: '∩', insert: '\\cap ' },
  { label: 'f(x)', insert: 'f(x)' },
  { label: '( )', insert: '()', offset: 1 },
  { label: '{ }', insert: '\\{\\}', offset: 2 },
];

const QUICK_CHIPS = {
  vi: [
    'Cách dùng tam giác Pascal để khai triển',
    'Số hạng tổng quát của khai triển là gì?',
    'Làm sao tìm hệ số của x^k?',
    'Giúp mình làm Bài tập 2.18',
  ],
  en: [
    'How do I expand with Pascal’s triangle?',
    'What is the general term of the expansion?',
    'How do I find the coefficient of x^k?',
    'Help me with Exercise 2.18',
  ],
};

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const TutorTab: React.FC<TutorTabProps> = ({
  lang,
  pendingPrompt,
  onConsumePendingPrompt,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const list = loadConversations();
    return list[0]?.id ?? null;
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [sgkPickerVal, setSgkPickerVal] = useState('');

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore storage errors
    }
  }, [conversations]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId]
  );

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isLoading]);

  const sendMessage = async (rawText: string, revealSolution = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;
    setErrorMsg(null);

    const formattedText = normalizeUserMathInput(trimmed);
    const now = Date.now();
    const userMsg: ChatMessage = {
      id: makeId(),
      role: 'user',
      text: formattedText,
      createdAt: now,
    };

    let targetId = activeId;
    let nextHistory: ChatMessage[] = [];

    if (!targetId || !conversations.some((c) => c.id === targetId)) {
      const newConv: Conversation = {
        id: makeId(),
        title: trimmed.slice(0, 42) + (trimmed.length > 42 ? '…' : ''),
        createdAt: now,
        updatedAt: now,
        messages: [userMsg],
      };
      targetId = newConv.id;
      nextHistory = [userMsg];
      setConversations((prev) => [newConv, ...prev]);
      setActiveId(newConv.id);
    } else {
      const existing = conversations.find((c) => c.id === targetId)!;
      nextHistory = [...existing.messages, userMsg];
      setConversations((prev) =>
        prev
          .map((c) =>
            c.id === targetId
              ? { ...c, updatedAt: now, messages: nextHistory }
              : c
          )
          .sort((a, b) => b.updatedAt - a.updatedAt)
      );
    }

    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          revealSolution,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.reply) {
        const errCode = data?.error;
        if (errCode === 'RATE_LIMITED') {
          setErrorMsg(
            lang === 'vi'
              ? 'Hệ thống đang quá tải hoặc hết lượt gọi tạm thời. Bạn đợi một lát rồi thử lại nhé.'
              : 'Rate limit reached. Please wait a moment and try again.'
          );
        } else if (errCode === 'MISSING_KEY' || errCode === 'API_KEY_ERROR') {
          setErrorMsg(
            lang === 'vi'
              ? 'Không kết nối được dịch vụ Gia sư AI. Các tab học tập khác vẫn hoạt động bình thường.'
              : 'Could not reach the AI Tutor service. All other lesson tabs continue to work normally.'
          );
        } else {
          setErrorMsg(
            lang === 'vi'
              ? 'Không thể gửi câu hỏi lúc này. Vui lòng kiểm tra mạng và thử lại.'
              : 'Could not send your question right now. Please check your connection and retry.'
          );
        }
        return;
      }

      const botMsg: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        text: data.reply,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, updatedAt: Date.now(), messages: [...c.messages, botMsg] }
            : c
        )
      );
    } catch {
      setErrorMsg(
        lang === 'vi'
          ? 'Mất kết nối mạng. Vui lòng thử lại sau.'
          : 'Network error. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle "Ask AI Tutor" handoff from TextbookTab
  useEffect(() => {
    if (!pendingPrompt) return;
    const prefix =
      lang === 'vi'
        ? `Giúp mình hiểu và làm bài “${pendingPrompt.title}”:\n`
        : `Help me understand and solve “${pendingPrompt.title}”:\n`;
    const full = prefix + pendingPrompt.text;
    onConsumePendingPrompt?.();
    const newConv: Conversation = {
      id: makeId(),
      title: pendingPrompt.title.slice(0, 42),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveId(newConv.id);
    setInput(full);
    setTimeout(() => inputRef.current?.focus(), 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt?.nonce]);

  const handleInsertSymbol = (insert: string, offset?: number) => {
    const el = inputRef.current;
    if (!el) {
      setInput((prev) => prev + insert);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    const updated = input.slice(0, start) + insert + input.slice(end);
    setInput(updated);
    setTimeout(() => {
      el.focus();
      const cursor = offset !== undefined ? start + offset : start + insert.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleNewChat = () => {
    setActiveId(null);
    setInput('');
    setErrorMsg(null);
    setSidebarOpen(false);
  };

  const handleDeleteConv = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
    setConfirmDeleteId(null);
  };

  const handleClearAll = () => {
    setConversations([]);
    setActiveId(null);
    setConfirmClearAll(false);
  };

  const handleSaveRename = (id: string) => {
    const name = renameText.trim();
    if (name) {
      setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title: name } : c)));
    }
    setRenamingId(null);
  };

  const handleExportTxt = () => {
    if (!activeConv || activeConv.messages.length === 0) return;
    const header = `${activeConv.title}\n${new Date(activeConv.createdAt).toLocaleString()}\n${'='.repeat(40)}\n\n`;
    const body = activeConv.messages
      .map((m) => `[${m.role === 'user' ? 'Student' : 'Tutor'}]\n${m.text}\n`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nhi-thuc-newton-tutor-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyMsg = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  // Group conversations by date
  const groupedConvs = useMemo(() => {
    const map = new Map<string, Conversation[]>();
    for (const c of conversations) {
      const dateStr = new Date(c.updatedAt).toLocaleDateString(
        lang === 'vi' ? 'vi-VN' : 'en-US',
        { day: '2-digit', month: '2-digit', year: 'numeric' }
      );
      const list = map.get(dateStr) || [];
      list.push(c);
      map.set(dateStr, list);
    }
    return Array.from(map.entries());
  }, [conversations, lang]);

  const hasPreviewMath = input.includes('$') || /\^|sqrt\(|>=|<=|!=/.test(input);
  const previewNormalized = useMemo(() => normalizeUserMathInput(input), [input]);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex-1 min-h-[40px] px-3 rounded-lg bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat'}
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close history"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {groupedConvs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-6">
            {lang === 'vi' ? 'Chưa có lịch sử trò chuyện.' : 'No saved conversations yet.'}
          </p>
        ) : (
          groupedConvs.map(([dateLabel, list]) => (
            <div key={dateLabel} className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 px-1 tabular-nums">
                {dateLabel}
              </div>
              {list.map((c) => {
                const isActive = c.id === activeId;
                return (
                  <div
                    key={c.id}
                    className={`group rounded-lg border p-2 transition-colors ${
                      isActive
                        ? 'bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-800'
                        : 'bg-transparent border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {renamingId === c.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(c.id)}
                          className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-sky-400 bg-white dark:bg-slate-900"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRename(c.id)}
                          className="p-1 text-emerald-600 cursor-pointer"
                          aria-label="Save name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveId(c.id);
                            setSidebarOpen(false);
                          }}
                          className="flex-1 text-left text-xs font-medium text-slate-800 dark:text-slate-200 truncate cursor-pointer py-0.5"
                          title={c.title}
                        >
                          {c.title}
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingId(c.id);
                              setRenameText(c.title);
                            }}
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                            aria-label="Rename conversation"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(c.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            aria-label="Delete conversation"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}

                    {confirmDeleteId === c.id && (
                      <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px] bg-rose-50 dark:bg-rose-950/40 rounded px-2 py-1">
                        <span className="text-rose-700 dark:text-rose-300">
                          {lang === 'vi' ? 'Xoá?' : 'Delete?'}
                        </span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteConv(c.id)}
                            className="font-bold text-rose-700 dark:text-rose-300 cursor-pointer"
                          >
                            {lang === 'vi' ? 'Xoá' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            {lang === 'vi' ? 'Huỷ' : 'No'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}
      </div>

      {conversations.length > 0 && (
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {activeConv && activeConv.messages.length > 0 && (
            <button
              type="button"
              onClick={handleExportTxt}
              className="w-full min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Xuất ra file .txt' : 'Export as .txt'}
            </button>
          )}
          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="w-full min-h-[36px] px-3 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              {lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}
            </button>
          ) : (
            <div className="rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-2 text-xs space-y-1.5">
              <div className="text-rose-800 dark:text-rose-200 font-medium text-center">
                {lang === 'vi' ? 'Xoá toàn bộ hội thoại?' : 'Delete all chats?'}
              </div>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  {lang === 'vi' ? 'Xoá hết' : 'Delete all'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 cursor-pointer"
                >
                  {lang === 'vi' ? 'Huỷ' : 'Cancel'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-[260px_1fr] min-h-[600px]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over history */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl border-r border-slate-200 dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main chat pane */}
      <div className="flex flex-col min-w-0">
        {/* Chat top bar */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Lịch sử' : 'History'}
            </button>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              {activeConv?.title ||
                (lang === 'vi'
                  ? 'Gia sư AI – Bài 4: Nhị thức Newton'
                  : 'AI Tutor – Newton’s Binomial Theorem')}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={sgkPickerVal}
              onChange={(e) => {
                const id = e.target.value;
                setSgkPickerVal('');
                const item = SGK_ITEMS.find((it) => it.id === id);
                if (item) {
                  setInput(
                    (lang === 'vi'
                      ? `Giúp mình bài ${item.name.vi}:\n`
                      : `Help me with ${item.name.en}:\n`) + item.problem[lang]
                  );
                  inputRef.current?.focus();
                }
              }}
              className="max-w-[190px] min-h-[36px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
              aria-label="Pick textbook problem"
            >
              <option value="">
                {lang === 'vi' ? 'Chọn bài SGK...' : 'Pick textbook item...'}
              </option>
              {SGK_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  p.{it.page} – {it.name[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[480px]">
          {!activeConv || activeConv.messages.length === 0 ? (
            <div className="py-6 space-y-4 text-center max-w-lg mx-auto">
              <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 flex items-center justify-center mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'vi'
                    ? 'Hỏi gia sư theo từng bước gợi mở'
                    : 'Guided step-by-step math tutoring'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'vi'
                    ? 'Gia sư sẽ gợi ý từng bước nhỏ theo đúng SGK Toán 10 KNTT để bạn tự làm được bài.'
                    : 'The tutor offers small hints aligned with your Grade 10 textbook so you can solve it yourself.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {QUICK_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 text-xs font-medium text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/50 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeConv.messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[80%] rounded-xl px-4 py-3 text-sm space-y-2 ${
                    m.role === 'user'
                      ? 'bg-sky-700 text-white dark:bg-sky-600'
                      : 'bg-slate-100 text-slate-900 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
                  }`}
                >
                  <div className="overflow-x-auto">
                    <RichText
                      text={m.text}
                      className={m.role === 'user' ? 'text-white' : ''}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopyMsg(m.id, m.text)}
                      className={`inline-flex items-center gap-1 text-[11px] opacity-80 hover:opacity-100 cursor-pointer ${
                        m.role === 'user' ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {copiedId === m.id ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedId === m.id
                        ? lang === 'vi'
                          ? 'Đã chép'
                          : 'Copied'
                        : lang === 'vi'
                          ? 'Chép'
                          : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {isLoading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Gia sư đang soạn gợi ý...' : 'Tutor is typing a hint...'}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => {
                  const lastUser = [...(activeConv?.messages || [])]
                    .reverse()
                    .find((m) => m.role === 'user');
                  if (lastUser) sendMessage(lastUser.text);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-700 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {lang === 'vi' ? 'Thử lại' : 'Retry'}
              </button>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Full solution button */}
        {activeConv && activeConv.messages.length > 0 && !isLoading && (
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                sendMessage(
                  lang === 'vi'
                    ? 'Cho mình xem lời giải đầy đủ nhé.'
                    : 'Please show me the full solution.',
                  true
                )
              }
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 hover:bg-sky-100 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {lang === 'vi' ? 'Cho mình xem lời giải' : 'Show me the full solution'}
            </button>
          </div>
        )}

        {/* Math symbol toolbar + live preview + composer */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-2.5">
          {/* Symbol toolbar */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {MATH_SYMBOLS.map((sym) => (
              <button
                key={sym.label}
                type="button"
                onClick={() => handleInsertSymbol(sym.insert, sym.offset)}
                className="min-h-[34px] min-w-[36px] px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                title={sym.insert}
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* Live KaTeX preview */}
          {hasPreviewMath && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
              <div className="text-[11px] font-semibold text-slate-400 mb-0.5">
                {lang === 'vi' ? 'Xem trước công thức:' : 'Formula preview:'}
              </div>
              <RichText text={previewNormalized} />
            </div>
          )}

          {/* Composer */}
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi (có thể gõ x^2, sqrt(x), x>=2 hoặc LaTeX trong $...$)...'
                  : 'Type your question (supports x^2, sqrt(x), x>=2, or LaTeX in $...$)...'
              }
              className="flex-1 min-h-[48px] max-h-36 p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 resize-y"
            />
            <button
              type="button"
              disabled={!input.trim() || isLoading}
              onClick={() => sendMessage(input)}
              className="min-h-[48px] px-4 rounded-lg bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 text-sm font-semibold shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'vi' ? 'Gửi' : 'Send'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
