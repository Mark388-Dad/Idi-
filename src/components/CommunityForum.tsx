import React, { useState, useEffect } from "react";
import { MessageCircle, Send, Trash2, User as UserIcon, Clock } from "lucide-react";
import { db, auth, collection, addDoc, onSnapshot, query, orderBy, limit, serverTimestamp, handleFirestoreError, OperationType } from "../firebase";
import { motion, AnimatePresence } from "motion/react";

interface Post {
  id: string;
  uid: string;
  authorName: string;
  authorPhoto: string;
  content: string;
  createdAt: any;
}

export const CommunityForum: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const path = 'posts';
    const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Post[];
      setPosts(fetchedPosts);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim() || !auth.currentUser) return;

    setLoading(true);
    const path = 'posts';
    try {
      await addDoc(collection(db, path), {
        uid: auth.currentUser.uid,
        authorName: auth.currentUser.displayName || "Anonymous",
        authorPhoto: auth.currentUser.photoURL || "",
        content: newPost.trim(),
        createdAt: serverTimestamp(),
      });
      setNewPost("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5">
        <h3 className="text-2xl font-serif font-bold mb-6 flex items-center gap-3">
          <MessageCircle className="text-[#5A5A40]" /> Community Discussion
        </h3>
        
        {auth.currentUser ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              value={newPost}
              onChange={(e) => setNewPost(e.target.value)}
              placeholder="Share your experience or ask for advice..."
              className="w-full p-6 rounded-3xl bg-[#f5f5f0] border-none text-sm focus:ring-2 focus:ring-[#5A5A40]/20 outline-none min-h-[120px] resize-none"
              maxLength={1000}
            />
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400">{newPost.length}/1000 characters</span>
              <button
                type="submit"
                disabled={!newPost.trim() || loading}
                className="bg-[#5A5A40] text-white px-8 py-3 rounded-full font-medium hover:bg-[#4A4A30] transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#5A5A40]/20"
              >
                {loading ? "Posting..." : "Post Message"} <Send size={16} />
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-8 bg-[#f5f5f0] rounded-3xl">
            <p className="text-gray-500 italic">Please sign in to join the conversation.</p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {posts.map((post) => (
            <motion.div
              layout
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5 group"
            >
              <div className="flex gap-4 items-start">
                <div className="flex-shrink-0">
                  {post.authorPhoto ? (
                    <img src={post.authorPhoto} alt={post.authorName} className="w-12 h-12 rounded-2xl object-cover border-2 border-[#f5f5f0]" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[#f5f5f0] flex items-center justify-center text-[#5A5A40]">
                      <UserIcon size={24} />
                    </div>
                  )}
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-serif font-bold text-lg">{post.authorName}</h4>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Clock size={12} /> {post.createdAt?.toDate().toLocaleString() || "Just now"}
                      </span>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {posts.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-gray-200">
            <p className="text-gray-500 font-serif text-xl italic">No discussions yet. Be the first to share!</p>
          </div>
        )}
      </div>
    </div>
  );
};
