import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  Volume2,
  PhoneCall,
  MessageCircle,
  ArrowLeft,
  ArrowRight,
  Info,
} from 'lucide-react';
import ScreenShell from '@/components/ScreenShell';
import BottomBar from '@/components/BottomBar';
import ExitButton from '@/components/ExitButton';
import { LEARN_CARDS, CHAT_RULES, URGENT_WORDS } from '@/data/mockData';

export default function LearnScreen({
  t,
  lang,
  onNavigate,
  onBackHome,
  onExit,
  languageSwitcher,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [openCard, setOpenCard] = useState(null);
  const [listening, setListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [ttsNotice, setTtsNotice] = useState('');
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, urgent]);

  useEffect(() => {
    return () => {
      if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const answer = (text) => {
    const lower = text.toLowerCase();
    const isUrgent = URGENT_WORDS.some((w) => lower.includes(w));
    setUrgent(isUrgent);

    const rule = CHAT_RULES.find((r) => r.match.some((m) => lower.includes(m)));
    const reply = rule ? t[rule.answerKey] : t.chatFallback;
    const actionScreen = rule?.actionScreen || (isUrgent ? 'findHelp' : null);

    setMessages((m) => [
      ...m,
      { id: Date.now(), from: 'user', text },
      { id: Date.now() + 1, from: 'bot', text: reply, actionScreen },
    ]);
  };

  const send = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    answer(input.trim());
    setInput('');
  };

  const startVoiceInput = () => {
    setVoiceStatus('');
    if (lang === 'om' || lang === 'ti') {
      setVoiceStatus(t.speechUnsupportedForLang);
      return;
    }
    if (!SpeechRecognitionCtor) {
      setVoiceStatus(t.voiceUnsupported);
      return;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setVoiceStatus(t.voiceOfflineNotice);
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = lang === 'am' ? 'am-ET' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          setInput(transcript.trim());
        }
      };
      recognition.onerror = () => {
        setListening(false);
        setVoiceStatus(t.voiceUnsupported);
      };
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setVoiceStatus(t.voiceUnsupported);
    }
  };

  const speakText = (textToRead) => {
    setTtsNotice('');
    if (typeof speechSynthesis === 'undefined') {
      setTtsNotice(t.ttsUnsupported);
      return;
    }
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
    const targetLang = lang === 'am' ? 'am' : 'en';
    const matchingVoice = voices.find((v) => v.lang.toLowerCase().startsWith(targetLang));
    if (lang === 'am' && !matchingVoice) {
      setTtsNotice(t.ttsAmharicFallback);
    } else if (lang === 'om' || lang === 'ti') {
      setTtsNotice(t.speechUnsupportedForLang);
    }

    const utter = new SpeechSynthesisUtterance(textToRead);
    utter.lang = lang === 'am' ? 'am-ET' : 'en-US';
    if (matchingVoice) utter.voice = matchingVoice;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    speechSynthesis.speak(utter);
  };

  const readLastReply = () => {
    const last = [...messages].reverse().find((m) => m.from === 'bot');
    if (last) {
      speakText(last.text);
    } else {
      speakText(t.learnHint);
    }
  };

  const quickQuestions = [
    t.cardWhatGbv,
    t.cardRights,
    t.cardWhereHelp,
    t.cardHelpFriend,
  ];

  return (
    <ScreenShell
      footer={t.footerNote}
      language={languageSwitcher}
      topRight={<ExitButton onExit={onExit} t={t} />}
      bottom={<BottomBar t={t} />}
    >
      <button
        type="button"
        onClick={onBackHome}
        className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-teal mb-3 min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.back}
      </button>

      <h1 className="text-2xl font-bold text-teal-dark font-ethiopic mb-1">{t.learnTitle}</h1>
      <p className="text-sm text-stone-600 mb-3 leading-relaxed">{t.learnHint}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {quickQuestions.map((q) => (
          <button
            type="button"
            key={q}
            onClick={() => answer(q)}
            className="rounded-full bg-white border border-teal/20 px-3 py-1.5 text-xs font-medium text-teal-dark hover:bg-teal-light transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {urgent && (
        <div className="rounded-card bg-danger/10 border border-danger/30 p-4 mb-4 space-y-2 fade-in">
          <div className="flex items-start gap-2.5">
            <PhoneCall className="w-5 h-5 text-danger shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-danger leading-relaxed">{t.urgentCard}</p>
          </div>
          <div className="flex gap-2">
            <a
              href="tel:991"
              className="flex-1 rounded-full bg-danger py-2 text-center text-xs font-semibold text-white"
            >
              {t.policeShortLabel}
            </a>
            <a
              href="tel:7711"
              className="flex-1 rounded-full bg-teal py-2 text-center text-xs font-semibold text-white"
            >
              {t.helplineShortLabel}
            </a>
          </div>
        </div>
      )}

      {messages.length > 0 && (
        <div className="flex flex-col gap-3 mb-4 max-h-[38vh] overflow-y-auto">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`rounded-card px-4 py-3 max-w-[88%] text-sm leading-relaxed ${
                  m.from === 'user'
                    ? 'bg-teal text-white'
                    : 'bg-white border border-teal/15 text-stone-700'
                }`}
              >
                <p>{m.text}</p>
                {m.from === 'bot' && m.actionScreen && (
                  <button
                    type="button"
                    onClick={() => onNavigate(m.actionScreen)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal underline"
                  >
                    <span>{t[m.actionScreen] || t.findHelp}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}

      <form onSubmit={send} className="flex gap-2 mb-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chatPlaceholder}
          maxLength={300}
          className="flex-1 min-h-[48px] rounded-full border border-teal/25 bg-white px-4 text-sm text-teal-dark outline-none focus:border-teal transition-colors duration-200"
        />
        <button
          type="button"
          onClick={startVoiceInput}
          title={t.voiceInput}
          aria-label={t.voiceInput}
          className={`min-h-[48px] min-w-[48px] rounded-full border border-teal/25 flex items-center justify-center transition-colors duration-200 ${
            listening ? 'bg-danger text-white border-danger animate-pulse' : 'bg-white text-teal hover:bg-teal-light'
          }`}
        >
          <Mic className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={readLastReply}
          title={t.readAloud}
          aria-label={t.readAloud}
          className={`min-h-[48px] min-w-[48px] rounded-full border border-teal/25 flex items-center justify-center transition-colors duration-200 ${
            speaking ? 'bg-teal text-white' : 'bg-white text-teal hover:bg-teal-light'
          }`}
        >
          <Volume2 className="w-5 h-5" />
        </button>
        <button
          type="submit"
          title={t.chatSend}
          aria-label={t.chatSend}
          className="min-h-[48px] min-w-[48px] rounded-full bg-teal text-white hover:bg-teal-dark transition-colors duration-200 flex items-center justify-center"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>

      {voiceStatus && (
        <p className="text-xs text-stone-600 bg-gold-light/70 rounded-card p-2.5 mb-2 flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-gold-dark shrink-0 mt-0.5" />
          <span>{voiceStatus}</span>
        </p>
      )}
      {ttsNotice && (
        <p className="text-xs text-stone-600 bg-gold-light/70 rounded-card p-2.5 mb-2">
          {ttsNotice}
        </p>
      )}

      <p className="text-xs text-stone-500 text-center mb-5">{t.chatDisclaimer}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LEARN_CARDS.map((c) => (
          <div
            key={c.id}
            className="rounded-card bg-white border border-teal/15 p-4 transition-all duration-200"
          >
            <button
              type="button"
              onClick={() => setOpenCard(openCard === c.id ? null : c.id)}
              className="w-full text-left"
            >
              <MessageCircle className="w-4 h-4 text-gold-dark mb-1.5" />
              <span className="block text-base font-semibold text-teal-dark leading-snug">
                {t[c.titleKey]}
              </span>
            </button>
            {openCard === c.id && (
              <div className="mt-2 space-y-2 fade-in">
                <p className="text-sm text-stone-600 leading-relaxed">{t[c.bodyKey]}</p>
                <button
                  type="button"
                  onClick={() => speakText(`${t[c.titleKey]}. ${t[c.bodyKey]}`)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal underline"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  {t.readAloud}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </ScreenShell>
  );
}
