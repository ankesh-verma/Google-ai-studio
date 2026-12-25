import { useState } from 'react';
import { Check, Copy, Mail, MessageSquare, Send, X } from 'lucide-react';

const RECIPIENT_EMAIL = 'ankeshv.584@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STORAGE_KEY = 'picklebox_queries_v1';

interface SubmittedQuery {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
  mailtoHref: string;
  plainText: string;
}

interface QueryWidgetProps {
  onNotify?: (message: string) => void;
}

const TOPICS = [
  'Order / Product Query',
  'Tester Box (4 × 100g)',
  'Bulk / Festive Gifting',
  'PCMC / Pune Pickup Slot',
  'Other',
];

function saveQueryLocally(entry: SubmittedQuery) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const list: SubmittedQuery[] = raw ? JSON.parse(raw) : [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([entry, ...list].slice(0, 20)));
  } catch {
    // ignore storage errors
  }
}

export function QueryWidget({ onNotify }: QueryWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedQuery | null>(null);
  const [copied, setCopied] = useState(false);

  const resetForm = () => {
    setName('');
    setEmail('');
    setTopic(TOPICS[0]);
    setMessage('');
    setError('');
    setSubmitted(null);
    setCopied(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 5) {
      setError('Please write a short message describing your query.');
      return;
    }

    const queryId = `Q-${Math.floor(1000 + Math.random() * 9000)}`;
    const subject = `Picklebox Query [${queryId}]: ${topic} — ${trimmedName}`;
    const plainText = [
      `Reference: ${queryId}`,
      `Name: ${trimmedName}`,
      `Reply-to Email: ${trimmedEmail}`,
      `Topic: ${topic}`,
      '',
      'Message:',
      trimmedMessage,
    ].join('\n');

    const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(plainText)}`;

    const record: SubmittedQuery = {
      id: queryId,
      name: trimmedName,
      email: trimmedEmail,
      topic,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
      mailtoHref,
      plainText,
    };

    saveQueryLocally(record);
    setError('');
    setSubmitted(record);

    // Launch the user's configured email client addressed to ankeshv.584@gmail.com
    const link = document.createElement('a');
    link.href = mailtoHref;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onNotify?.(`Query prepared for ${RECIPIENT_EMAIL}`);
  };

  const handleCopy = () => {
    if (!submitted) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(submitted.plainText).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="query-widget-title"
          className="w-[calc(100vw-2rem)] sm:w-[360px] max-h-[80vh] overflow-y-auto bg-[#FFFDFA] border border-[#E4BA82] shadow-xl rounded-sm animate-step-slide"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#E4BA82] bg-[#FFF6E5] flex items-start justify-between gap-3">
            <div>
              <h2
                id="query-widget-title"
                className="font-display text-lg font-medium text-[#26110E] leading-tight"
              >
                Send a query
              </h2>
              <p className="text-xs text-[#64382A] mt-0.5 truncate">
                To: {RECIPIENT_EMAIL}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-[#64382A] hover:text-[#26110E] transition-colors cursor-pointer"
              aria-label="Close query box"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {submitted ? (
            <div className="p-5 space-y-4">
              <div className="p-3.5 bg-[#FBE6D6] border border-[#E4BA82]">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B81D4E]">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Ready to send ({submitted.id})</span>
                </div>
                <p className="mt-1.5 text-xs text-[#64382A] leading-relaxed">
                  Your email draft to{' '}
                  <span className="font-medium text-[#26110E]">{RECIPIENT_EMAIL}</span> has
                  been opened in your mail app. If it did not launch automatically, use the
                  button below.
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href={submitted.mailtoHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" strokeWidth={1.75} />
                  <span>Open Email App</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 text-xs font-medium text-[#26110E] border border-[#E4BA82] hover:border-[#26110E] transition-colors rounded-sm cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#B81D4E]" strokeWidth={2.5} />
                      <span>Copied message text</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Copy message details</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="w-full text-xs font-medium text-[#64382A] hover:text-[#26110E] underline underline-offset-4 cursor-pointer"
              >
                Write another query
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 space-y-3.5" noValidate>
              <div>
                <label
                  htmlFor="query-name"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Your name
                </label>
                <input
                  id="query-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Priya Joshi"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] text-[#26110E] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>

              <div>
                <label
                  htmlFor="query-email"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Your email
                </label>
                <input
                  id="query-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="you@example.com"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] text-[#26110E] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>

              <div>
                <label
                  htmlFor="query-topic"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Topic
                </label>
                <select
                  id="query-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] text-[#26110E] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                >
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="query-message"
                  className="block text-xs font-medium text-[#26110E] mb-1"
                >
                  Message
                </label>
                <textarea
                  id="query-message"
                  rows={3}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Ask about ingredients, custom spice levels, bulk orders, or pickup..."
                  className="w-full px-3 py-2 text-sm bg-[#FFF6E5] border border-[#E4BA82] text-[#26110E] rounded-sm focus:outline-none focus:border-[#B81D4E]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#B52328]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Send Query</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* Right-corner toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close query form' : 'Open query form'}
        className="inline-flex items-center gap-2 h-11 px-4 text-sm font-medium text-[#FFF6E5] bg-[#B81D4E] hover:bg-[#92143B] border border-[#92143B] shadow-md rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B81D4E]"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" strokeWidth={1.75} />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
            <span>Query</span>
          </>
        )}
      </button>
    </div>
  );
}
