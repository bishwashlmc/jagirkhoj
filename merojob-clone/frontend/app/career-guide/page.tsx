'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Award, CheckCircle, ArrowRight, Sparkles, FileText, Check, Percent } from 'lucide-react';

const ARTICLES = [
  {
    id: '1',
    title: 'Cracking Tech Interviews in Kathmandu: A Practical Guide',
    desc: 'The software industry in Nepal is growing rapidly. Learn what tech leads at companies like WorldLink, LogPoint, and others look for in technical rounds.',
    category: 'Interview Prep',
    readTime: '5 min read',
    date: 'July 2026',
    emoji: '💻'
  },
  {
    id: '2',
    title: 'How to Write an ATS-Friendly CV for Nepalese Employers',
    desc: 'Many local companies are adopting automated parsing systems. Discover the core keywords and clean structures needed to bypass electronic resume filters.',
    category: 'CV Writing',
    readTime: '6 min read',
    date: 'June 2026',
    emoji: '📄'
  },
  {
    id: '3',
    title: 'Corporate Careers vs. Lok Sewa: Finding Your Fit',
    desc: 'An objective analysis of civil service stability versus high-growth corporate sectors in Nepal to help fresh graduates choose their academic path.',
    category: 'Career Advice',
    readTime: '8 min read',
    date: 'May 2026',
    emoji: '🏛️'
  }
];

export default function CareerGuidePage() {
  // Score Calculator State
  const [calculatorAnswers, setCalculatorAnswers] = useState<Record<string, boolean>>({
    hasPdf: false,
    hasSkills: false,
    hasExp: false,
    hasSummary: false,
  });
  const [showScore, setShowScore] = useState(false);

  const calculateScore = () => {
    let score = 0;
    if (calculatorAnswers.hasPdf) score += 25;
    if (calculatorAnswers.hasSkills) score += 25;
    if (calculatorAnswers.hasExp) score += 25;
    if (calculatorAnswers.hasSummary) score += 25;
    return score;
  };

  const getScoreVerdict = (score: number) => {
    if (score === 100) return { text: 'Excellent! Your resume is fully complete.', color: 'text-green-600 bg-green-50 dark:bg-green-950/20' };
    if (score >= 75) return { text: 'Good, but you can improve your candidate visibility by filling out the remaining details.', color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/20' };
    if (score >= 50) return { text: 'Fair. You are missing key parameters that local hiring recruiters filter for.', color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' };
    return { text: 'Weak. We highly recommend completing your profile to avoid being filtered out automatically.', color: 'text-red-600 bg-red-50 dark:bg-red-950/20' };
  };

  const score = calculateScore();
  const verdict = getScoreVerdict(score);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="mb-10 text-center md:text-left">
        <span className="inline-flex items-center gap-1 bg-red-50 dark:bg-red-500/10 text-[#E63946] dark:text-red-400 text-xs font-bold px-3 py-1 rounded-full border border-red-100/50">
          <Sparkles size={12} /> Candidate Resource Center
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-3">Career Guide & Resources</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Get expert tips to level up your professional profile in Nepal</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle Column: Articles Directory */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-2">
            <BookOpen size={18} className="text-[#E63946]" /> Recommended Reading
          </h2>
          
          <div className="grid grid-cols-1 gap-4">
            {ARTICLES.map((article) => (
              <div key={article.id} className="bg-white dark:bg-gray-850 border border-gray-200/60 dark:border-gray-700/80 rounded-2xl p-6 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-750 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    {article.emoji}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E63946] bg-red-50 dark:bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-100/40">
                        {article.category}
                      </span>
                      <span className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">· {article.readTime}</span>
                    </div>
                    
                    <h3 className="text-base font-bold text-gray-900 dark:text-white hover:text-[#E63946] dark:hover:text-red-400 transition-colors">
                      {article.title}
                    </h3>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5 leading-relaxed">
                      {article.desc}
                    </p>
                    
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50 dark:border-gray-800">
                      <span className="text-[11px] text-gray-400 font-semibold">{article.date}</span>
                      <button className="text-xs font-bold text-[#E63946] dark:text-red-450 hover:underline flex items-center gap-0.5 cursor-pointer">
                        Read Article <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive Resume Calculator Widget (UX Tool) */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-850 border border-gray-200/60 dark:border-gray-700/80 rounded-2xl p-6 shadow-xs sticky top-20">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5 mb-3 uppercase tracking-wider">
              <Award size={16} className="text-[#E63946]" /> Resume Score Calculator
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-6 font-medium">
              Answer these quick questions to check the visibility strength of your profile resume against employer search configurations.
            </p>

            {/* Checklist */}
            <div className="space-y-3.5">
              {[
                { key: 'hasPdf', label: 'Have you uploaded/attached a secure PDF resume?' },
                { key: 'hasSkills', label: 'Do you have 3+ skills listed in your profile?' },
                { key: 'hasExp', label: 'Have you filled out your years of work experience?' },
                { key: 'hasSummary', label: 'Have you written a clear highest education degree?' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setCalculatorAnswers({
                      ...calculatorAnswers,
                      [item.key]: !calculatorAnswers[item.key]
                    });
                    setShowScore(true);
                  }}
                  className="w-full flex items-start gap-3 text-left group cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                    calculatorAnswers[item.key]
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 dark:border-gray-600 group-hover:border-[#E63946]'
                  }`}>
                    {calculatorAnswers[item.key] && <Check size={12} strokeWidth={3} />}
                  </div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 select-none">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Interactive Calculator Score Ring */}
            {showScore && (
              <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 text-center animate-slide-in">
                <div className="inline-flex items-center gap-1.5 justify-center mb-4">
                  <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{score}</span>
                  <span className="text-sm font-bold text-gray-400 flex items-center"><Percent size={14} /> Strength</span>
                </div>
                
                {/* Score progress bar */}
                <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden mb-4">
                  <div 
                    className="h-full bg-[#E63946] rounded-full transition-all duration-300"
                    style={{ width: `${score}%` }}
                  ></div>
                </div>

                <div className={`p-3.5 rounded-xl text-[11px] font-semibold leading-relaxed text-left border border-current/10 ${verdict.color}`}>
                  {verdict.text}
                </div>
                
                {score < 100 && (
                  <Link href="/profile" className="inline-block mt-4 text-xs font-bold text-[#E63946] hover:underline">
                    Edit Profile to complete your score →
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}