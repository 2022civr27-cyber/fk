import React, { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { TransactionForm } from './components/TransactionForm';
import { ResultDisplay } from './components/ResultDisplay';
import { ChatAssistant } from './components/ChatAssistant';
import { GlobalThreatFeed } from './components/GlobalThreatFeed';
import { ForensicsSearch } from './components/ForensicsSearch';
import { ComplianceDashboard } from './components/ComplianceDashboard';
import { ReportsDashboard } from './components/ReportsDashboard';
import { SettingsPage } from './components/SettingsPage';
import { HistoryItem, TransactionData, PredictionResult } from './types';
import { predictFraud } from './services/mlService';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Activity, 
  LayoutDashboard,
  MessageSquareDiff,
  ShieldAlert,
  Search,
  Sparkles
} from 'lucide-react';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentResult, setCurrentResult] = useState<PredictionResult | null>(null);
  const [currentData, setCurrentData] = useState<TransactionData | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('audit');
  const [riskThreshold, setRiskThreshold] = useState(0.7);

  const handleTransactionSubmit = async (data: TransactionData) => {
    setLoading(true);
    setCurrentResult(null);
    setCurrentData(data);
    try {
      const result = await predictFraud(data);
      setCurrentResult(result);
      setHistory(prev => [{ data, result }, ...prev].slice(0, 8));
      if (result.probability > riskThreshold) setIsChatOpen(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const total = history.length;
    const frauds = history.filter(h => h.result.prediction === 'Fraud').length;
    return { total, frauds };
  }, [history]);

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Sidebar - Persistent Navigation & Status */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col h-screen overflow-y-auto custom-scrollbar relative">
        {/* Header - Global Intelligence */}
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative group hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search txid or account..." 
                  className="pl-10 pr-4 py-2 bg-slate-100 border-transparent border focus:border-indigo-200 focus:bg-white rounded-xl text-xs font-medium w-64 outline-none transition-all"
                />
              </div>
              <GlobalThreatFeed />
            </div>

            <div className="flex items-center space-x-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Intelligence Hub</span>
                <span className="text-xs font-bold text-slate-700">v2.4.0-Stable</span>
              </div>
              <div className="w-px h-8 bg-slate-200 mx-2"></div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <Activity className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-xs font-bold text-slate-600">Active Scan</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Main Body */}
        <main className="max-w-[1400px] w-full mx-auto p-8 grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {activeTab === 'forensics' ? (
            <ForensicsSearch />
          ) : activeTab === 'compliance' ? (
            <ComplianceDashboard />
          ) : activeTab === 'reports' ? (
            <ReportsDashboard />
          ) : activeTab === 'settings' ? (
            <SettingsPage riskThreshold={riskThreshold} setRiskThreshold={setRiskThreshold} />
          ) : (
            <>
            {/* Terminal Section */}
            <div className="xl:col-span-5 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200/60"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-bold flex items-center">
                  <LayoutDashboard className="w-5 h-5 mr-3 text-indigo-600" />
                  Audit Terminal
                </h2>
                <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase">Live Input</div>
              </div>
              <TransactionForm onSubmit={handleTransactionSubmit} isLoading={loading} />
            </motion.div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Safe Ops</p>
                  <p className="text-xl font-black text-slate-800">{stats.total - stats.frauds}</p>
                </div>
              </div>
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex items-center space-x-4">
                <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Interceptions</p>
                  <p className="text-xl font-black text-rose-600">{stats.frauds}</p>
                </div>
              </div>
            </div>
          </div>
            {/* Results Display Area */}
            <div className="xl:col-span-7 space-y-6">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className="bg-white h-[550px] rounded-[3rem] border border-slate-200/60 flex flex-col items-center justify-center text-center p-12"
                >
                  <div className="relative mb-10">
                    <div className="w-24 h-24 border-[6px] border-slate-100 rounded-full"></div>
                    <div className="w-24 h-24 border-[6px] border-indigo-600 rounded-full border-t-transparent animate-spin absolute inset-0"></div>
                    <Activity className="w-8 h-8 text-indigo-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">System Scan in Progress</h3>
                  <p className="text-slate-400 max-w-sm text-sm font-medium leading-relaxed">
                    Analyzing behavioral vectors and cross-referencing global threat databases for anomaly detection...
                  </p>
                </motion.div>
              ) : currentResult ? (
                <ResultDisplay key="result" result={currentResult} />
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="bg-white h-[550px] rounded-[3rem] border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-12 group"
                >
                  <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-slate-100">
                    <ShieldAlert className="w-12 h-12 text-slate-200" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400 uppercase tracking-widest mb-2">Awaiting Transaction</h3>
                  <p className="text-slate-400 max-w-xs text-sm font-medium">Inject a transaction payload into the audit terminal to generate a security assessment.</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* History Strip */}
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200/60 overflow-hidden">
               <div className="flex items-center justify-between mb-4 px-2">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Analysis Stream</h4>
                 <div className="h-1 flex-grow mx-4 bg-slate-50 rounded-full"></div>
               </div>
               <div className="flex items-center space-x-3 overflow-x-auto pb-2 custom-scrollbar">
                {history.length > 0 ? history.map((item, idx) => (
                  <motion.div 
                    key={item.data.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex-shrink-0 bg-slate-50 p-4 rounded-2xl border border-slate-100 min-w-[190px] hover:bg-white hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                        {new Date(item.data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <div className={`w-2 h-2 rounded-full ${item.result.prediction === 'Fraud' ? 'bg-rose-500' : 'bg-emerald-500'} animate-pulse`}></div>
                    </div>
                    <p className="font-black text-slate-800 mb-1 leading-none text-lg">${item.data.amount.toLocaleString()}</p>
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{item.data.type}</p>
                  </motion.div>
                )) : (
                  <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest py-4 pl-2">Stream offline - no active scans</p>
                )}
              </div>
            </div>
          </div>
            </>
          )}
        </main>

        {/* Floating Action Button for AI Chat */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`fixed bottom-8 right-8 w-16 h-16 rounded-full shadow-2xl z-50 flex items-center justify-center transition-all duration-300 ${
            isChatOpen 
              ? 'bg-slate-900 text-white rotate-90' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
          }`}
        >
          {isChatOpen ? (
            <MessageSquareDiff className="w-7 h-7" />
          ) : (
            <div className="relative">
              <Sparkles className="w-7 h-7" />
              {currentResult && currentResult.prediction === 'Fraud' && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 border-2 border-white rounded-full animate-bounce"></span>
              )}
            </div>
          )}
        </motion.button>

        {/* AI Assistant Overlay */}
        <ChatAssistant 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
          lastTransaction={currentData}
          lastResult={currentResult}
        />
      </div>
    </div>
  );
};

export default App;