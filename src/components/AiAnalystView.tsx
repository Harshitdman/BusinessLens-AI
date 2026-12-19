import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { DEMO_QUESTIONS } from '../data/demoDataset';
import { askAiAnalyst, explainLikeTen } from '../services/aiClient';
import { ChatMessage, ComputedBusinessAnalytics, LanguagePreference } from '../types/business';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface AiAnalystViewProps {
  analytics: ComputedBusinessAnalytics;
  language: LanguagePreference;
  onChangeLanguage: (lang: LanguagePreference) => void;
  voiceLang: 'hi-IN' | 'en-IN';
  initialQuestion?: string | null;
  onConsumeInitialQuestion: () => void;
}

export const AiAnalystView: React.FC<AiAnalystViewProps> = ({
  analytics,
  language,
  onChangeLanguage,
  voiceLang,
  initialQuestion,
  onConsumeInitialQuestion,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Namaste! Main aapka Business Lens AI Analyst hoon. ${analytics.businessName} ke ${analytics.totalRows} rows analyze ho chuke hain. Aap Hindi, Hinglish ya English mein kuch bhi pooch sakte hain — type karke ya mic button dabakar.`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setVoiceError(null);

    try {
      const answer = await askAiAnalyst({
        question: trimmed,
        language,
        analytics,
        history: messages,
      });

      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: answer,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errText = err instanceof Error ? err.message : 'Unable to reach AI Analyst.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errText,
          error: true,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuestion) {
      const q = initialQuestion;
      onConsumeInitialQuestion();
      void sendQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  const handleExplainSimple = async (msgId: string, originalText: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, isLoadingSimple: true } : m))
    );
    try {
      const explanation = await explainLikeTen({
        topic: 'AI Analyst Response',
        content: originalText,
        analytics,
      });
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, simpleHindiText: explanation, isLoadingSimple: false } : m
        )
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to simplify.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId ? { ...m, simpleHindiText: `Error: ${msg}`, isLoadingSimple: false } : m
        )
      );
    }
  };

  const toggleVoiceInput = () => {
    setVoiceError(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceError('Voice recognition is not supported in this browser. Please type your question or use Chrome.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = voiceLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = (event) => {
      setVoiceError(`Voice input error: ${event.error}. Please check microphone permission.`);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const toggleSpeak = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      setVoiceError('Text-to-speech is not supported in this browser.');
      return;
    }
    if (speakingId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const hasDevanagari = /[\u0900-\u097F]/.test(text);
    utter.lang = hasDevanagari ? 'hi-IN' : 'en-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Ask Your AI Analyst
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Powered by Gemini · Grounded strictly in {analytics.businessName}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg self-start">
          {(['hinglish', 'hindi', 'english'] as LanguagePreference[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLanguage(lang)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                language === lang
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Ready-Made Demo / Starter Questions */}
      <div className="flex flex-wrap gap-2">
        {DEMO_QUESTIONS.map((item) => (
          <button
            key={item.question}
            type="button"
            disabled={loading}
            onClick={() => void sendQuestion(item.question)}
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-emerald-600 transition-colors cursor-pointer disabled:opacity-50"
          >
            {item.question}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col h-[540px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] lg:max-w-[75%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-slate-900 text-white dark:bg-emerald-600'
                    : msg.error
                      ? 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300'
                      : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.text}

                {msg.simpleHindiText && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200">
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                      सरल हिंदी (Explain Like I’m 10):
                    </div>
                    {msg.simpleHindiText}
                  </div>
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400 dark:text-slate-500">
                <span className="font-mono">{msg.timestamp}</span>
                {msg.role === 'assistant' && !msg.error && (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg.id, msg.simpleHindiText ?? msg.text)}
                      className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {speakingId === msg.id ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Stop</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={msg.isLoadingSimple}
                      onClick={() => void handleExplainSimple(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 hover:text-emerald-600 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {msg.isLoadingSimple ? 'Simplifying...' : 'Explain Like I’m 10'}
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-500">
                Analyzing verified business numbers...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
          {voiceError && (
            <div className="text-xs text-red-600 dark:text-red-400 px-1">{voiceError}</div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title={isListening ? 'Stop listening' : `Speak in ${voiceLang}`}
              className={`p-2.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                isListening
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isListening
                  ? 'Listening... speak in Hindi, Hinglish, or English'
                  : 'Ask: "Is month kitna profit hua?" or "Kaunsa stock khatam hone wala hai?"'
              }
              className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
