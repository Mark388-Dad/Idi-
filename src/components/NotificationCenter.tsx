import React, { useState, useEffect } from "react";
import { Bell, X, Info, MessageSquare, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { db, collection, query, where, onSnapshot, doc, updateDoc, deleteDoc, auth } from "../firebase";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'post' | 'update' | 'system';
  read: boolean;
  createdAt: any;
}

export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "notifications"),
      where("uid", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[];
      
      // Sort by date manually if needed, or use orderBy in query (requires index)
      notifs.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      
      setNotifications(notifs);
      setHasUnread(notifs.some(n => !n.read));
    });

    return () => unsubscribe();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, "notifications", id), { read: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(db, "notifications", id));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'post': return <MessageSquare size={16} className="text-emerald-500" />;
      case 'update': return <Info size={16} className="text-amber-500" />;
      default: return <AlertCircle size={16} className="text-indigo-500" />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-black/5 transition-colors"
      >
        <Bell size={20} className={hasUnread ? "text-emerald-600" : "text-gray-600"} />
        {hasUnread && (
          <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)} 
            />
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-4 w-80 bg-white rounded-[32px] shadow-2xl border border-emerald-100 z-50 overflow-hidden"
            >
              <div className="p-6 border-b border-emerald-50 flex items-center justify-between bg-emerald-50/50">
                <h3 className="font-serif font-black text-emerald-900 text-lg">Notifications</h3>
                <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-emerald-900/50 hover:text-emerald-900 shadow-sm transition-all">
                  <X size={16} />
                </button>
              </div>

              <div className="max-h-[400px] overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {notifications.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-200 mx-auto mb-4">
                      <Bell size={32} />
                    </div>
                    <p className="text-slate-400 font-serif italic text-sm">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <motion.div 
                      key={n.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-4 rounded-2xl transition-all cursor-pointer group relative ${n.read ? 'bg-white hover:bg-slate-50' : 'bg-emerald-50/50 border-l-4 border-emerald-500 shadow-sm'}`}
                      onClick={() => markAsRead(n.id)}
                    >
                      <div className="flex gap-4">
                        <div className="mt-1 shrink-0">{getIcon(n.type)}</div>
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm font-serif font-black text-slate-900 truncate ${n.read ? 'opacity-70' : ''}`}>{n.title}</h4>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2 font-serif italic leading-relaxed">{n.message}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                              {n.createdAt?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {!n.read && <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />}
                          </div>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(n.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-full bg-rose-50 text-rose-400 hover:text-rose-600 hover:bg-rose-100 flex items-center justify-center transition-all"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
