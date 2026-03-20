import React, { useState } from "react";
import { Star, Send } from "lucide-react";
import { db, auth, addDoc, collection, serverTimestamp, handleFirestoreError, OperationType } from "../firebase";

interface Props {
  sectionId: string;
}

export const SectionFeedback: React.FC<Props> = ({ sectionId }) => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    setLoading(true);
    const path = 'feedback';
    try {
      await addDoc(collection(db, path), {
        sectionId,
        rating,
        comment,
        uid: auth.currentUser?.uid || null,
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-white/50 p-8 rounded-[32px] text-center border border-black/5">
        <h4 className="text-xl font-serif font-bold text-[#5A5A40] mb-2">Thank you!</h4>
        <p className="text-sm text-gray-500">Your feedback helps us improve the platform.</p>
      </div>
    );
  }

  return (
    <div className="bg-white/50 p-8 rounded-[32px] border border-black/5">
      <h4 className="text-xl font-serif font-bold mb-4">Was this section helpful?</h4>
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                size={24}
                className={`${
                  (hover || rating) >= star ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                } transition-colors`}
              />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional: Tell us more..."
          className="w-full p-4 rounded-2xl bg-white border border-black/5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-[#5A5A40]/20 min-h-[80px]"
        />
        <button
          type="submit"
          disabled={rating === 0 || loading}
          className="bg-[#5A5A40] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#4A4A30] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? "Submitting..." : "Send Feedback"} <Send size={14} />
        </button>
      </form>
    </div>
  );
};
