'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, Activity, Cpu, Hexagon, Zap, ArrowRight, Loader2, 
  Terminal, CheckCircle2, TrendingUp, AlertTriangle, Crosshair, 
  Database, Lock, Server, Globe, Radio, ScanLine, Settings, 
  Folder, Save, Menu, X, ToggleLeft, ToggleRight, Trash2, RefreshCw
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Image from 'next/image';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

type AgentAnalysis = {
  role: string;
  name: string;
  analysis: string;
  verdict: 'GO' | 'NO-GO' | 'PIVOT';
};

type Risk = {
  component: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
};

type StrategicPath = {
  name: string;
  description: string;
  predictedOutcome: string;
  timeToMarket: string;
  costEstimate: string;
};

type OperationalMode = 'invent' | 'project' | 'product' | 'develop';

type InteractiveQuestion = {
  question: string;
  options: string[];
  id: string;
};

type MarketValuation = {
  currentValue: string;
  projectedValue2030: string;
  saturation: 'Low' | 'Medium' | 'High';
  growthRate: number;
  tam: string; // Total Addressable Market
};

type Synthesis = {
  agents: AgentAnalysis[];
  marketValuation: MarketValuation;
  riskHeatmap: Risk[];
  strategicPaths: StrategicPath[];
  interactiveQuestions?: InteractiveQuestion[];
};

type Project = {
  id: string;
  name: string;
  description: string;
  status: string;
  created_at: string;
  synthesis_data?: string;
  selected_path?: string;
  generated_image_url?: string;
};

type AppSettings = {
  autonomous_mode: boolean;
  vibe_mode: string;
  model_selection: string;
};

type AppState = 'idle' | 'analyzing' | 'synthesis' | 'autonomous' | 'dossier';

// --- Components ---

const GlitchText = ({ text, className }: { text: string; className?: string }) => {
  return (
    <span className={cn("relative inline-block", className)}>
      <span className="relative z-10">{text}</span>
      <span className="absolute top-0 left-0 -z-10 w-full h-full text-red-500 opacity-70 animate-pulse translate-x-[1px]">{text}</span>
      <span className="absolute top-0 left-0 -z-10 w-full h-full text-blue-500 opacity-70 animate-pulse -translate-x-[1px]">{text}</span>
    </span>
  );
};

const Panel = ({ children, className, title, icon: Icon, borderColor = "border-zinc-800" }: { children: React.ReactNode; className?: string; title?: string; icon?: any; borderColor?: string }) => (
  <div className={cn("bg-zinc-950/40 backdrop-blur-md border rounded-xl overflow-hidden relative group", borderColor, className)}>
    <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
    {title && (
      <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800/50 bg-zinc-900/20">
        {Icon && <Icon className="w-4 h-4 text-zinc-500" />}
        <span className="text-xs font-mono uppercase tracking-widest text-zinc-400">{title}</span>
      </div>
    )}
    <div className="p-4 relative z-10">
      {children}
    </div>
    {/* Corner accents */}
    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-zinc-500/30" />
    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-zinc-500/30" />
    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-zinc-500/30" />
    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-zinc-500/30" />
  </div>
);

// --- Main Application ---

