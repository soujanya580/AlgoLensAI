
import React from 'react';
import { StoryboardScene } from '../types';
import { Film, Clock, Sparkles, MoveRight, PlayCircle } from 'lucide-react';

interface StoryboardViewProps {
  scenes: StoryboardScene[];
}

const StoryboardView: React.FC<StoryboardViewProps> = ({ scenes }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Film size={20} />
          </div>
          <div>
            <h3 className="text-xl font-black">Director's Board</h3>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Cinematic Animation Plan</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-900 rounded-full border border-slate-200 dark:border-slate-800">
          <Clock size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500">EST. TOTAL: {scenes.reduce((acc, s) => acc + parseInt(s.duration) || 0, 0)}s</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scenes.map((scene, i) => (
          <div key={i} className="group relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-amber-500/30 transition-all overflow-hidden">
            {/* Scene Header */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black text-amber-500 opacity-20 group-hover:opacity-100 transition-opacity">0{i + 1}</span>
                <h4 className="font-black text-sm uppercase tracking-wider">{scene.title}</h4>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black bg-white dark:bg-slate-900 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
                <Clock size={12} className="text-amber-500" />
                {scene.duration}
              </div>
            </div>

            {/* Visual Context */}
            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <PlayCircle size={12} /> Visual Direction
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50">
                  {scene.visual}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Sparkles size={12} /> Metaphor
                </div>
                <p className="text-sm italic text-amber-600 dark:text-amber-400 font-whiteboard">
                  "{scene.metaphor}"
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Narration Script</div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-bold">
                  {scene.narration}
                </p>
              </div>
            </div>

            {/* Transition Indicator */}
            <div className="absolute bottom-4 right-6 flex items-center gap-2 text-[9px] font-black text-amber-500/40 group-hover:text-amber-500 transition-colors uppercase tracking-[0.2em]">
              {scene.transition} <MoveRight size={14} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StoryboardView;
