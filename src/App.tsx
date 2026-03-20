import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  School, 
  BookOpen, 
  Heart, 
  Library, 
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Handshake,
  Compass,
  Lightbulb,
  Quote,
  User as UserIcon,
  LogIn,
  LayoutDashboard
} from "lucide-react";
import { useState, useEffect } from "react";
import { auth, googleProvider, signInWithPopup, onAuthStateChanged, User, db, doc, updateDoc, arrayUnion, arrayRemove, handleFirestoreError, OperationType, onSnapshot } from "./firebase";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { SectionFeedback } from "./components/SectionFeedback";
import { ResourceLibrary } from "./components/ResourceLibrary";
import { CommunityForum } from "./components/CommunityForum";
import { UserProfile } from "./components/UserProfile";
import { Quiz } from "./components/Quiz";
import { NotificationCenter } from "./components/NotificationCenter";
import { collection, query, orderBy, limit, onSnapshot as onSnapshotPosts, addDoc, serverTimestamp } from "./firebase";

const SECTIONS = [
  { id: 'home', label: 'Home', icon: Compass },
  { id: 'friendships', label: 'Friendships', icon: Users },
  { id: 'school-life', label: 'School Life', icon: School },
  { id: 'academics', label: 'Academics', icon: BookOpen },
  { id: 'wellbeing', label: 'Wellbeing', icon: Heart },
  { id: 'forum', label: 'Community', icon: MessageCircle },
  { id: 'resources', label: 'Resources', icon: Library },
];

const QUOTES = [
  "No one is useless in this world who lightens the burdens of another. — Charles Dickens",
  "To the world you may be one person, but to one person you may be the world. — Dr. Seuss",
  "Kindness is the language which the deaf can hear and the blind can see. — Mark Twain",
  "We rise by lifting others. — Robert Ingersoll",
  "Alone we can do so little; together we can do so much. — Helen Keller"
];

const SCHOOL_LIFE_QUIZ = [
  { id: 1, text: "What is the best way to meet people with similar interests?", options: ["Staying in the library", "Joining clubs and sports", "Avoiding teachers", "Only talking to old friends"], correct: 1 },
  { id: 2, text: "Why is understanding school rules important?", options: ["It's not important", "It helps you feel more confident", "To get better grades", "To impress classmates"], correct: 1 },
  { id: 3, text: "How should you view teachers?", options: ["As enemies", "As people to avoid", "As a support system", "As only for grading"], correct: 2 },
  { id: 4, text: "What is a good way to handle a conflict with a peer?", options: ["Ignore them forever", "Talk it out calmly", "Start a rumor", "Wait for them to apologize first"], correct: 1 },
  { id: 5, text: "How can you help a new student feel welcome?", options: ["Ignore them", "Introduce yourself and offer a tour", "Tell them the school is too crowded", "Wait for them to talk to you"], correct: 1 }
];

const ACADEMICS_QUIZ = [
  { id: 1, text: "How does social integration support academic success?", options: ["By distracting you", "By opening new perspectives", "By making you popular", "It doesn't"], correct: 1 },
  { id: 2, text: "What should you do if you're stuck on a problem?", options: ["Give up", "Wait for the teacher", "Ask a classmate for help", "Ignore it"], correct: 2 },
  { id: 3, text: "Why form study groups?", options: ["To talk about sports", "To share the workload", "To deepen understanding through collaboration", "To copy homework"], correct: 2 },
  { id: 4, text: "What is 'active listening' in a classroom?", options: ["Just hearing the words", "Taking notes while daydreaming", "Focusing fully on the speaker and asking clarifying questions", "Waiting for your turn to speak"], correct: 2 },
  { id: 5, text: "How can teaching a concept to a peer help you?", options: ["It wastes your time", "It makes you look like a show-off", "It reinforces your own understanding", "It only helps the other person"], correct: 2 }
];

