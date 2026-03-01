import React, { useState } from 'react';
import { getEducationalAnswer } from '../services/geminiService';

const ARTICLES = [
  {
    title: "Understanding eGFR",
    desc: "What is estimated Glomerular Filtration Rate and why it matters.",
    icon: "🔬",
    category: "Clinical",
    url: "https://www.kidney.org/kidney-topics/estimated-glomerular-filtration-rate-egfr"
  },
  {
    title: "Renal Diet Basics",
    desc: "Managing sodium, potassium, and phosphorus intake effectively.",
    icon: "🍎",
    category: "Nutrition",
    url: "https://nephcure.org/managing-rkd/diet-and-nutrition/renal-diet/"
  },
  {
    title: "CKD & Blood Pressure",
    desc: "The critical link between heart health and kidney function.",
    icon: "💓",
    category: "Lifestyle",
    url: "https://www.kidney.org/kidney-topics/heart-and-kidney-connection"
  },
  {
    title: "Managing Fatigue",
    desc: "Coping with anemia and tiredness in kidney disease.",
    icon: "⚡",
    category: "Wellness",
    url: "https://www.kidney.org.uk/living-with-fatigue-fatigue-management-for-people-with-kidney-disease"
  }
];

const QUICK_QUESTIONS = [
  "What foods should I avoid in Stage 3?",
  "How much water should I drink daily?",
  "What does a high creatinine level mean?",
  "Can CKD be reversed?"
];

const EducationModule: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent | string) => {
    if (typeof e !== 'string') e.preventDefault();
    const query = typeof e === 'string' ? e : question;

    if (!query.trim()) return;

    setQuestion(query);
    setLoading(true);
    setAnswer('');

    const res = await getEducationalAnswer(query);
    setAnswer(res || "I'm sorry, I couldn't find an answer to that. Please consult your physician.");
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">

      {/* Hero Section */}
      <div className="relative bg-slate-900 rounded-[2.5rem] p-10 md:p-16 overflow-hidden text-white shadow-2xl">
        <div className="relative z-10 max-w-2xl">
          <span className="text-teal-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">
            Knowledge Hub
          </span>

          <h2 className="text-4xl md:text-5xl font-black leading-tight mb-6">
            Empowering your <span className="text-teal-400">Renal Journey</span> with AI.
          </h2>

          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            Access evidence-based insights, personalized nutrition guides, and clinical explanations powered by medical-grade AI.
          </p>

          {/* Ask AI */}
          <form onSubmit={handleAsk} className="relative group">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about CKD management..."
              className="w-full bg-white/10 border border-white/20 rounded-2xl px-6 py-5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-teal-500 transition-all backdrop-blur-md"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-3 top-3 bottom-3 px-6 bg-teal-500 text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-teal-400 transition-all disabled:opacity-50 active:scale-95"
            >
              {loading ? 'Analyzing...' : 'Ask AI'}
            </button>
          </form>

          {/* Quick Questions */}
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase mr-2 py-1">
              Try:
            </span>
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => handleAsk(q)}
                className="text-[10px] font-black text-slate-300 bg-white/5 px-3 py-1.5 rounded-full hover:bg-white/10 border border-white/5 transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Response */}
      {(loading || answer) && (
        <div className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase mb-4">
            Assistant Insights
          </h3>

          {loading ? (
            <p className="text-slate-500">Analyzing...</p>
          ) : (
            <>
              <p className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap">
                {answer}
              </p>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase italic">
                  Disclaimer: AI information for reference only. Always consult your nephrologist.
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Article Cards */}
      <div className="space-y-6">
        <h3 className="text-xl font-black text-slate-900">
          📚 Featured Learning Pathways
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ARTICLES.map((art, idx) => (
            <div
              key={idx}
              onClick={() => window.open(art.url, "_blank")}
              className="group bg-white p-6 rounded-[2rem] border border-slate-200 hover:border-teal-500 hover:shadow-xl hover:shadow-teal-900/5 transition-all cursor-pointer"
            >
              <div className="text-3xl mb-4">{art.icon}</div>

              <span className="text-[9px] font-black text-teal-600 bg-teal-50 px-2 py-1 rounded-md uppercase tracking-widest mb-3 inline-block">
                {art.category}
              </span>

              <h4 className="font-black text-slate-900 text-lg mb-2">
                {art.title}
              </h4>

              <p className="text-slate-500 text-xs leading-relaxed mb-4">
                {art.desc}
              </p>

              <div className="text-teal-600 text-[10px] font-black uppercase tracking-widest">
                Start Module →
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default EducationModule;