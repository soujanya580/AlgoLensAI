
import React, { useState, useEffect, useRef } from 'react';
import { InteractiveStep, VisualizationType } from '../types';
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, Target, Info, Sparkles, Activity, Layers } from 'lucide-react';

interface AlgorithmSandboxProps {
  steps: InteractiveStep[];
  pseudocode: string[];
}

const AlgorithmSandbox: React.FC<AlgorithmSandboxProps> = ({ steps, pseudocode }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playbackRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const step = steps[currentIdx];
  const isLinkedList = step?.type === VisualizationType.LINKED_LIST || (step?.listState && step.listState.length > 0);
  const isSorting = step?.arrayState && step.arrayState.length > 5;
  
  // Layout Constants
  const NODE_RADIUS = 28;
  const SPACING = 120;
  const START_X = 100;
  const START_Y = 160;

  // Canvas Drawing Loop for Sorting Visualizer
  useEffect(() => {
    if (!canvasRef.current || isLinkedList || !step?.arrayState) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const width = canvas.width;
      const height = canvas.height;
      const arr = step.arrayState!;
      const barWidth = (width - 100) / arr.length;
      const maxVal = Math.max(...arr, 1);
      
      ctx.clearRect(0, 0, width, height);
      
      arr.forEach((val, i) => {
        const x = 50 + i * barWidth;
        const barHeight = (val / maxVal) * (height - 150);
        const y = height - 50 - barHeight;
        
        const isHighlighted = step.highlightIndices?.includes(i.toString());
        const pointer = step.pointers?.find(p => p.index === i);
        
        // Shadow/Base
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x + 2, y + 2, barWidth - 4, barHeight);
        
        // Bar Gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        if (isHighlighted) {
          gradient.addColorStop(0, '#3b82f6');
          gradient.addColorStop(1, '#1d4ed8');
        } else if (pointer) {
          gradient.addColorStop(0, '#f59e0b');
          gradient.addColorStop(1, '#d97706');
        } else {
          gradient.addColorStop(0, '#94a3b8');
          gradient.addColorStop(1, '#475569');
        }
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth - 4, barHeight, 8);
        ctx.fill();

        // Pointer Label on Canvas
        if (pointer) {
          ctx.fillStyle = pointer.color || '#f59e0b';
          ctx.font = 'bold 10px Inter';
          ctx.textAlign = 'center';
          ctx.fillText(pointer.name.toUpperCase(), x + barWidth/2, y - 15);
          ctx.fillRect(x + barWidth/2 - 2, y - 8, 4, 8);
        }
      });
    };

    draw();
  }, [step, isLinkedList]);

  useEffect(() => {
    if (isPlaying) {
      playbackRef.current = setInterval(() => {
        setCurrentIdx(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, isSorting ? 400 : 1500); 
    } else {
      if (playbackRef.current) clearInterval(playbackRef.current);
    }
    return () => { if (playbackRef.current) clearInterval(playbackRef.current); };
  }, [isPlaying, steps.length, isSorting]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const reset = () => {
    setIsPlaying(false);
    setCurrentIdx(0);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col lg:flex-row h-auto lg:min-h-[600px]">
      {/* Left: Interactive Engine */}
      <div className="flex-1 flex flex-col p-8 bg-slate-50 dark:bg-slate-950/40 relative">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-black flex items-center gap-2">
                <Target size={22} className="text-blue-500" /> 
                {isLinkedList ? 'Topology Engine' : 'High-Density Canvas'}
              </h3>
              {step?.metrics && (
                <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                   <Activity size={12} className="text-emerald-500" />
                   <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                     C: {step.metrics.comparisons} | S: {step.metrics.swaps}
                   </span>
                </div>
              )}
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
              {isSorting ? 'QuickSort Visual Buffer' : 'Structural Logic'}
            </p>
          </div>
          
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <button 
              onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all disabled:opacity-20"
              disabled={currentIdx === 0}
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={togglePlay}
              className={`p-2 rounded-xl shadow-lg active:scale-90 transition-all ${isPlaying ? 'bg-amber-500 text-white' : 'bg-blue-600 text-white shadow-blue-500/20'}`}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button 
              onClick={() => setCurrentIdx(Math.min(steps.length - 1, currentIdx + 1))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all disabled:opacity-20"
              disabled={currentIdx === steps.length - 1}
            >
              <ChevronRight size={20} />
            </button>
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-800 mx-2"></div>
            <button 
              onClick={reset}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-[350px] relative overflow-hidden bg-white dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800/50 shadow-inner">
          {/* Hybrid Rendering: Canvas for High Density, SVG for Structures */}
          {!isLinkedList && isSorting ? (
            <canvas 
              ref={canvasRef} 
              width={800} 
              height={350} 
              className="w-full h-full object-contain"
            />
          ) : (
            <svg viewBox="0 0 800 350" className="w-full h-full">
              <defs>
                <marker id="arrowhead-blue" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
                </marker>
                <marker id="arrowhead-gray" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orientation="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
                </marker>
              </defs>

              {isLinkedList ? (
                <g>
                  {step.listState?.map((node, i) => {
                    const x = START_X + i * SPACING;
                    const y = START_Y;
                    const isHighlighted = step.highlightIndices?.includes(node.id);
                    const nextNodeIdx = step.listState?.findIndex(n => n.id === node.nextId);
                    
                    return (
                      <g key={node.id} className="transition-all duration-700 ease-in-out">
                        {node.nextId && nextNodeIdx !== -1 && (
                          <path 
                            d={`M ${x + NODE_RADIUS} ${y} L ${START_X + nextNodeIdx * SPACING - NODE_RADIUS} ${y}`}
                            className="transition-all duration-700 ease-in-out"
                            stroke={isHighlighted ? "#3b82f6" : "#94a3b8"}
                            strokeWidth="3"
                            fill="none"
                            markerEnd={`url(#arrowhead-${isHighlighted ? 'blue' : 'gray'})`}
                          />
                        )}
                        <circle 
                          cx={x} cy={y} r={NODE_RADIUS} 
                          className={`transition-all duration-500 ${isHighlighted ? 'fill-blue-600 stroke-blue-400' : 'fill-white dark:fill-slate-800 stroke-slate-200 dark:stroke-slate-700'}`}
                          strokeWidth="3"
                        />
                        <text x={x} y={y + 6} textAnchor="middle" className={`text-[16px] font-black ${isHighlighted ? 'fill-white' : 'fill-slate-700 dark:fill-slate-200'}`}>{node.value}</text>
                      </g>
                    );
                  })}
                </g>
              ) : (
                <g>
                  {step?.arrayState?.map((val, i) => {
                    const x = START_X + i * 70;
                    const isHighlighted = step.highlightIndices?.includes(i.toString());
                    return (
                      <g key={i}>
                        <rect 
                          x={x} y={START_Y - 20} width={60} height={40} rx="12"
                          className={`transition-all duration-500 ${isHighlighted ? 'fill-blue-600' : 'fill-slate-100 dark:fill-slate-800'}`}
                        />
                        <text x={x + 30} y={START_Y + 5} textAnchor="middle" className={`text-[14px] font-black ${isHighlighted ? 'fill-white' : 'fill-slate-500 dark:fill-slate-400'}`}>{val}</text>
                      </g>
                    );
                  })}
                </g>
              )}

              {step?.pointers?.map((p) => {
                const x = START_X + p.index * (isLinkedList ? SPACING : (isSorting ? 0 : 70)) + (isLinkedList ? 0 : 30);
                const color = p.color || '#3b82f6';
                return (
                  <g key={p.name} className="transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                     <path d={`M ${x} ${START_Y - 80} L ${x} ${START_Y - 45}`} stroke={color} strokeWidth="3" markerEnd="url(#arrowhead-colored)" />
                     <text x={x} y={START_Y - 90} textAnchor="middle" className="fill-slate-400 text-[10px] font-black uppercase">{p.name}</text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* Recursion Depth Badge */}
          {step?.metrics?.depth !== undefined && (
            <div className="absolute top-6 left-6 bg-blue-600 text-white text-[10px] font-black px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-2 border border-blue-400 animate-in zoom-in">
              <Layers size={14} />
              RECURSION DEPTH: {step.metrics.depth}
            </div>
          )}
        </div>

        <div className="mt-8 p-6 bg-blue-600/5 dark:bg-blue-600/10 rounded-2xl border border-blue-600/10 flex items-center gap-4 relative overflow-hidden group">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
            <Info size={20} />
          </div>
          <div>
            <p className="text-slate-700 dark:text-blue-100/90 text-lg leading-tight font-medium">
              {step?.description}
            </p>
            {step?.hint && (
              <p className="text-blue-500 dark:text-blue-400 text-xs font-bold mt-2 flex items-center gap-1">
                <Sparkles size={12} /> Pro Hint: {step.hint}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Right: Code Sync Panel */}
      <div className="w-full lg:w-85 bg-slate-900 dark:bg-slate-950 p-8 border-l border-slate-200 dark:border-slate-800 flex flex-col">
        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-6 flex items-center justify-between">
          Execution Trace
          <span className="text-blue-500">LINE {step?.activeLine !== undefined ? step.activeLine + 1 : '--'}</span>
        </h4>
        <div className="space-y-3 flex-1 custom-scrollbar overflow-y-auto pr-2">
          {pseudocode.map((line, i) => (
            <div 
              key={i} 
              className={`p-4 rounded-xl text-xs transition-all duration-500 flex items-start gap-4 border relative group ${
                step?.activeLine === i 
                ? 'bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-500/20 translate-x-3' 
                : 'bg-slate-800/20 border-transparent text-slate-400 opacity-40 hover:opacity-60'
              }`}
            >
              <span className="font-black text-[10px] mt-0.5 opacity-50 shrink-0">{i + 1}</span>
              <span className="font-bold leading-relaxed">{line}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-800">
          <div className="flex items-center justify-between text-[10px] font-black text-slate-500 tracking-widest mb-3">
            <span>ANIMATION PLAYHEAD</span>
            <span>{currentIdx + 1} / {steps.length}</span>
          </div>
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div 
                key={i} 
                onClick={() => setCurrentIdx(i)}
                className={`h-1.5 flex-1 rounded-full cursor-pointer transition-all ${
                  i === currentIdx ? 'bg-blue-500 w-4 scale-y-125' : i < currentIdx ? 'bg-blue-900/50' : 'bg-slate-800'
                }`}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmSandbox;