const WELLBEING_QUIZ = [
  { id: 1, text: "How does having a strong social circle affect stress?", options: ["It increases it", "It has no effect", "It helps reduce stress through support", "It makes you more anxious"], correct: 2 },
  { id: 2, text: "What is a sign of a healthy friendship?", options: ["Constant competition", "Feeling drained after talking", "Mutual respect and support", "Pressure to change who you are"], correct: 2 },
  { id: 3, text: "Why is it important to set boundaries in social life?", options: ["To be mean to others", "To protect your mental health and time", "To show you're in charge", "It's not important"], correct: 1 }
];

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setFavorites([]);
      return;
    }

    const docRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setFavorites(data.favorites || []);
      }
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    // Welcome notification for new users
    const checkWelcome = async () => {
      const welcomeKey = `welcome_notified_${user.uid}`;
      if (!localStorage.getItem(welcomeKey)) {
        try {
          // Welcome notification
          await addDoc(collection(db, "notifications"), {
            uid: user.uid,
            title: "Welcome to Lift Others Up! 🌟",
            message: "We're so glad you're here. Start by exploring the sections and join our supportive community forum.",
            type: "system",
            read: false,
            createdAt: serverTimestamp()
          });
          
          // Important Update notification
          await addDoc(collection(db, "notifications"), {
            uid: user.uid,
            title: "New Feature: Notification Center",
            message: "You can now receive real-time alerts for new forum posts and important community updates!",
            type: "update",
            read: false,
            createdAt: serverTimestamp()
          });

          // Community Tip notification
          await addDoc(collection(db, "notifications"), {
            uid: user.uid,
            title: "Community Tip: Be Kind",
            message: "Remember to always be supportive and empathetic when interacting in the forum. We rise by lifting others!",
            type: "system",
            read: false,
            createdAt: serverTimestamp()
          });

          localStorage.setItem(welcomeKey, 'true');
        } catch (error) {
          console.error("Error creating welcome notifications:", error);
        }
      }
    };
    checkWelcome();

    // Listen for new posts to notify the user
    const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"), limit(1));
    const unsubscribe = onSnapshotPosts(postsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const postData = change.doc.data();
          // Only notify if it's not the user's own post and it's recent (within last 10 seconds to avoid old post notifications on load)
          const isRecent = postData.createdAt && (Date.now() - postData.createdAt.toMillis() < 10000);
          if (postData.uid !== user.uid && isRecent) {
            addDoc(collection(db, "notifications"), {
              uid: user.uid,
              title: "New Community Post",
              message: `${postData.authorName} just shared something in the forum!`,
              type: "post",
              read: false,
              createdAt: serverTimestamp()
            });
          }
        }
      });
    });

    return () => unsubscribe();
  }, [user]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[#f5f5f0] flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-12 h-12 border-4 border-[#5A5A40] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[#5A5A40] font-serif italic">Loading your journey...</p>
        </motion.div>
      </div>
    );
  }

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const scrollToSection = (id: string) => {
    setShowProfile(false);
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const toggleFavorite = async (id: string) => {
    if (!user) {
      handleSignIn();
      return;
    }

    const path = `users/${user.uid}`;
    try {
      const docRef = doc(db, "users", user.uid);
      if (favorites.includes(id)) {
        await updateDoc(docRef, { favorites: arrayRemove(id) });
        setFavorites(prev => prev.filter(f => f !== id));
      } else {
        await updateDoc(docRef, { favorites: arrayUnion(id) });
        setFavorites(prev => [...prev, id]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleQuizComplete = async (sectionId: string, score: number, total: number) => {
    if (!user || score / total < 0.6) return; // Require 60% to pass

    const path = `users/${user.uid}`;
    try {
      const docRef = doc(db, "users", user.uid);
      await updateDoc(docRef, {
        [`progress.${sectionId}`]: true
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col">
        {/* Navigation */}
        <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-emerald-500/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-20 items-center">
              <div className="flex items-center gap-3 cursor-pointer group" onClick={() => scrollToSection('home')}>
                <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:rotate-12 transition-transform">
                  <Heart size={22} fill="currentColor" />
                </div>
                <span className="font-serif text-2xl font-black tracking-tight text-emerald-900">Lift Others Up</span>
              </div>
              <div className="hidden lg:flex space-x-8">
                {SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => scrollToSection(section.id)}
                    className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:text-emerald-500 ${
                      activeSection === section.id && !showProfile ? 'text-emerald-600 border-b-2 border-emerald-500' : 'text-slate-400'
                    }`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-4">
                {user && <NotificationCenter />}
                {isAuthReady && (
                  user ? (
                    <button 
                      onClick={() => setShowProfile(!showProfile)}
                      className={`flex items-center gap-3 p-1.5 pr-5 rounded-full transition-all shadow-sm ${showProfile ? 'bg-emerald-600 text-white shadow-emerald-600/20' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-600'}`}
                    >
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.displayName || ""} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm"><UserIcon size={16} /></div>
                      )}
                      <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">{showProfile ? 'Close' : 'Profile'}</span>
                    </button>
                  ) : (
                    <button 
                      onClick={handleSignIn}
                      className="shining-button flex items-center gap-2 text-[10px] uppercase tracking-widest"
                    >
                      <LogIn size={16} /> Sign In
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-grow">
          <AnimatePresence mode="wait">
            {showProfile ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <UserProfile user={user!} onSignOut={() => auth.signOut()} />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Home Section */}
                <section id="home" className="relative min-h-[90vh] flex items-center overflow-hidden bg-white">
                  <div className="absolute inset-0 z-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-emerald-50 via-white to-indigo-50 opacity-70" />
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, 0]
                      }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl" 
                    />
                    <motion.div 
                      animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, -5, 0]
                      }}
                      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                      className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" 
                    />
                  </div>

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                      <div className="space-y-8">
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-[0.2em]"
                        >
                          <Compass size={14} /> Welcome to the Journey
                        </motion.div>
                        <motion.h1 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                          className="text-7xl md:text-9xl font-serif font-black leading-[0.85] tracking-tighter text-emerald-950"
                        >
                          Lift <br />
                          <span className="text-emerald-500 italic">Others</span> <br />
                          Up.
                        </motion.h1>
                        <motion.p 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="text-xl text-slate-600 max-w-lg leading-relaxed font-serif italic"
                        >
                          "Your success is measured by how many people you take with you."
                        </motion.p>
                        <motion.div 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 }}
                          className="flex flex-wrap gap-4"
                        >
                          <button 
                            onClick={() => scrollToSection('friendships')}
                            className="shining-button"
                          >
                            Start Exploring
                          </button>
                          <button 
                            onClick={() => scrollToSection('forum')}
                            className="px-8 py-4 rounded-full border-2 border-emerald-500/20 text-emerald-700 font-bold hover:bg-emerald-50 transition-all"
                          >
                            Join the Community
                          </button>
                        </motion.div>
                      </div>
                      <div className="relative">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                          animate={{ opacity: 1, scale: 1, rotate: 0 }}
                          transition={{ delay: 0.4, type: "spring" }}
                          className="relative z-10"
                        >
                          <img 
                            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800" 
                            alt="Students collaborating" 
                            className="rounded-[48px] shadow-2xl border-8 border-white"
                            referrerPolicy="no-referrer"
                          />
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 }}
                          className="absolute -bottom-10 -right-10 bg-white p-8 rounded-[32px] shadow-xl border border-emerald-100 max-w-xs z-20"
                        >
                          <Quote className="text-emerald-500 mb-4" size={32} />
                          <p className="text-sm text-slate-700 font-serif italic leading-relaxed">
                            {QUOTES[Math.floor(Math.random() * QUOTES.length)]}
                          </p>
                        </motion.div>
                        <div className="absolute -top-10 -left-10 w-32 h-32 bg-amber-400 rounded-full flex items-center justify-center text-white shadow-lg shadow-amber-400/20 z-20 animate-bounce">
                          <Lightbulb size={48} />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Friendships Section */}
                <section id="friendships" className="py-32 bg-slate-50 relative overflow-hidden">
                  <div className="section-title">Friendships</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                      <div className="order-2 lg:order-1 grid grid-cols-2 gap-6">
                        <div className="space-y-6">
                          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=400" alt="Friends" className="rounded-[32px] shadow-lg" referrerPolicy="no-referrer" />
                          <img src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=400" alt="Friends" className="rounded-[32px] shadow-lg" referrerPolicy="no-referrer" />
                        </div>
                        <div className="space-y-6 pt-12">
                          <img src="https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&q=80&w=400" alt="Friends" className="rounded-[32px] shadow-lg" referrerPolicy="no-referrer" />
                          <img src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&q=80&w=400" alt="Friends" className="rounded-[32px] shadow-lg" referrerPolicy="no-referrer" />
                        </div>
                      </div>
                      <div className="order-1 lg:order-2 space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-[0.2em]">
                          <Users size={14} /> Meaningful Connections
                        </div>
                        <h2 className="text-5xl md:text-6xl font-serif font-black text-slate-900 leading-tight">
                          Building a <br />
                          <span className="text-indigo-500">Supportive</span> Circle
                        </h2>
                        <p className="text-lg text-slate-600 leading-relaxed font-serif italic">
                          Friendships are the foundation of a great school experience. It's about finding people who inspire you and being that inspiration for others.
                        </p>
                        <div className="space-y-4">
                          {[
                            { icon: Heart, title: "Empathy First", text: "Try to understand others' perspectives.", color: "text-rose-500", bg: "bg-rose-50" },
                            { icon: ShieldCheck, title: "Trust & Safety", text: "Be a reliable and safe person for your friends.", color: "text-emerald-500", bg: "bg-emerald-50" },
                            { icon: Handshake, title: "Mutual Support", text: "Give as much as you take in a friendship.", color: "text-amber-500", bg: "bg-amber-50" }
                          ].map((item, i) => (
                            <div key={i} className="flex items-start gap-4 p-6 vibrant-card">
                              <div className={`p-3 rounded-2xl ${item.bg} ${item.color}`}>
                                <item.icon size={24} />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900">{item.title}</h4>
                                <p className="text-sm text-slate-500">{item.text}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <SectionFeedback sectionId="friendships" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* School Life Section */}
                <section id="school-life" className="py-32 bg-white relative overflow-hidden">
                  <div className="section-title">School Life</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto mb-20">
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
                      >
                        <School size={14} /> Your Environment
                      </motion.div>
                      <h2 className="text-5xl md:text-7xl font-serif font-black text-slate-900 leading-tight mb-8">
                        Navigating Your <br />
                        <span className="text-amber-500 italic">New World</span>
                      </h2>
                      <p className="text-xl text-slate-600 leading-relaxed font-serif italic">
                        Adjusting to a new school environment can be challenging. Understanding the culture and 
                        participating in activities is key to feeling at home.
                      </p>
                    </div>
                    
                    <div className="grid lg:grid-cols-3 gap-8 mb-24">
                      {[
                        { title: "Understand the Rules", desc: "Knowing school rules helps you feel more confident and secure in your daily life.", color: "text-blue-600", bg: "bg-blue-50", icon: ShieldCheck, img: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=400" },
                        { title: "Join Activities", desc: "Clubs and sports are the best ways to meet people who share your passions.", color: "text-orange-600", bg: "bg-orange-50", icon: Users, img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=400" },
                        { title: "Interact with Teachers", desc: "Teachers are mentors who are there to support your growth and wellbeing.", color: "text-emerald-600", bg: "bg-emerald-50", icon: Handshake, img: "https://images.unsplash.com/photo-1524178232363-1fb28f74b0cd?auto=format&fit=crop&q=80&w=400" }
                      ].map((card, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, y: 30 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.1 }}
                          className="vibrant-card group"
                        >
                          <div className="relative h-48 overflow-hidden rounded-t-[32px]">
                            <img src={card.img} alt={card.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
                            <div className={`absolute inset-0 ${card.bg} opacity-20`} />
                          </div>
                          <div className="p-8">
                            <div className={`w-12 h-12 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center mb-6`}>
                              <card.icon size={24} />
                            </div>
                            <h3 className="text-2xl font-serif font-black text-slate-900 mb-4">{card.title}</h3>
                            <p className="text-slate-600 leading-relaxed font-serif italic">{card.desc}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="glass-panel p-12 md:p-20 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl -mr-32 -mt-32" />
                      <div className="relative z-10">
                        <Quiz 
                          quizId="school-life" 
                          title="School Life Knowledge" 
                          questions={SCHOOL_LIFE_QUIZ} 
                          onComplete={(s, t) => handleQuizComplete('school-life', s, t)}
                        />
                      </div>
                    </div>
                    <SectionFeedback sectionId="school-life" />
                  </div>
                </section>

                {/* Academics Section */}
                <section id="academics" className="py-32 bg-emerald-950 text-white relative overflow-hidden">
                  <div className="section-title text-white/10">Academics</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-20 items-center mb-24">
                      <div className="space-y-8">
                        <motion.div 
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em]"
                        >
                          <BookOpen size={14} /> Collaborative Learning
                        </motion.div>
                        <h2 className="text-5xl md:text-7xl font-serif font-black leading-tight">
                          Learning <br />
                          <span className="text-emerald-400 italic">Together</span>
                        </h2>
                        <p className="text-xl text-emerald-100/70 leading-relaxed font-serif italic">
                          Academic success isn't a solo journey. It's about sharing knowledge, challenging each other, and growing as a community.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-6">
                          {["Group Discussions", "Study Circles", "Peer Mentoring", "Resource Sharing"].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10">
                              <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                              <span className="font-serif italic text-lg">{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="relative">
                        <div className="grid grid-cols-2 gap-6">
                          <motion.img 
                            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: -5 }}
                            viewport={{ once: true }}
                            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=400" 
                            alt="Study group" 
                            className="rounded-[32px] shadow-2xl border-4 border-white/10" 
                            referrerPolicy="no-referrer" 
                          />
                          <motion.img 
                            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: 5 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=400" 
                            alt="Collaboration" 
                            className="rounded-[32px] shadow-2xl border-4 border-white/10 mt-12" 
                            referrerPolicy="no-referrer" 
                          />
                        </div>
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500 rounded-full blur-3xl opacity-20" />
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-[48px] p-12 md:p-20 backdrop-blur-sm">
                      <Quiz 
                        quizId="academics" 
                        title="Academic Collaboration" 
                        questions={ACADEMICS_QUIZ} 
                        onComplete={(s, t) => handleQuizComplete('academics', s, t)}
                      />
                    </div>
                    <SectionFeedback sectionId="academics" />
                  </div>
                </section>

                {/* Wellbeing Section */}
                <section id="wellbeing" className="py-32 bg-rose-50 relative overflow-hidden">
                  <div className="section-title">Wellbeing</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col lg:flex-row gap-20 items-center mb-24">
                      <div className="w-full lg:w-1/2 relative">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          className="relative z-10"
                        >
                          <img 
                            src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800" 
                            alt="Peaceful student" 
                            className="rounded-full aspect-square object-cover border-[24px] border-white shadow-2xl" 
                            referrerPolicy="no-referrer" 
                          />
                        </motion.div>
                        <div className="absolute -top-10 -right-10 w-48 h-48 bg-rose-200 rounded-full blur-3xl opacity-50" />
                      </div>
                      <div className="w-full lg:w-1/2 space-y-8">
                        <motion.div 
                          initial={{ opacity: 0, x: 20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black uppercase tracking-[0.2em]"
                        >
                          <Heart size={14} /> Mind & Body
                        </motion.div>
                        <h2 className="text-5xl md:text-7xl font-serif font-black text-slate-900 leading-tight">
                          Thrive with <br />
                          <span className="text-rose-500 italic">Balance</span>
                        </h2>
                        <p className="text-xl text-slate-600 leading-relaxed font-serif italic">
                          Positive interactions reduce stress and build the confidence you need to thrive. Your mental health is just as important as your grades.
                        </p>
                        <div className="grid sm:grid-cols-2 gap-6">
                          <div className="p-8 bg-white rounded-[32px] shadow-xl shadow-rose-500/5 border border-rose-100">
                            <h4 className="font-serif font-black text-2xl text-slate-900 mb-3">Reduce Stress</h4>
                            <p className="text-slate-500 font-serif italic">Sharing thoughts with friends can lighten your load and clear your mind.</p>
                          </div>
                          <div className="p-8 bg-white rounded-[32px] shadow-xl shadow-rose-500/5 border border-rose-100">
                            <h4 className="font-serif font-black text-2xl text-slate-900 mb-3">Build Confidence</h4>
                            <p className="text-slate-500 font-serif italic">Feeling accepted helps you believe in yourself and your unique abilities.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="vibrant-card p-12 md:p-20">
                      <Quiz 
                        quizId="wellbeing" 
                        title="Wellbeing & Connection" 
                        questions={WELLBEING_QUIZ} 
                        onComplete={(s, t) => handleQuizComplete('wellbeing', s, t)}
                      />
                    </div>
                    <SectionFeedback sectionId="wellbeing" />
                  </div>
                </section>

                {/* Community Forum Section */}
                <section id="forum" className="py-32 bg-white relative">
                  <div className="section-title">Community</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
                      >
                        <MessageCircle size={14} /> Share & Support
                      </motion.div>
                      <h2 className="text-5xl md:text-7xl font-serif font-black text-slate-900 leading-tight mb-8">
                        The <span className="text-indigo-500 italic">Village</span> Square
                      </h2>
                      <p className="text-xl text-slate-600 max-w-2xl mx-auto font-serif italic leading-relaxed">
                        A safe space to share your experiences, ask questions, and support your fellow students. We rise by lifting others.
                      </p>
                    </div>
                    <div className="glass-panel p-8 md:p-12">
                      <CommunityForum />
                    </div>
                  </div>
                </section>

                {/* Resources Section */}
                <section id="resources" className="py-32 bg-slate-900 text-white relative overflow-hidden">
                  <div className="section-title text-white/5">Resources</div>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center mb-20">
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8"
                      >
                        <Library size={14} /> Knowledge Base
                      </motion.div>
                      <h2 className="text-5xl md:text-7xl font-serif font-black leading-tight mb-8">
                        Deepen Your <br />
                        <span className="text-amber-400 italic">Understanding</span>
                      </h2>
                    </div>
                    <ResourceLibrary favorites={favorites} onToggleFavorite={toggleFavorite} />
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-black/5 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
                  <Heart size={12} />
                </div>
                <span className="font-serif text-lg font-bold">Lift Others Up</span>
              </div>
              <div className="flex gap-8 text-sm text-gray-500">
                <a href="#" className="hover:text-[#5A5A40]">Privacy Policy</a>
                <a href="#" className="hover:text-[#5A5A40]">Terms of Service</a>
                <a href="#" className="hover:text-[#5A5A40]">Contact Us</a>
              </div>
              <p className="text-sm text-gray-400">© 2026 Lift Others Up. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