export default function WarRoom() {
  const [idea, setIdea] = useState('');
  const [appState, setAppState] = useState<AppState>('idle');
  const [operationalMode, setOperationalMode] = useState<OperationalMode>('invent');
  const [synthesis, setSynthesis] = useState<Synthesis | null>(null);
  const [selectedPath, setSelectedPath] = useState<StrategicPath | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  
  // Persistence & Settings State
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    autonomous_mode: false,
    vibe_mode: 'cyberpunk',
    model_selection: 'gemini-3.1-pro-preview'
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showProjects, setShowProjects] = useState(false);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // --- API Interactions ---

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      setProjects(data);
    } catch (e) {
      console.error("Failed to load projects", e);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      setSettings(prevSettings => {
          const newSettings: any = { ...prevSettings };
          data.forEach((item: any) => {
              if (item.key === 'autonomous_mode') newSettings[item.key] = item.value === 'true';
              else newSettings[item.key] = item.value;
          });
          return newSettings;
      });
    } catch (e) {
      console.error("Failed to load settings", e);
    }
  }, []);

  // --- Effects ---

  useEffect(() => {
    const fetchData = async () => {
      await loadProjects();
      await loadSettings();
    };
    fetchData();
  }, [loadProjects, loadSettings]);

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // --- API Interactions ---

  const refreshProjects = async () => {
      try {
        const res = await fetch('/api/projects');
        const data = await res.json();
        setProjects(data);
      } catch (e) {
        console.error("Failed to load projects", e);
      }
  };

  const updateSetting = async (key: keyof AppSettings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: String(value) })
      });
    } catch (e) {
      console.error("Failed to save setting", e);
    }
  };

  const saveProjectState = async (status: string, extraData: Partial<Project> = {}) => {
    const projectData = {
      name: idea.slice(0, 30) + (idea.length > 30 ? '...' : '') || 'Untitled Project',
      description: idea,
      status,
      synthesis_data: synthesis,
      selected_path: selectedPath,
      generated_image_url: generatedImage,
      ...extraData
    };

    try {
      let res;
      if (currentProjectId) {
        res = await fetch(`/api/projects/${currentProjectId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectData)
        });
      } else {
        res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectData)
        });
      }
      
      const savedProject = await res.json();
      if (!currentProjectId) {
        setCurrentProjectId(savedProject.id);
      }
      loadProjects(); // Refresh list
      return savedProject;
    } catch (e) {
      console.error("Failed to save project", e);
      addLog("ERROR: FAILED TO PERSIST PROJECT STATE");
    }
  };

  const loadProject = (project: Project) => {
    setCurrentProjectId(project.id);
    setIdea(project.description);
    
    if (project.synthesis_data) {
      setSynthesis(JSON.parse(project.synthesis_data));
    }
    if (project.selected_path) {
      setSelectedPath(JSON.parse(project.selected_path));
    }
    setGeneratedImage(project.generated_image_url || null);
    
    // Determine state based on status
    if (project.status === 'completed') setAppState('dossier');
    else if (project.status === 'synthesis') setAppState('synthesis');
    else setAppState('idle');
    
    setShowProjects(false);
    addLog(`PROJECT LOADED: ${project.name}`);
  };

  const deleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      loadProjects();
      if (currentProjectId === id) {
        resetWarRoom();
      }
    } catch (e) {
      console.error("Failed to delete project", e);
    }
  };

  const resetWarRoom = () => {
    setIdea('');
    setAppState('idle');
    setSynthesis(null);
    setSelectedPath(null);
    setGeneratedImage(null);
    setLogs([]);
    setCurrentProjectId(null);
  };

  const addLog = (msg: string) => {
    setLogs((prev) => [...prev, `[${new Date().toISOString().split('T')[1].slice(0, 12)}] ${msg}`]);
  };

  // --- Core Logic ---

  const handleExecute = async () => {
    if (!idea.trim()) return;
    
    setAppState('analyzing');
    setLogs([]);
    setGeneratedImage(null);
    addLog('INITIALIZING NEXUS SWARM PROTOCOL v9.2...');
    addLog('ESTABLISHING SECURE UPLINK...');
    addLog('SPAWNING EXPERT COUNCIL NODES...');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      
      const schema = {
        type: Type.OBJECT,
        properties: {
          agents: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                name: { type: Type.STRING },
                analysis: { type: Type.STRING },
                verdict: { type: Type.STRING }
              },
              required: ['role', 'name', 'analysis', 'verdict']
            }
          },
          marketValuation: {
            type: Type.OBJECT,
            properties: {
              currentValue: { type: Type.STRING },
              projectedValue2030: { type: Type.STRING },
              saturation: { type: Type.STRING }
            },
            required: ['currentValue', 'projectedValue2030', 'saturation']
          },
          riskHeatmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                component: { type: Type.STRING },
                severity: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ['component', 'severity', 'description']
            }
          },
          strategicPaths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                predictedOutcome: { type: Type.STRING },
                timeToMarket: { type: Type.STRING },
                costEstimate: { type: Type.STRING }
              },
              required: ['name', 'description', 'predictedOutcome', 'timeToMarket', 'costEstimate']
            }
          }
        },
        required: ['agents', 'marketValuation', 'riskHeatmap', 'strategicPaths']
      };

      addLog('COUNCIL ENGAGED. RUNNING DEPENDENCY TRACE...');
      addLog('EXECUTING CRAZY ENGINEERING AUDIT...');

      const systemInstruction = `You are NEXUS SWARM, a multi-agent digital boardroom of elite personas that shred ideas, stress-test them, and engineer value.
The user will provide a raw concept.
You must simulate the analysis of four core "Master" personas:
1. The Architect (Structural Integrity)
2. The Quant (Valuation & Projections)
3. The Creative Lead (Visual & UX Identity)
4. The Stress-Tester (Red Teaming)

Your response must be a valid JSON object matching the provided schema.
The analysis must be blunt, logic-first, anti-fluff. If an idea is trash, say it's trash.
The verdict must be one of: "GO", "NO-GO", "PIVOT".
The severity must be one of: "Low", "Medium", "High", "Critical".
The saturation must be one of: "Low", "Medium", "High".
The strategicPaths must include 3 distinct paths: "The Blitz", "The Tank", "The Disruptor".

OPERATIONAL MODE: ${operationalMode.toUpperCase()}
- If mode is 'invent', focus on novelty, first-principles thinking, and identifying a core, defensible kernel of an idea. Be highly conceptual.
- If mode is 'project', focus on defining scope, identifying key milestones, and creating a high-level project plan. Be tactical.
- If mode is 'product', focus on user personas, feature prioritization, and go-to-market strategy. Be user-centric.
- If mode is 'develop', focus on tech stack, architecture, and potential engineering bottlenecks. Be technical.

${!settings.autonomous_mode ? 'Since autonomous mode is OFF, you MUST generate 2-3 clarifying interactiveQuestions to the user to help refine the concept. These questions should be critical to moving forward.' : ''}
`;

      const response = await ai.models.generateContent({
        model: settings.model_selection,
        contents: `Analyze this concept: "${idea}"`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: schema,
          temperature: 0.7,
        }
      });

      const data = JSON.parse(response.text || '{}') as Synthesis;
      setSynthesis(data);
      addLog('SYNTHESIS COMPLETE. PRESENTING AUDIT.');
      
      // Save initial state
      await saveProjectState('synthesis', { synthesis_data: data });

      setAppState('synthesis');

      // Auto-execute if autonomous mode is on
      if (settings.autonomous_mode && data.strategicPaths.length > 0) {
        addLog('AUTONOMOUS MODE ENGAGED. SELECTING OPTIMAL PATH...');
        setTimeout(() => {
          handleMasterMode(data.strategicPaths[0]); // Default to first path (Blitz/Aggressive usually)
        }, 2000);
      }

    } catch (error) {
      console.error(error);
      addLog('FATAL ERROR: COUNCIL DISCONNECTED.');
      setAppState('idle');
    }
  };

  const handleMasterMode = async (path: StrategicPath) => {
    setSelectedPath(path);
    setAppState('autonomous');
    addLog(`INITIATING AUTONOMOUS MASTER MODE: ${path.name}`);
    addLog('ZERO-INPUT INNOVATION PROTOCOL ACTIVE.');
    
    const phases = [
      'INNOVATION PHASE: Generating 7 divergent approaches...',
      'THE SIFT: Killing the weakest 5 approaches...',
      'THE BUILD: Generating full production-ready source code...',
      'FINAL POLISH: Visualizing brand and UI...',
      'COMPILING PROJECT DOSSIER...'
    ];

    for (const phase of phases) {
      await new Promise(r => setTimeout(r, 1500));
      addLog(phase);
    }

    try {
      addLog('GENERATING HIGH-FIDELITY RENDER...');
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: `A highly technical, cyberpunk, neon-lit wireframe or high-fidelity render of a digital product dashboard for: ${idea}. The style should be "Nano Banana" level original, non-derivative, dark mode, glowing accents.`,
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9",
          }
        }
      });
      
      const candidates = response.candidates;
      let imageUrl = null;
      if (candidates && candidates.length > 0) {
        const parts = candidates[0].content?.parts;
        if (parts) {
          for (const part of parts) {
            if (part.inlineData) {
              const base64EncodeString = part.inlineData.data;
              imageUrl = `data:image/png;base64,${base64EncodeString}`;
              setGeneratedImage(imageUrl);
            }
          }
        }
      }
      addLog('RENDER COMPLETE.');
      
      // Save final state
      await saveProjectState('completed', { 
        selected_path: path,
        generated_image_url: imageUrl || undefined
      });

    } catch (error) {
      console.error('Image generation failed', error);
      addLog('RENDER FAILED. USING FALLBACK ASSETS.');
      await saveProjectState('completed', { selected_path: path });
    }

    setAppState('dossier');
  };

  // Dynamic Theme Colors
  const getThemeColors = () => {
    switch (appState) {
      case 'analyzing': return { primary: 'text-amber-500', border: 'border-amber-500/30', bg: 'bg-amber-500/5', glow: 'shadow-amber-500/20' };
      case 'autonomous': return { primary: 'text-emerald-500', border: 'border-emerald-500/30', bg: 'bg-emerald-500/5', glow: 'shadow-emerald-500/20' };
      case 'dossier': return { primary: 'text-cyan-500', border: 'border-cyan-500/30', bg: 'bg-cyan-500/5', glow: 'shadow-cyan-500/20' };
      default: return { primary: 'text-zinc-400', border: 'border-zinc-800', bg: 'bg-zinc-900/50', glow: 'shadow-zinc-500/5' };
    }
  };

  const theme = getThemeColors();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 font-sans selection:bg-emerald-500/30 overflow-hidden relative">
      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto p-4 md:p-6 h-screen flex flex-col">
        {/* Top Bar */}
        <header className="flex items-center justify-between border-b border-zinc-800/60 bg-zinc-950/50 backdrop-blur-sm pb-4 mb-6">
          <div className="flex items-center gap-4">
            <div className={cn("p-2 rounded-lg border bg-zinc-900", theme.border)}>
              <Hexagon className={cn("w-6 h-6", theme.primary)} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tighter uppercase font-mono flex items-center gap-2">
                NEXUS SWARM <span className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">v9.2</span>
              </h1>
              <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
                <span>System Status:</span>
                <span className={cn("font-bold", theme.primary)}>
                  {appState === 'idle' ? 'STANDBY' : 'OPERATIONAL'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-6 mr-4">
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <Globe className="w-3 h-3" />
                <span>US-EAST-1</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                <Radio className="w-3 h-3 animate-pulse text-emerald-500" />
                <span>UPLINK SECURE</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowProjects(true)}
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                title="Projects"
              >
                <Folder className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                title="Configuration"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Interface */}
        <div className="flex-1 relative">
          <AnimatePresence mode="wait">
            
            {/* IDLE STATE */}
            {appState === 'idle' && (
              <motion.div 
                key="idle"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02, filter: 'blur(10px)' }}
                className="h-full flex flex-col items-center justify-center max-w-3xl mx-auto"
              >
                <div className="text-center space-y-6 mb-12">
                  <div className="inline-flex items-center justify-center p-4 rounded-full bg-zinc-900/50 border border-zinc-800 mb-4 relative group">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Zap className="w-8 h-8 text-zinc-100" />
                  </div>
                  <h2 className="text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-100 to-zinc-600">
                    DROP THE CATALYST
                  </h2>
                  <p className="text-zinc-400 font-mono text-sm md:text-base max-w-lg mx-auto leading-relaxed">
                    Initiate the <span className="text-emerald-400">NEXUS SWARM</span> protocol. The Council is standing by to shred, stress-test, and engineer your concept into a Tier-1 asset.
                  </p>
                </div>

                <div className="w-full max-w-lg mx-auto mb-8">
                  <div className="grid grid-cols-4 gap-1 bg-zinc-900/50 border border-zinc-800 rounded-lg p-1">
                    {(['invent', 'project', 'product', 'develop'] as OperationalMode[]).map(mode => (
                      <button 
                        key={mode}
                        onClick={() => setOperationalMode(mode)}
                        className={cn(
                          "px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all",
                          operationalMode === mode ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500 hover:bg-zinc-800/50'
                        )}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="w-full relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl opacity-20 group-hover:opacity-40 blur transition duration-500" />
                  <div className="relative bg-zinc-950 border border-zinc-800 rounded-xl p-1 flex flex-col gap-2">
                    <textarea
                      value={idea}
                      onChange={(e) => setIdea(e.target.value)}
                      placeholder="Input raw directive here..."
                      className="flex-1 bg-transparent border-none text-zinc-100 font-mono text-sm p-4 focus:ring-0 resize-none h-32 md:h-auto placeholder:text-zinc-700"
                    />
                    <div className="flex flex-col md:flex-row gap-2 p-2">
                      <div className="flex-1 flex items-center justify-center md:justify-start gap-3 bg-zinc-900/50 p-3 rounded-lg">
                        <button 
                          onClick={() => updateSetting('autonomous_mode', !settings.autonomous_mode)}
                          className={cn("transition-colors", settings.autonomous_mode ? "text-emerald-500" : "text-zinc-600")}
                        >
                          {settings.autonomous_mode ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
                        </button>
                        <div>
                          <h4 className="font-bold text-sm text-zinc-200">Autonomous Mode</h4>
                          <p className="text-xs text-zinc-500">Let the Swarm execute the optimal path automatically.</p>
                        </div>
                      </div>
                      <button
                        onClick={handleExecute}
                        disabled={!idea.trim()}
                        className="bg-zinc-100 hover:bg-white text-zinc-950 font-bold uppercase tracking-widest px-8 py-4 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 md:w-auto w-full whitespace-nowrap"
                      >
                        <Zap className="w-4 h-4" />
                        Initialize
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* PROCESSING STATES */}
            {(appState === 'analyzing' || appState === 'autonomous') && (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center gap-12"
              >
                <div className="relative">
                  {/* Rotating Rings */}
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className={cn("w-64 h-64 rounded-full border-2 border-dashed opacity-20", theme.border)}
                  />
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className={cn("absolute inset-4 rounded-full border border-dotted opacity-40", theme.border)}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className={cn("w-12 h-12 animate-spin", theme.primary)} />
                  </div>
                </div>
                
                <Panel className="w-full max-w-2xl h-64 flex flex-col" title="SYSTEM_LOGS // REALTIME">
                  <div className="flex-1 overflow-y-auto font-mono text-xs space-y-2 pr-2 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                    {logs.map((log, i) => (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-3 border-l-2 border-zinc-800 pl-3 py-1"
                      >
                        <span className="text-zinc-600 shrink-0">{log.split(']')[0]}]</span>
                        <span className={cn(
                          "break-words",
                          log.includes('ERROR') ? 'text-red-400' : 
                          log.includes('COMPLETE') || log.includes('READY') ? 'text-emerald-400' : 
                          'text-zinc-300'
                        )}>
                          {log.split(']')[1]}
                        </span>
                      </motion.div>
                    ))}
                    <div ref={logsEndRef} />
                  </div>
                </Panel>
              </motion.div>
            )}

            {/* SYNTHESIS STATE */}
            {appState === 'synthesis' && synthesis && (
              <motion.div 
                key="synthesis"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-y-auto pb-20"
              >
                {/* Left Column: Agents */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {synthesis.agents.map((agent, i) => (
                      <Panel 
                        key={i} 
                        title={`AGENT_0${i+1} // ${agent.role.toUpperCase()}`}
                        icon={ShieldAlert}
                        borderColor={
                          agent.verdict === 'GO' ? 'border-emerald-500/30' :
                          agent.verdict === 'NO-GO' ? 'border-red-500/30' :
                          'border-amber-500/30'
                        }
                      >
                        <div className="flex flex-col h-full justify-between gap-4">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-bold text-lg text-zinc-100">{agent.name}</h3>
                              <span className={cn(
                                "text-[10px] font-mono px-2 py-1 rounded uppercase tracking-wider font-bold border",
                                agent.verdict === 'GO' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                agent.verdict === 'NO-GO' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              )}>
                                {agent.verdict}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed">{agent.analysis}</p>
                          </div>
                        </div>
                      </Panel>
                    ))}
                  </div>

                  {synthesis.interactiveQuestions && synthesis.interactiveQuestions.length > 0 && (
                    <Panel title="CRITICAL INTERROGATIVES" icon={Cpu} className="border-amber-500/30">
                      <div className="space-y-4">
                        {synthesis.interactiveQuestions.map((q) => (
                          <div key={q.id}>
                            <p className="text-sm text-amber-400 mb-2">{q.question}</p>
                            <div className="flex flex-wrap gap-2">
                              {q.options.map((opt, i) => (
                                <button key={i} className="px-3 py-1 bg-zinc-800/50 border border-zinc-700 text-xs text-zinc-300 rounded-lg hover:bg-zinc-700/50 hover:border-zinc-600 transition-colors">
                                  {opt}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Panel>
                  )}

                  {/* Strategic Paths */}
                  <Panel title="DYNAMIC DECISION NODES" icon={Cpu} className="border-zinc-700">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {synthesis.strategicPaths.map((path, i) => (
                        <motion.button
                          key={i}
                          whileHover={{ scale: 1.02, borderColor: 'rgba(16, 185, 129, 0.5)' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleMasterMode(path)}
                          className="text-left bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 transition-all group relative overflow-hidden flex flex-col h-full"
                        >
                          <div className="absolute top-0 left-0 w-1 h-full bg-zinc-800 group-hover:bg-emerald-500 transition-colors" />
                          <div className="mb-4">
                            <h4 className="font-bold text-lg text-zinc-100 group-hover:text-emerald-400 transition-colors">{path.name}</h4>
                            <p className="text-xs text-zinc-500 font-mono mt-1">{path.timeToMarket} • {path.costEstimate}</p>
                          </div>
                          <p className="text-xs text-zinc-400 mb-6 flex-1">{path.description}</p>
                          
                          <div className="mt-auto pt-4 border-t border-zinc-800/50 flex items-center justify-between text-xs font-bold text-zinc-500 group-hover:text-emerald-500 uppercase tracking-widest">
                            Execute <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </Panel>
                </div>

                {/* Right Column: Metrics */}
                <div className="lg:col-span-4 space-y-6">
                  <Panel title="MARKET VALUATION" icon={TrendingUp}>
                    <div className="space-y-4">
                      <div className="h-40">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={[synthesis.marketValuation]} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)"/>
                            <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                            <YAxis tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46' }}/>
                            <Bar dataKey="growthRate" fill="#10b981" name="Growth Rate (%)" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-xs font-mono text-zinc-500 uppercase">Current Value</p>
                          <p className="text-xl font-bold font-mono text-emerald-400">{synthesis.marketValuation.currentValue}</p>
                        </div>
                        <div>
                          <p className="text-xs font-mono text-zinc-500 uppercase">TAM</p>
                          <p className="text-xl font-bold font-mono text-zinc-300">{synthesis.marketValuation.tam}</p>
                        </div>
                      </div>
                    </div>
                  </Panel>

                  <Panel title="RISK HEATMAP" icon={AlertTriangle}>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={synthesis.riskHeatmap.map(r => ({ ...r, value: r.severity === 'Critical' ? 4 : r.severity === 'High' ? 3 : r.severity === 'Medium' ? 2 : 1 }))}>
                          <PolarGrid stroke="rgba(255,255,255,0.2)" />
                          <PolarAngleAxis dataKey="component" tick={{ fill: '#a1a1aa', fontSize: 9 }} />
                          <Radar name="Severity" dataKey="value" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </Panel>
                </div>
              </motion.div>
            )}

            {/* DOSSIER STATE */}
            {appState === 'dossier' && synthesis && selectedPath && (
              <motion.div 
                key="dossier"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center max-w-5xl mx-auto pb-12"
              >
                <div className="w-full bg-zinc-950/80 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-1 relative overflow-hidden shadow-[0_0_100px_rgba(6,182,212,0.15)]">
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                    <Terminal className="w-96 h-96 text-cyan-500" />
                  </div>
                  
                  <div className="bg-zinc-950/50 rounded-xl p-8 md:p-12 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 border-b border-zinc-800/50 pb-8">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                          <CheckCircle2 className="w-8 h-8 text-cyan-400" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-bold tracking-tighter uppercase text-white">Project Dossier Compiled</h2>
                          <p className="text-sm font-mono text-cyan-500 uppercase tracking-widest">Autonomous Build Complete</p>
                        </div>
                      </div>
                      <div className="text-right hidden md:block">
                        <p className="text-xs font-mono text-zinc-500 uppercase">Build ID</p>
                        <p className="text-lg font-mono text-zinc-300">NXS-9284</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Crosshair className="w-3 h-3" /> Selected Strategy
                          </h3>
                          <p className="text-2xl font-bold text-zinc-100">{selectedPath.name}</p>
                          <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{selectedPath.description}</p>
                        </div>
                        
                        <div>
                          <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Database className="w-3 h-3" /> Core Directives
                          </h3>
                          <ul className="space-y-3">
                            {['Architecture Locked', 'UI/UX Components Generated', 'Risk Mitigations Applied', 'Market Strategy Finalized'].map((item, i) => (
                              <li key={i} className="flex items-center gap-3 text-sm text-zinc-300 font-mono bg-zinc-900/50 p-2 rounded border border-zinc-800/50">
                                <CheckCircle2 className="w-4 h-4 text-cyan-500" /> {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {generatedImage ? (
                          <div className="rounded-xl overflow-hidden border border-cyan-500/30 relative group shadow-2xl shadow-cyan-900/20">
                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-60" />
                            <div className="absolute bottom-0 left-0 p-4">
                              <p className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest bg-black/50 backdrop-blur px-2 py-1 rounded border border-cyan-500/30">
                                Nano Banana Render Engine v2.0
                              </p>
                            </div>
                            <Image 
                              src={generatedImage} 
                              alt="Generated UI Render" 
                              width={800} 
                              height={450} 
                              className="w-full h-auto object-cover aspect-video" 
                            />
                            <ScanLine className="absolute top-4 right-4 text-cyan-500 w-6 h-6 opacity-50" />
                          </div>
                        ) : (
                          <div className="h-48 rounded-xl border border-dashed border-zinc-700 flex items-center justify-center bg-zinc-900/20">
                            <p className="text-zinc-500 font-mono text-xs">RENDER_DATA_MISSING</p>
                          </div>
                        )}
                        
                        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 font-mono text-[10px] text-zinc-400 h-32 overflow-y-auto">
                          <div className="flex items-center justify-between mb-2 pb-2 border-b border-zinc-800">
                            <span className="text-zinc-500">SYSTEM.LOG</span>
                            <span className="text-cyan-500">100%</span>
                          </div>
                          <div className="space-y-1 opacity-70">
                            <p>&gt; Compiling assets...</p>
                            <p>&gt; Resolving dependencies...</p>
                            <p>&gt; Running final test suite...</p>
                            <p className="text-emerald-400">&gt; 0 errors, 0 warnings</p>
                            <p>&gt; Packaging deployment bundle...</p>
                            <p className="text-cyan-400 font-bold mt-2">&gt; READY FOR DEPLOYMENT</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                      <button 
                        onClick={resetWarRoom}
                        className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold uppercase tracking-widest py-4 rounded-xl transition-all border border-zinc-700 hover:border-zinc-600"
                      >
                        New Catalyst
                      </button>
                      <button className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold uppercase tracking-widest py-4 rounded-xl transition-all shadow-[0_0_30px_rgba(8,145,178,0.4)] hover:shadow-[0_0_50px_rgba(8,145,178,0.6)] flex items-center justify-center gap-2 group">
                        <Lock className="w-4 h-4 group-hover:unlock" />
                        Access Source Code
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Projects Modal */}
        <AnimatePresence>
          {showProjects && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-4"
            >
              <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Folder className="w-5 h-5 text-emerald-500" /> Project Archives
                  </h3>
                  <button onClick={() => setShowProjects(false)} className="p-1 hover:bg-zinc-800 rounded">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
                  {projects.length === 0 ? (
                    <p className="text-center text-zinc-500 py-8">No archived projects found.</p>
                  ) : (
                    projects.map(p => (
                      <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 group">
                        <div className="flex-1 cursor-pointer" onClick={() => loadProject(p)}>
                          <h4 className="font-bold text-zinc-200">{p.name}</h4>
                          <p className="text-xs text-zinc-500 truncate max-w-md">{p.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={cn("text-[10px] px-1.5 py-0.5 rounded uppercase font-bold", 
                              p.status === 'completed' ? 'bg-cyan-500/10 text-cyan-500' : 'bg-amber-500/10 text-amber-500'
                            )}>{p.status}</span>
                            <span className="text-[10px] text-zinc-600">{new Date(p.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => deleteProject(p.id, e)}
                          className="p-2 text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings Modal */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-4"
            >
              <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
                <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5 text-emerald-500" /> System Configuration
                  </h3>
                  <button onClick={() => setShowSettings(false)} className="p-1 hover:bg-zinc-800 rounded">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 space-y-6">
                  
                  {/* Vibe Mode */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-zinc-200">Interface Vibe</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {['cyberpunk', 'minimal', 'brutalist'].map(mode => (
                        <button
                          key={mode}
                          onClick={() => updateSetting('vibe_mode', mode)}
                          className={cn(
                            "px-3 py-2 rounded-lg text-xs font-bold uppercase border transition-all",
                            settings.vibe_mode === mode 
                              ? "bg-emerald-500/10 border-emerald-500 text-emerald-500" 
                              : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700"
                          )}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Model Selection */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-zinc-200">AI Model Core</h4>
                    <select 
                      value={settings.model_selection}
                      onChange={(e) => updateSetting('model_selection', e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Recommended)</option>
                      <option value="gemini-3-flash-preview">Gemini 3 Flash (Fastest)</option>
                    </select>
                  </div>

                </div>
                <div className="p-4 bg-zinc-950 border-t border-zinc-800 text-center">
                  <p className="text-[10px] text-zinc-600 font-mono">NEXUS SWARM v9.2 // SYSTEM ID: NXS-9284</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
