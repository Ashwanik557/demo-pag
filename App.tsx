
import React, { useState, useCallback, useEffect } from 'react';
import { Upload, FileText, Download, RefreshCw, Zap, Sparkles } from 'lucide-react';
import Sidebar from './components/Sidebar';
import KPICard from './components/KPICard';
import ChartSection from './components/ChartSection';
import { CampaignData, AppState, KPIStats } from './types';
import { parseFile, mapCampaignData, calculateStats } from './services/dataProcessor';
import { getAuditInsights } from './services/geminiService';

const initialStats: KPIStats = {
  ctr: 0, cpc: 0, cpm: 0, cvr: 0, cpa: 0, roas: 0, aov: 0, rpc: 0, rpv: 0, profit: 0, margin: 0,
  perfIndex: 0, growthIndex: 0, effIndex: 0
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    data: [],
    headers: [],
    stats: initialStats,
    retailerName: "QLIFE AUDITOR",
    isLoading: false,
    insights: ""
  });

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState(prev => ({ ...prev, isLoading: true }));
    try {
      const { data: rows, headers } = await parseFile(file);
      const mapped = mapCampaignData(rows, headers);
      const stats = calculateStats(mapped);
      
      setState(prev => ({
        ...prev,
        data: mapped,
        headers,
        stats,
        retailerName: mapped[0]?.retailer || "QLIFE AUDITOR",
        isLoading: false
      }));
    } catch (err) {
      console.error(err);
      alert("Error processing file. Please check format.");
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const generateAIInsights = async () => {
    if (state.data.length === 0) return;
    setState(prev => ({ ...prev, isLoading: true }));
    const result = await getAuditInsights(state.stats, state.data);
    setState(prev => ({ ...prev, insights: result, isLoading: false }));
  };

  const exportPDF = () => {
    const element = document.getElementById('report-canvas');
    if (element) {
      const opt = {
        margin: 0.2,
        filename: `${state.retailerName}_Audit.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, backgroundColor: '#050505' },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' }
      };
      // @ts-ignore
      html2pdf().set(opt).from(element).save();
    }
  };

  return (
    <div className="flex bg-obsidian min-h-screen text-white">
      <Sidebar />
      
      <main className="ml-60 flex-1 p-8" id="report-canvas">
        <header className="mb-10 text-center relative">
          <div className="text-4xl font-cinzel text-gold uppercase tracking-[12px] drop-shadow-[0_0_15px_rgba(212,175,55,0.4)] mb-2">
            {state.retailerName}
          </div>
          <div className="text-[10px] text-gray-500 tracking-[4px] uppercase font-bold">Precision Performance Audit</div>
        </header>

        {/* Toolbar */}
        <div className="flex flex-wrap gap-4 mb-10 no-print justify-center items-center">
          <label className="flex items-center gap-2 bg-gradient-to-br from-gold to-gold-glow text-black font-extrabold text-[11px] uppercase py-2.5 px-6 rounded-lg cursor-pointer hover:opacity-90 transition-all shadow-[0_4px_15px_rgba(212,175,55,0.2)]">
            <Upload className="w-4 h-4" />
            Upload Ledger
            <input type="file" hidden onChange={handleFileUpload} accept=".csv,.xlsx,.xls" />
          </label>
          
          <button 
            onClick={generateAIInsights}
            disabled={state.data.length === 0 || state.isLoading}
            className="flex items-center gap-2 bg-white/5 border border-gold/30 text-gold font-extrabold text-[11px] uppercase py-2.5 px-6 rounded-lg hover:bg-gold/10 transition-all disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            AI Insights
          </button>

          <button 
            onClick={exportPDF}
            disabled={state.data.length === 0}
            className="flex items-center gap-2 bg-white/5 border border-white/20 text-white font-extrabold text-[11px] uppercase py-2.5 px-6 rounded-lg hover:bg-white/10 transition-all"
          >
            <Download className="w-4 h-4" />
            Export Audit
          </button>

          {state.isLoading && <RefreshCw className="w-5 h-5 animate-spin text-gold" />}
        </div>

        {state.data.length > 0 ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* KPI Section */}
            <div className="mb-10">
              <h3 className="font-cinzel text-gold text-sm tracking-widest border-l-4 border-gold pl-3 mb-6">Core Performance Metrics</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <KPICard label="CTR" value={`${(state.stats.ctr * 100).toFixed(2)}%`} />
                <KPICard label="CPC" value={`$${state.stats.cpc.toFixed(2)}`} />
                <KPICard label="CPM" value={`$${state.stats.cpm.toFixed(2)}`} />
                <KPICard label="CVR" value={`${(state.stats.cvr * 100).toFixed(2)}%`} />
                <KPICard label="CPA" value={`$${state.stats.cpa.toFixed(2)}`} />
                <KPICard label="ROAS" value={`${state.stats.roas.toFixed(2)}x`} />
              </div>
            </div>

            <div className="mb-10">
              <h3 className="font-cinzel text-gold text-sm tracking-widest border-l-4 border-gold pl-3 mb-6">Revenue & Profit Intelligence</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <KPICard label="AOV" value={`$${state.stats.aov.toFixed(2)}`} />
                <KPICard label="RPC" value={`$${state.stats.rpc.toFixed(2)}`} />
                <KPICard label="RPV" value={`$${state.stats.rpv.toFixed(2)}`} />
                <KPICard label="Net Profit" value={`$${state.stats.profit.toLocaleString()}`} />
                <KPICard label="Margin" value={`${(state.stats.margin * 100).toFixed(2)}%`} />
              </div>
            </div>

            <div className="mb-10">
              <h3 className="font-cinzel text-gold text-sm tracking-widest border-l-4 border-gold pl-3 mb-6">Strategic Efficiency Indices</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <KPICard variant="white" label="Performance Index" value={state.stats.perfIndex.toFixed(4)} subValue="CTR x CVR x ROAS" />
                <KPICard variant="white" label="Growth Index" value={state.stats.growthIndex.toFixed(4)} subValue="(Rev/Spend) x (Ord/Clk)" />
                <KPICard variant="white" label="Efficiency Index" value={state.stats.effIndex.toFixed(4)} subValue="Revenue / Views" />
              </div>
            </div>

            <ChartSection data={state.data} />

            {/* AI Insights Section */}
            {state.insights && (
              <div className="mb-10 bg-gold/5 border border-gold/20 p-8 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <Zap className="text-gold w-6 h-6 fill-gold" />
                  <h3 className="font-cinzel text-gold text-xl tracking-wider">Strategic AI Analysis</h3>
                </div>
                <div className="prose prose-invert max-w-none text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {state.insights}
                </div>
              </div>
            )}

            {/* Data Ledger */}
            <div className="mb-10">
              <h3 className="font-cinzel text-gold text-sm tracking-widest border-l-4 border-gold pl-3 mb-6">Detailed Campaign Ledger</h3>
              <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="bg-black/80 border-b border-gold/50">
                      {state.headers.map((h, i) => (
                        <th key={i} className="px-4 py-4 text-gold uppercase tracking-tighter font-bold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {state.data.map((row, i) => (
                      <tr key={i} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                        {row.raw.map((cell: any, ci: number) => (
                          <td key={ci} className="px-4 py-3 text-gray-400 whitespace-nowrap">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[500px] border-2 border-dashed border-white/5 rounded-3xl text-gray-600">
             <FileText className="w-20 h-20 mb-4 opacity-10" />
             <p className="font-cinzel text-sm tracking-widest">Awaiting Ledger Protocol</p>
             <p className="text-[10px] mt-2 text-gray-700">Upload CSV or Excel to begin audit sequence</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
