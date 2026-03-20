import React, { useState } from "react";
import { CheckCircle, XCircle, ArrowRight, RotateCcw, Trophy } from "lucide-react";
import { db, auth, addDoc, collection, serverTimestamp, handleFirestoreError, OperationType } from "../firebase";
import { motion, AnimatePresence } from "motion/react";

interface Question {
  id: number;
  text: string;
  options: string[];
  correct: number;
}

interface Props {
  quizId: string;
  title: string;
  questions: Question[];
  onComplete?: (score: number, total: number) => void;
}

export const Quiz: React.FC<Props> = ({ quizId, title, questions, onComplete }) => {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const handleAnswer = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    const correct = index === questions[current].correct;
    setIsCorrect(correct);
    if (correct) setScore(prev => prev + 1);
  };

  const nextQuestion = async () => {
    if (current < questions.length - 1) {
      setCurrent(prev => prev + 1);
      setSelected(null);
      setIsCorrect(null);
    } else {
      setShowResult(true);
      if (auth.currentUser) {
        const path = 'quizResults';
        try {
          await addDoc(collection(db, path), {
            uid: auth.currentUser.uid,
            quizId,
            score,
            total: questions.length,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
      onComplete?.(score, questions.length);
    }
  };

  const resetQuiz = () => {
    setCurrent(0);
    setScore(0);
    setShowResult(false);
    setSelected(null);
    setIsCorrect(null);
  };

  if (showResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-12 rounded-[40px] shadow-xl text-center max-w-md mx-auto border border-black/5"
      >
        <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-yellow-400/20">
          <Trophy size={40} />
        </div>
        <h3 className="text-3xl font-serif font-bold mb-2">Quiz Complete!</h3>
        <p className="text-gray-500 mb-8">You scored {score} out of {questions.length}</p>
        <div className="text-5xl font-serif font-bold text-[#5A5A40] mb-8">
          {Math.round((score / questions.length) * 100)}%
        </div>
        <div className="flex gap-4">
          <button
            onClick={resetQuiz}
            className="flex-grow flex items-center justify-center gap-2 py-4 rounded-2xl border border-[#5A5A40] text-[#5A5A40] hover:bg-[#5A5A40]/5 transition-all font-medium"
          >
            <RotateCcw size={18} /> Try Again
          </button>
        </div>
      </motion.div>
    );
  }

  const q = questions[current];

  return (
    <div className="max-w-2xl mx-auto bg-white p-10 rounded-[40px] shadow-xl border border-black/5">
      <div className="flex justify-between items-center mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
          Question {current + 1} of {questions.length}
        </span>
        <div className="h-2 w-32 bg-[#f5f5f0] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#5A5A40] transition-all duration-500" 
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <h3 className="text-2xl font-serif font-bold mb-8 leading-tight">{q.text}</h3>

      <div className="space-y-4 mb-10">
        {q.options.map((option, i) => (
          <button
            key={i}
            onClick={() => handleAnswer(i)}
            disabled={selected !== null}
            className={`w-full p-6 rounded-3xl text-left transition-all flex items-center justify-between group ${
              selected === i
                ? isCorrect
                  ? "bg-emerald-50 border-2 border-emerald-500 text-emerald-700"
                  : "bg-red-50 border-2 border-red-500 text-red-700"
                : selected !== null && i === q.correct
                ? "bg-emerald-50 border-2 border-emerald-500 text-emerald-700"
                : "bg-[#f5f5f0] hover:bg-gray-200 text-gray-700"
            }`}
          >
            <span className="font-medium">{option}</span>
            {selected === i && (
              isCorrect ? <CheckCircle size={24} /> : <XCircle size={24} />
            )}
            {selected !== null && i === q.correct && i !== selected && (
              <CheckCircle size={24} className="text-emerald-500" />
            )}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selected !== null && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={nextQuestion}
            className="w-full bg-[#5A5A40] text-white py-4 rounded-2xl font-medium hover:bg-[#4A4A30] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#5A5A40]/20"
          >
            {current === questions.length - 1 ? "Finish Quiz" : "Next Question"} <ArrowRight size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
