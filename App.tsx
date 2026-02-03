
import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, Sparkles, BookOpen, Layers, Lightbulb, Code, 
  ChevronRight, Loader2, BrainCircuit, Play, Volume2, 
  ClipboardCheck, Clipboard, ExternalLink, X, List, Film, CheckCircle2, ShieldAlert,
  GraduationCap, Sun, Moon, Cpu, RotateCcw, Lock, Info, Layout, Mic, Zap, ZapOff,
  ZapIcon, MousePointer2, Settings2, Glasses
} from 'lucide-react';
import { generateExplanation, generateSpeech } from './services/geminiService';
import { ExplanationData, ProblemInput, StudentLevel, CurriculumPath } from './types';
import ComplexityChart from './components/ComplexityChart';
import AlgorithmSandbox from './components/AlgorithmSandbox';
import StoryboardView from './components/StoryboardView';

const SUGGESTIONS = [
  "Binary Search Logic",
  "MergeSort Visualized",
  "Linked List Reversal",
  "Big O Intro"
];

const CURRICULUM: CurriculumPath[] = [
  {
    category: "The Basics",
    topics: [
      { name: "Big O Notation", problem: "Explain Big O notation with a real-world analogy." },
      { name: "Array Mastery", problem: "Why are arrays efficient for random access?" },
      { name: "Binary Search", problem: "How does binary search work on a sorted array?" }
    ]
  },
  {
    category: "Algorithm Patterns",
    topics: [
      { name: "Sorting Logic", problem: "Show me how Selection Sort works step-by-step." },
      { name: "Sliding Window", problem: "Explain sliding window pattern for finding max sum." }
    ]
  }
];

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('algolens-theme') as 'light' | 'dark') || 'dark';
  });

  const [viewMode, setViewMode] = useState<'simple' | 'technical'>('simple');
  const [activeTab, setActiveTab] = useState<'visual' | 'storyboard'>('visual');
  const [isListening, setIsListening] = useState(false);

  const [completedLessons, setCompletedLessons] = useState<Set<string>>(() => {
    const saved = localStorage.getItem('algolens-progress');
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });

  const [input, setInput] = useState<ProblemInput>({
    problem: '',
    level: StudentLevel.INTERMEDIATE,
    concepts: 'Visual intuition'
  });
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [data, setData] = useState<ExplanationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [audioStatus, setAudioStatus] = useState<'idle' | 'prewarming' | 'ready' | 'playing'>('idle');
  const [cachedAudio, setCachedAudio] = useState<string | null>(null);
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('algolens-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const handleSubmit = async (e?: React.FormEvent, customProblem?: string) => {
    if (e) e.preventDefault();
    const targetProblem = customProblem || input.problem;
    if (!targetProblem.trim()) return;

    setLoading(true);
    setLoadingStep("Consulting AiCache...");
    setError(null);
    setData(null);
    setCachedAudio(null);
    setAudioStatus('idle');
    
    try {
      setLoadingStep("Synthesizing concept modes...");
      const result = await generateExplanation({ ...input, problem: targetProblem });
      setData(result);
      setLoading(false);
      if (!result.isCached) prewarmAudio(result);
      else setAudioStatus('ready');
    } catch (err) {
      setError('Synthesis failed. Please try a more specific topic.');
      setLoading(false);
    }
  };

  const prewarmAudio = async (explanation: ExplanationData) => {
    setAudioStatus('prewarming');
    try {
      const audioContent = await generateSpeech(explanation.simpleExplanation);
      if (audioContent) {
        setCachedAudio(audioContent);
        setAudioStatus('ready');
      }
    } catch { setAudioStatus('idle'); }
  };

  const playLessonSpeech = async () => {
    if (!data || audioStatus === 'playing') return;
    let audioToPlay = cachedAudio || await generateSpeech(data.simpleExplanation);
    if (audioToPlay) {
      setAudioStatus('playing');
      try {
        if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        const ctx = audioContextRef.current;
        const bytes = Uint8Array.from(atob(audioToPlay), c => c.charCodeAt(0));
        const dataInt16 = new Int16Array(bytes.buffer);
        const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
        buffer.getChannelData(0).set(Array.from(dataInt16).map(v => v / 32768.0));
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => setAudioStatus('ready');
        source.start();
      } catch { setAudioStatus('ready'); }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-blue-500/20 selection:text-blue-200 transition-colors duration-300">
      <div className="fixed inset-0 whiteboard-bg opacity-[0.03] dark:opacity-10 pointer-events-none"></div>
      
      <header className="bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-lg"><BrainCircuit size={22} /></div>
            <h1 className="text-xl font-bold tracking-tight">AlgoLens <span className="text-blue-600 dark:text-blue-500">AI</span></h1>
            {data?.isCached && (
              <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20 animate-in fade-in zoom-in">
                 <Zap size={10} className="fill-emerald-500" />
                 <span className="text-[9px] font-black uppercase tracking-widest">Cached Flash Mode</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button onClick={() => setSidebarOpen(true)} className="flex items-center gap-2 text-sm font-semibold hover:text-blue-600 dark:hover:text-white transition-colors">
              <List size={18} /> Curriculum
            </button>
          </div>
        </div>
      </header>

      {/* Curriculum Sidebar */}
      <div className={`fixed inset-0 z-[60] transition-opacity duration-300 ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
        <div className={`absolute right-0 top-0 bottom-0 w-85 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-8 transition-transform duration-300 flex flex-col ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-black">Curriculum</h2>
            <button onClick={() => setSidebarOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><X size={24} /></button>
          </div>
          <div className="space-y-8 overflow-y-auto">
            {CURRICULUM.map((path, i) => (
              <div key={i}>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">{path.category}</h3>
                <div className="space-y-2">
                  {path.topics.map((topic, j) => (
                    <button 
                      key={j}
                      onClick={() => {
                        setInput({ ...input, problem: topic.problem });
                        setSidebarOpen(false);
                        handleSubmit(undefined, topic.problem);
                      }}
                      className="w-full text-left p-4 rounded-xl border border-transparent hover:border-blue-500/30 bg-slate-50 dark:bg-slate-800/50 text-sm font-medium flex items-center justify-between"
                    >
                      {topic.name} <ChevronRight size={14} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
        <div className="lg:col-span-4">
          <section className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl lg:sticky lg:top-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2"><Sparkles className="text-blue-500" size={18} /> Concept Lab</h2>
            </div>
            
            <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
              <textarea 
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-sm outline-none h-32 resize-none transition-all focus:ring-2 focus:ring-blue-500/50" 
                placeholder="Explain Binary Search..." 
                value={input.problem} 
                onChange={(e) => setInput({ ...input, problem: e.target.value })} 
              />

              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { setInput({ ...input, problem: s }); handleSubmit(undefined, s); }}
                    className="text-[10px] font-bold px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-600 hover:text-white rounded-full transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
              
              <button disabled={loading || !input.problem.trim()} type="submit" className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all">
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Zap size={18} className="fill-white" />} 
                {loading ? 'Synthesizing...' : 'Fast Learn'}
              </button>
            </form>
          </section>
        </div>

        <div className="lg:col-span-8 space-y-12">
          {loading && (
             <div className="flex flex-col items-center justify-center h-96 text-center space-y-6 animate-pulse">
                <Cpu size={64} className="text-blue-500 animate-spin duration-[3000ms]" />
                <h2 className="text-xl font-black">{loadingStep}</h2>
             </div>
          )}

          {data && !loading && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <h2 className="text-4xl font-black">{data.title}</h2>
                <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
                  <button 
                    onClick={() => setViewMode('simple')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'simple' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-md' : 'text-slate-500'}`}
                  >
                    <Glasses size={14} /> SIMPLE
                  </button>
                  <button 
                    onClick={() => setViewMode('technical')}
                    className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'technical' ? 'bg-white dark:bg-slate-800 text-blue-600 shadow-md' : 'text-slate-500'}`}
                  >
                    <Settings2 size={14} /> TECHNICAL
                  </button>
                </div>
              </div>

              {viewMode === 'simple' ? (
                <div className="space-y-8">
                  <div className="bg-blue-600/5 dark:bg-blue-600/10 p-10 rounded-[3rem] border border-blue-500/20 text-center">
                    <h3 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-6">Explain Like I'm 5</h3>
                    <p className="text-2xl font-medium font-whiteboard leading-relaxed text-slate-800 dark:text-blue-100">
                      "{data.simpleExplanation}"
                    </p>
                    <button 
                      onClick={playLessonSpeech}
                      className="mt-8 mx-auto flex items-center gap-3 px-8 py-3 bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:scale-105 active:scale-95 transition-all"
                    >
                      {audioStatus === 'playing' ? <Volume2 className="animate-pulse" /> : <Play />}
                      {audioStatus === 'playing' ? 'Narrating Analogy...' : 'Hear Analogy'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Metaphor</h4>
                      <p className="text-lg font-bold text-slate-700 dark:text-slate-200">{data.analogy}</p>
                    </div>
                    <div className="bg-emerald-500/10 p-8 rounded-3xl border border-emerald-500/20">
                      <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">The Key Secret</h4>
                      <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">{data.keyInsight}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-12">
                   <div className="bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 flex gap-2 w-full max-w-md mx-auto">
                    <button onClick={() => setActiveTab('visual')} className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-2xl text-xs font-black transition-all ${activeTab === 'visual' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500'}`}><Layout size={16} /> INTERACTIVE</button>
                    <button onClick={() => setActiveTab('storyboard')} className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-2xl text-xs font-black transition-all ${activeTab === 'storyboard' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'text-slate-500'}`}><Film size={16} /> STORYBOARD</button>
                  </div>

                  {activeTab === 'visual' ? (
                    <AlgorithmSandbox steps={data.interactiveSteps} pseudocode={data.pseudocode || []} />
                  ) : (
                    <StoryboardView scenes={data.storyboard || []} />
                  )}

                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                    <div className="xl:col-span-8 bg-[#0d1117] rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
                      <div className="p-4 bg-slate-900/50 flex justify-between items-center border-b border-slate-800">
                        <span className="text-xs font-bold text-slate-500 tracking-widest uppercase">implementation.kt</span>
                        <button onClick={() => navigator.clipboard.writeText(data.code)} className="text-slate-500 hover:text-white"><Clipboard size={16}/></button>
                      </div>
                      <pre className="p-8 overflow-x-auto text-sm code-font leading-loose"><code className="text-blue-300">{data.code}</code></pre>
                    </div>
                    <div className="xl:col-span-4 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
                      <h3 className="text-xs font-black text-slate-400 uppercase mb-8 tracking-widest">Efficiency</h3>
                      <div className="space-y-4">
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-500">Time</span>
                          <span className="text-blue-500">{data.complexity.time}</span>
                        </div>
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-500">Space</span>
                          <span className="text-emerald-500">{data.complexity.space}</span>
                        </div>
                        {data.complexity.timeScale && <ComplexityChart data={data.complexity.timeScale} label="Time" />}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
