import React, { useState, useRef } from 'react';
import { evaluate, derivative, mean, median, std, variance } from 'mathjs';
import { 
  Delete, 
  RotateCcw, 
  Brain, 
  History, 
  LineChart as GraphIcon, 
  Send,
  X,
  ChevronRight,
  Calculator as CalcIcon,
  Sigma,
  Variable,
  FunctionSquare,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Graph } from './Graph';
import { solveWithAI } from '../services/gemini';
import { CalculationResult } from '../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type CalcMode = 'scientific' | 'calculus' | 'statistics';

export const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('');
  const [history, setHistory] = useState<CalculationResult[]>([]);
  const [isGraphVisible, setIsGraphVisible] = useState(false);
  const [isAIActive, setIsAIActive] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [mode, setMode] = useState<CalcMode>('scientific');
  
  const displayRef = useRef<HTMLDivElement>(null);

  const handleNumber = (num: string) => setDisplay(prev => prev + num);
  const handleOperator = (op: string) => setDisplay(prev => prev + op);
  const clear = () => { setDisplay(''); setAiResponse(null); };
  const backspace = () => setDisplay(prev => prev.slice(0, -1));

  const calculate = () => {
    if (!display) return;
    try {
      let result;
      // Handle special calculus/stats keywords if needed, but mathjs handles most
      result = evaluate(display);
      
      const formattedResult = typeof result === 'number' ? Number(result.toFixed(8)).toString() : result.toString();
      
      const newResult: CalculationResult = {
        expression: display,
        result: formattedResult,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newResult, ...prev].slice(0, 20));
      setDisplay(formattedResult);
    } catch (error) {
      setDisplay('Syntax Error');
      setTimeout(() => setDisplay(''), 1500);
    }
  };

  const handleAISolve = async () => {
    const query = aiQuery || `Analyze and solve: ${display}`;
    if (!query && !display) return;
    
    setIsAiLoading(true);
    setIsAIActive(true);
    const response = await solveWithAI(query, display);
    setAiResponse(response);
    setIsAiLoading(false);
  };

  const scientificButtons = [
    { label: 'sin', action: () => handleOperator('sin(') },
    { label: 'cos', action: () => handleOperator('cos(') },
    { label: 'tan', action: () => handleOperator('tan(') },
    { label: 'log', action: () => handleOperator('log10(') },
    { label: 'ln', action: () => handleOperator('log(') },
    { label: 'π', action: () => handleNumber('PI') },
    { label: 'e', action: () => handleNumber('e') },
    { label: '^', action: () => handleOperator('^') },
    { label: '√', action: () => handleOperator('sqrt(') },
    { label: 'exp', action: () => handleOperator('exp(') },
    { label: 'abs', action: () => handleOperator('abs(') },
    { label: 'mod', action: () => handleOperator(' mod ') },
  ];

  const calculusButtons = [
    { label: 'd/dx', action: () => handleOperator('derivative("') },
    { label: '∫', action: () => setAiQuery(`Calculate the integral of: ${display}`) },
    { label: 'lim', action: () => setAiQuery(`Find the limit of ${display} as x approaches `) },
    { label: 'Σ', action: () => handleOperator('sum(') },
    { label: 'x', action: () => handleNumber('x') },
    { label: 'y', action: () => handleNumber('y') },
    { label: 'z', action: () => handleNumber('z') },
    { label: 'f(x)', action: () => handleOperator('f(x)=') },
    { label: 'grad', action: () => setAiQuery(`Find the gradient of: ${display}`) },
    { label: 'div', action: () => setAiQuery(`Find the divergence of: ${display}`) },
    { label: 'curl', action: () => setAiQuery(`Find the curl of: ${display}`) },
    { label: 'lap', action: () => setAiQuery(`Find the Laplacian of: ${display}`) },
  ];

  const statisticsButtons = [
    { label: 'mean', action: () => handleOperator('mean([') },
    { label: 'med', action: () => handleOperator('median([') },
    { label: 'std', action: () => handleOperator('std([') },
    { label: 'var', action: () => handleOperator('variance([') },
    { label: 'min', action: () => handleOperator('min([') },
    { label: 'max', action: () => handleOperator('max([') },
    { label: 'sum', action: () => handleOperator('sum([') },
    { label: 'prod', action: () => handleOperator('prod([') },
    { label: 'nCr', action: () => handleOperator('combinations(') },
    { label: 'nPr', action: () => handleOperator('permutations(') },
    { label: '!', action: () => handleOperator('!') },
    { label: 'rand', action: () => handleOperator('random()') },
  ];

  const numPad = [
    { label: '7', action: () => handleNumber('7') },
    { label: '8', action: () => handleNumber('8') },
    { label: '9', action: () => handleNumber('9') },
    { label: '4', action: () => handleNumber('4') },
    { label: '5', action: () => handleNumber('5') },
    { label: '6', action: () => handleNumber('6') },
    { label: '1', action: () => handleNumber('1') },
    { label: '2', action: () => handleNumber('2') },
    { label: '3', action: () => handleNumber('3') },
    { label: '0', action: () => handleNumber('0') },
    { label: '.', action: () => handleNumber('.') },
    { label: ',', action: () => handleNumber(',') },
  ];

  const renderModeButtons = () => {
    switch(mode) {
      case 'scientific': return scientificButtons;
      case 'calculus': return calculusButtons;
      case 'statistics': return statisticsButtons;
      default: return scientificButtons;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-center gap-6 bg-[#0d1117]">
      {/* Header */}
      <div className="w-full max-w-6xl flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-calc-accent/10 rounded-lg border border-calc-accent/20">
            <CalcIcon className="w-6 h-6 text-calc-accent" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">PRO-SYSTEM CALCULATOR</h1>
            <p className="text-[10px] font-mono text-neutral-500 tracking-[0.2em] uppercase">Advanced Mathematical Engine v2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsGraphVisible(!isGraphVisible)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono transition-all",
              isGraphVisible ? "bg-calc-accent text-black" : "bg-[#21262d] text-neutral-400 hover:text-white border border-[#30363d]"
            )}
          >
            <GraphIcon className="w-4 h-4" /> {isGraphVisible ? 'HIDE GRAPH' : 'SHOW GRAPH'}
          </button>
          <button 
            onClick={() => setIsAIActive(!isAIActive)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono transition-all",
              isAIActive ? "bg-purple-500 text-white" : "bg-[#21262d] text-neutral-400 hover:text-white border border-[#30363d]"
            )}
          >
            <Brain className="w-4 h-4" /> {isAIActive ? 'AI ACTIVE' : 'AI ASSIST'}
          </button>
        </div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Calculator Body */}
        <div className="lg:col-span-8 glass-panel overflow-hidden flex flex-col">
          {/* Mode Selector */}
          <div className="flex border-b border-[#30363d]">
            <button 
              onClick={() => setMode('scientific')}
              className={cn("mode-tab flex items-center gap-2", mode === 'scientific' ? "mode-tab-active" : "mode-tab-inactive")}
            >
              <FunctionSquare className="w-3 h-3" /> Scientific
            </button>
            <button 
              onClick={() => setMode('calculus')}
              className={cn("mode-tab flex items-center gap-2", mode === 'calculus' ? "mode-tab-active" : "mode-tab-inactive")}
            >
              <Sigma className="w-3 h-3" /> Calculus
            </button>
            <button 
              onClick={() => setMode('statistics')}
              className={cn("mode-tab flex items-center gap-2", mode === 'statistics' ? "mode-tab-active" : "mode-tab-inactive")}
            >
              <BarChart3 className="w-3 h-3" /> Statistics
            </button>
          </div>

          {/* Display */}
          <div className="bg-[#0d1117] p-8 border-b border-[#30363d] relative">
            <div className="absolute top-4 left-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest">System Ready</span>
            </div>
            <div className="text-neutral-500 font-mono text-xs mb-2 h-5 text-right opacity-60">
              {history[0]?.expression} {history[0] ? '=' : ''} {history[0]?.result}
            </div>
            <div 
              className="text-5xl font-mono text-white text-right break-all min-h-[4rem] tracking-tighter"
            >
              {display || '0'}
            </div>
          </div>

          {/* Keypad Layout */}
          <div className="p-6 grid grid-cols-12 gap-4 bg-[#161b22]">
            {/* Advanced Functions Column */}
            <div className="col-span-4 grid grid-cols-2 gap-2">
              {renderModeButtons().map((btn) => (
                <button key={btn.label} onClick={btn.action} className="calc-button calc-button-op text-[10px]">
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Main Pad */}
            <div className="col-span-5 grid grid-cols-3 gap-2">
              {numPad.map((btn) => (
                <button key={btn.label} onClick={btn.action} className="calc-button calc-button-primary text-lg">
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Operations Column */}
            <div className="col-span-3 grid grid-cols-1 gap-2">
              <div className="grid grid-cols-2 gap-2">
                <button onClick={clear} className="calc-button bg-red-900/20 text-red-500 border-red-900/30 hover:bg-red-900/40">AC</button>
                <button onClick={backspace} className="calc-button calc-button-op"><Delete className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => handleOperator('/')} className="calc-button calc-button-op text-lg">÷</button>
                <button onClick={() => handleOperator('*')} className="calc-button calc-button-op text-lg">×</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => handleOperator('-')} className="calc-button calc-button-op text-lg">-</button>
                <button onClick={() => handleOperator('+')} className="calc-button calc-button-op text-lg">+</button>
              </div>
              <button onClick={calculate} className="calc-button calc-button-accent text-2xl h-full">=</button>
            </div>
          </div>

          {/* AI Quick Solver Bar */}
          <div className="p-4 bg-[#0d1117] border-t border-[#30363d] flex items-center gap-4">
             <button 
              onClick={handleAISolve}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-md text-xs font-mono font-bold tracking-widest transition-all flex items-center gap-2"
            >
              <Brain className="w-4 h-4" /> AI SYSTEM SOLVE
            </button>
            <div className="flex-1 text-[10px] font-mono text-neutral-600 italic">
              * AI can solve complex integrals, limits, and word problems directly from the display.
            </div>
          </div>
        </div>

        {/* Side Panels */}
        <div className="lg:col-span-4 space-y-6">
          {/* Graph Section */}
          <AnimatePresence>
            {isGraphVisible && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel h-[350px] overflow-hidden flex flex-col"
              >
                <div className="p-3 border-b border-[#30363d] flex items-center justify-between bg-[#0d1117]">
                  <span className="text-[10px] font-mono font-bold text-neutral-400 flex items-center gap-2 tracking-widest">
                    <GraphIcon className="w-3 h-3" /> OSCILLOSCOPE VIEW
                  </span>
                  <div className="text-[10px] font-mono text-calc-accent truncate max-w-[150px]">{display || 'y = f(x)'}</div>
                </div>
                <div className="flex-1 bg-[#0d1117]">
                  <Graph expression={display} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI Assistant Section */}
          <AnimatePresence>
            {isAIActive && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-panel flex flex-col max-h-[600px] border-purple-500/30"
              >
                <div className="p-3 border-b border-[#30363d] flex items-center justify-between bg-[#0d1117]">
                  <span className="text-[10px] font-mono font-bold text-purple-400 flex items-center gap-2 tracking-widest">
                    <Brain className="w-3 h-3" /> NEURAL MATH ENGINE
                  </span>
                  <button onClick={() => setIsAIActive(false)} className="text-neutral-500 hover:text-white">
                    <X className="w-3 h-3" />
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#0d1117]">
                  {isAiLoading ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-4">
                      <div className="relative">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                          className="w-16 h-16 border-2 border-purple-500/20 border-t-purple-500 rounded-full"
                        />
                        <Brain className="w-6 h-6 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-[10px] font-mono text-neutral-500 tracking-[0.3em] uppercase animate-pulse">Processing Neural Logic...</p>
                    </div>
                  ) : aiResponse ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-xs leading-relaxed text-neutral-400 font-mono"
                    >
                      <div className="whitespace-pre-wrap">{aiResponse}</div>
                    </motion.div>
                  ) : (
                    <div className="text-center py-12 opacity-20">
                      <Brain className="w-16 h-16 mx-auto mb-4" />
                      <p className="text-[10px] font-mono tracking-widest">AWAITING INPUT COMMAND</p>
                    </div>
                  )}
                </div>

                <div className="p-4 bg-[#161b22] border-t border-[#30363d]">
                  <div className="relative">
                    <input 
                      type="text" 
                      value={aiQuery}
                      onChange={(e) => setAiQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAISolve()}
                      placeholder="Enter complex problem or query..."
                      className="w-full bg-[#0d1117] border border-[#30363d] rounded-md py-2.5 pl-4 pr-12 text-xs font-mono text-neutral-300 focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <button 
                      onClick={handleAISolve}
                      disabled={isAiLoading}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-purple-500 hover:text-purple-400 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History Section */}
          <div className="glass-panel overflow-hidden">
            <div className="p-3 border-b border-[#30363d] bg-[#0d1117] flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-neutral-500 flex items-center gap-2 tracking-widest">
                <History className="w-3 h-3" /> DATA LOGS
              </span>
            </div>
            <div className="p-2 space-y-1 max-h-[250px] overflow-y-auto custom-scrollbar bg-[#0d1117]">
              {history.length === 0 ? (
                <div className="text-[10px] text-neutral-700 font-mono p-4 text-center">NO LOGS RECORDED</div>
              ) : (
                history.map((item, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setDisplay(item.expression)}
                    className="w-full text-left p-3 rounded-md hover:bg-[#161b22] transition-all group border border-transparent hover:border-[#30363d]"
                  >
                    <div className="text-[10px] font-mono text-neutral-600 truncate mb-1">{item.expression}</div>
                    <div className="text-xs font-mono text-calc-accent flex items-center justify-between">
                      {item.result}
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all translate-x-[-4px] group-hover:translate-x-0" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
