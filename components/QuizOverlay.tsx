
import React, { useState } from 'react';
import { QuizQuestion, WaveTopic } from '../types';
import { validateOpenAnswer } from '../services/geminiService';
import { Loader2, CheckCircle2, XCircle, Send } from 'lucide-react';

interface QuizOverlayProps {
  question: QuizQuestion | null;
  onClose: (isCorrect: boolean) => void;
  loading: boolean;
}

const QuizOverlay: React.FC<QuizOverlayProps> = ({ question, onClose, loading }) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [validating, setValidating] = useState(false);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
        <div className="text-center text-white p-8 rounded-xl backdrop-blur-md border border-cyan-500/30">
          <Loader2 className="w-12 h-12 animate-spin text-cyan-400 mx-auto mb-4" />
          <p className="font-orbitron text-xl">Accessing Physics Database...</p>
        </div>
      </div>
    );
  }

  if (!question) return null;

  const handleSubmitMCQ = (option: string) => {
    const isCorrect = option === question.correctAnswer;
    setFeedback({
      isCorrect,
      text: isCorrect ? "Correct! Excellent grasp of wave mechanics." : `Incorrect. ${question.explanation}`
    });
  };

  const handleSubmitOpen = async () => {
    if (!userAnswer.trim()) return;
    setValidating(true);
    try {
      const result = await validateOpenAnswer(question.question, question.correctAnswer, userAnswer);
      setFeedback({
        isCorrect: result.isCorrect,
        text: result.feedback
      });
    } catch (err) {
      console.error(err);
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900/90 border-2 border-cyan-500/50 rounded-2xl max-w-2xl w-full shadow-[0_0_50px_rgba(6,182,212,0.2)] overflow-hidden">
        {/* Header */}
        <div className="bg-cyan-600/20 px-6 py-4 border-b border-cyan-500/30 flex justify-between items-center">
          <div>
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest font-orbitron">Challenge Active</span>
            <h2 className="text-white text-xl font-orbitron">{question.topic} Analysis</h2>
          </div>
          <div className="text-cyan-400 font-bold">+{question.points} PTS</div>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-slate-100 text-lg mb-8 leading-relaxed">
            {question.question}
          </p>

          {!feedback ? (
            <div className="space-y-4">
              {question.type === 'MCQ' ? (
                <div className="grid grid-cols-1 gap-3">
                  {question.options?.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSubmitMCQ(opt)}
                      className="text-left px-5 py-3 rounded-lg border border-slate-700 bg-slate-800/50 hover:border-cyan-400 hover:bg-cyan-400/10 text-slate-300 transition-all"
                    >
                      <span className="inline-block w-8 text-cyan-500 font-bold">{String.fromCharCode(65 + i)}.</span>
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Enter your detailed calculation or explanation..."
                    className="w-full h-32 bg-slate-800 border border-slate-700 rounded-lg p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all"
                  />
                  <button
                    onClick={handleSubmitOpen}
                    disabled={validating}
                    className="flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 text-black font-bold py-3 px-6 rounded-lg transition-all"
                  >
                    {validating ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                    Submit Analysis
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={`p-6 rounded-xl border-2 ${feedback.isCorrect ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'}`}>
              <div className="flex items-start gap-4 mb-4">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="text-green-400 w-8 h-8 shrink-0" />
                ) : (
                  <XCircle className="text-red-400 w-8 h-8 shrink-0" />
                )}
                <div>
                  <h3 className={`text-xl font-bold ${feedback.isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                    {feedback.isCorrect ? 'Analysis Confirmed' : 'Analysis Denied'}
                  </h3>
                  <p className="text-slate-200 mt-2 leading-relaxed">
                    {feedback.text}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onClose(feedback.isCorrect)}
                className="w-full mt-4 bg-white text-black font-bold py-3 rounded-lg hover:bg-slate-200 transition-all"
              >
                Continue Mission
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizOverlay;
