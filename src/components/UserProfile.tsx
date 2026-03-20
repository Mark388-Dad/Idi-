import React, { useState, useEffect } from "react";
import { User as UserIcon, LogOut, CheckCircle, Target, Star, Trash2, Plus, Heart } from "lucide-react";
import { db, auth, doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, handleFirestoreError, OperationType, signOut, onSnapshot } from "../firebase";
import { motion, AnimatePresence } from "motion/react";

import { RESOURCES } from "../constants";

interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  progress: Record<string, boolean>;
  goals: string[];
  favorites: string[];
  role: string;
}

export const UserProfile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [newGoal, setNewGoal] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const docRef = doc(db, "users", auth.currentUser.uid);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as UserProfileData);
      } else {
        // Create initial profile if it doesn't exist
        const initialProfile: UserProfileData = {
          uid: auth.currentUser!.uid,
          displayName: auth.currentUser!.displayName || "Anonymous",
          email: auth.currentUser!.email || "",
          photoURL: auth.currentUser!.photoURL || "",
          progress: {},
          goals: [],
          favorites: [],
          role: "user",
        };
        setDoc(docRef, initialProfile);
        setProfile(initialProfile);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim() || !auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}`;
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(docRef, {
        goals: arrayUnion(newGoal.trim())
      });
      setNewGoal("");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleRemoveGoal = async (goal: string) => {
    if (!auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}`;
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(docRef, {
        goals: arrayRemove(goal)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleRemoveFavorite = async (favId: string) => {
    if (!auth.currentUser) return;

    const path = `users/${auth.currentUser.uid}`;
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(docRef, {
        favorites: arrayRemove(favId)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  if (loading) return <div className="text-center py-20">Loading profile...</div>;
  if (!profile) return <div className="text-center py-20">Please sign in to view your profile.</div>;

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
      {/* Sidebar: Profile Info */}
      <div className="lg:col-span-1 space-y-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5 text-center">
          <div className="relative inline-block mb-6">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-32 h-32 rounded-[40px] object-cover border-4 border-[#f5f5f0]" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-32 h-32 rounded-[40px] bg-[#f5f5f0] flex items-center justify-center text-[#5A5A40]">
                <UserIcon size={48} />
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center text-white border-4 border-white">
              <CheckCircle size={20} />
            </div>
          </div>
          <h3 className="text-2xl font-serif font-bold mb-1">{profile.displayName}</h3>
          <p className="text-sm text-gray-400 mb-6">{profile.email}</p>
          <button
            onClick={() => signOut(auth)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border border-red-100 text-red-500 hover:bg-red-50 transition-all text-sm font-medium"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Progress Tracker */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5">
          <h4 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
            <CheckCircle className="text-[#5A5A40]" size={20} /> Learning Progress
          </h4>
          <div className="space-y-4">
            {['friendships', 'school-life', 'academics', 'wellbeing'].map((section) => (
              <div key={section} className="flex items-center justify-between p-4 rounded-2xl bg-[#f5f5f0]">
                <span className="text-sm font-medium capitalize">{section.replace('-', ' ')}</span>
                {profile.progress[section] ? (
                  <CheckCircle className="text-emerald-500" size={18} />
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Goals & Favorites */}
      <div className="lg:col-span-2 space-y-8">
        {/* Goals Section */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5">
          <h4 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
            <Target className="text-[#5A5A40]" size={20} /> My Personal Goals
          </h4>
          <form onSubmit={handleAddGoal} className="flex gap-4 mb-8">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add a new goal (e.g., Join a new club)..."
              className="flex-grow p-4 rounded-2xl bg-[#f5f5f0] border-none text-sm focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
            />
            <button
              type="submit"
              disabled={!newGoal.trim()}
              className="bg-[#5A5A40] text-white w-12 h-12 rounded-2xl flex items-center justify-center hover:bg-[#4A4A30] transition-all disabled:opacity-50"
            >
              <Plus size={24} />
            </button>
          </form>
          <div className="grid sm:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {profile.goals.map((goal, i) => (
                <motion.div
                  layout
                  key={goal}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-[#5A5A40]/5 group"
                >
                  <span className="text-sm text-gray-700">{goal}</span>
                  <button
                    onClick={() => handleRemoveGoal(goal)}
                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {profile.goals.length === 0 && (
            <div className="text-center py-8 bg-[#f5f5f0] rounded-3xl border border-dashed border-gray-200">
              <p className="text-gray-400 text-sm italic">No goals set yet. What would you like to achieve?</p>
            </div>
          )}
        </div>

        {/* Favorites Section */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-black/5">
          <h4 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
            <Star className="text-yellow-400" size={20} /> Saved Resources
          </h4>
          <div className="grid sm:grid-cols-2 gap-4">
            {profile.favorites.length > 0 ? (
              profile.favorites.map((favId) => {
                const resource = RESOURCES.find(r => r.id === favId);
                return (
                  <div key={favId} className="p-4 rounded-2xl bg-[#f5f5f0] flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded-xl flex items-center justify-center text-[#5A5A40]">
                        {resource ? <resource.icon size={16} /> : <Heart size={16} />}
                      </div>
                      <span className="text-sm font-medium truncate max-w-[150px]">
                        {resource ? resource.title : `Resource #${favId}`}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRemoveFavorite(favId)}
                      className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8 bg-[#f5f5f0] rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm italic">No resources saved yet. Explore the library to find favorites!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
