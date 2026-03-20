import React, { useState, useMemo } from "react";
import { Search, Filter, ArrowRight, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { RESOURCES, CATEGORIES } from "../constants";

interface Props {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export const ResourceLibrary: React.FC<Props> = ({ favorites, onToggleFavorite }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedResource, setSelectedResource] = useState<typeof RESOURCES[0] | null>(null);

  const filteredResources = useMemo(() => {
    return RESOURCES.filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(search.toLowerCase()) || 
                           r.type.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "All" || r.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [search, category]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-6 rounded-[32px] shadow-sm border border-black/5">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources..."
            className="w-full pl-12 pr-4 py-3 rounded-2xl bg-[#f5f5f0] border-none text-sm focus:ring-2 focus:ring-[#5A5A40]/20 outline-none"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
          <Filter size={18} className="text-gray-400 flex-shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                category === cat ? "bg-[#5A5A40] text-white" : "bg-[#f5f5f0] text-gray-500 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredResources.map((resource) => (
            <motion.div
              layout
              key={resource.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white p-8 rounded-[32px] shadow-sm hover:shadow-md transition-shadow group relative"
            >
              <button
                onClick={() => onToggleFavorite(resource.id)}
                className="absolute top-6 right-6 text-gray-300 hover:text-yellow-400 transition-colors"
              >
                <Star
                  size={20}
                  className={favorites.includes(resource.id) ? "fill-yellow-400 text-yellow-400" : ""}
                />
              </button>
              <div className="w-12 h-12 bg-[#f5f5f0] rounded-2xl flex items-center justify-center text-[#5A5A40] mb-6 group-hover:bg-[#5A5A40] group-hover:text-white transition-colors">
                <resource.icon size={24} />
              </div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2 block">
                {resource.type} • {resource.category}
              </span>
              <h3 className="text-xl font-serif font-bold mb-4">{resource.title}</h3>
              <button 
                onClick={() => setSelectedResource(resource)}
                className="flex items-center gap-2 text-[#5A5A40] text-sm font-medium hover:underline"
              >
                Read More <ArrowRight size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-gray-200">
          <p className="text-gray-500 font-serif text-xl italic">No resources found matching your criteria.</p>
        </div>
      )}

      {/* Resource Detail Modal */}
      <AnimatePresence>
        {selectedResource && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedResource(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-10">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#f5f5f0] rounded-2xl flex items-center justify-center text-[#5A5A40]">
                      <selectedResource.icon size={32} />
                    </div>
                    <div>
                      <span className="text-xs uppercase tracking-widest font-bold text-[#5A5A40]">
                        {selectedResource.type} • {selectedResource.category}
                      </span>
                      <h2 className="text-3xl font-serif font-bold">{selectedResource.title}</h2>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedResource(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <ArrowRight size={24} className="rotate-180" />
                  </button>
                </div>
                <div className="prose prose-stone max-w-none">
                  <p className="text-gray-600 leading-relaxed text-lg">
                    {selectedResource.content}
                  </p>
                </div>
                <div className="mt-10 pt-10 border-t border-gray-100 flex justify-between items-center">
                  <button
                    onClick={() => onToggleFavorite(selectedResource.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
                      favorites.includes(selectedResource.id)
                        ? "bg-yellow-400 text-white"
                        : "bg-[#f5f5f0] text-[#5A5A40] hover:bg-gray-200"
                    }`}
                  >
                    <Star size={18} className={favorites.includes(selectedResource.id) ? "fill-white" : ""} />
                    {favorites.includes(selectedResource.id) ? "Saved to Favorites" : "Save to Favorites"}
                  </button>
                  <button 
                    onClick={() => setSelectedResource(null)}
                    className="text-sm font-bold uppercase tracking-widest text-gray-400 hover:text-[#5A5A40]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
