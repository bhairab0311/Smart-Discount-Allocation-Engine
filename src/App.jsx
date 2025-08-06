import React, { useState } from "react";
import { Plus, Trash2, Calculator, Download, Users } from "lucide-react";

function App() {
  const [siteKitty, setSiteKitty] = useState(10000);
  const [salesAgents, setSalesAgents] = useState([
    { id: "A1", performanceScore: 90, seniorityMonths: 18, targetAchievedPercent: 85, activeClients: 12 },
    { id: "A2", performanceScore: 70, seniorityMonths: 6, targetAchievedPercent: 60, activeClients: 8 },
  ]);
  const [allocations, setAllocations] = useState([]);
  const [showResults, setShowResults] = useState(false);

  const addAgent = () => {
    const newId = `A${salesAgents.length + 1}`;
    setSalesAgents([
      ...salesAgents,
      { id: newId, performanceScore: 75, seniorityMonths: 12, targetAchievedPercent: 70, activeClients: 5 },
    ]);
  };

  const removeAgent = (id) => {
    setSalesAgents(salesAgents.filter((agent) => agent.id !== id));
  };

  const updateAgent = (id, field, value) => {
    setSalesAgents(
      salesAgents.map((agent) => (agent.id === id ? { ...agent, [field]: value } : agent))
    );
  };

  const calculateAllocations = () => {
    if (salesAgents.length === 0 || siteKitty <= 0) return;

    // (Calculation logic remains unchanged)

    const performanceScores = salesAgents.map((a) => a.performanceScore);
    const seniorityValues = salesAgents.map((a) => a.seniorityMonths);
    const targetValues = salesAgents.map((a) => a.targetAchievedPercent);
    const clientValues = salesAgents.map((a) => a.activeClients);

    const normalize = (val, min, max) => (max === min ? 1 : (val - min) / (max - min));

    const [minPerf, maxPerf] = [Math.min(...performanceScores), Math.max(...performanceScores)];
    const [minSen, maxSen] = [Math.min(...seniorityValues), Math.max(...seniorityValues)];
    const [minTarget, maxTarget] = [Math.min(...targetValues), Math.max(...targetValues)];
    const [minClient, maxClient] = [Math.min(...clientValues), Math.max(...clientValues)];

    const weights = { performance: 0.35, seniority: 0.2, target: 0.3, clients: 0.15 };

    const agentScores = salesAgents.map((agent) => {
      const normalized = {
        performance: normalize(agent.performanceScore, minPerf, maxPerf),
        seniority: normalize(agent.seniorityMonths, minSen, maxSen),
        target: normalize(agent.targetAchievedPercent, minTarget, maxTarget),
        clients: normalize(agent.activeClients, minClient, maxClient),
      };

      const compositeScore =
        normalized.performance * weights.performance +
        normalized.seniority * weights.seniority +
        normalized.target * weights.target +
        normalized.clients * weights.clients;

      return { ...agent, compositeScore, normalized };
    });

    const totalComposite = agentScores.reduce((sum, a) => sum + a.compositeScore, 0);

    const finalAllocations = agentScores.map((agent) => {
      const proportion = totalComposite > 0 ? agent.compositeScore / totalComposite : 1 / salesAgents.length;
      const assignedDiscount = Math.round(siteKitty * proportion);

      let justification = "";
      if (agent.performanceScore >= 85 && agent.seniorityMonths >= 12) {
        justification = "Consistently high performance and long-term contribution";
      } else if (agent.performanceScore >= 70) {
        justification = "Moderate performance with potential for growth";
      } else {
        justification = "Needs improvement but has opportunity to grow";
      }

      return { id: agent.id, assignedDiscount, justification };
    });

    setAllocations(finalAllocations);
    setShowResults(true);
  };

  const exportResults = () => {
    const data = {
      siteKitty,
      totalAllocated: allocations.reduce((sum, a) => sum + a.assignedDiscount, 0),
      allocations,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "discount-allocation-results.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalAllocated = allocations.reduce((sum, a) => sum + a.assignedDiscount, 0);

  return (
    <div className="min-h-screen bg-gradient-to-tr from-cyan-50 via-white to-emerald-50 p-8">
      <div className="container mx-auto max-w-6xl">
        <header className="text-center mb-12 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-teal-400 to-emerald-500 rounded-3xl mb-6 shadow-lg">
            <Calculator className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold text-emerald-800 mb-3 tracking-tight">
            Smart Discount Allocation Engine
          </h1>
          <p className="text-lg text-emerald-700 max-w-xl mx-auto leading-relaxed">
            Distribute discount budgets intelligently based on performance, seniority, target achievement, and client management.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
         
            <section className="bg-white rounded-3xl shadow-md p-8 border border-emerald-200">
              <h2 className="text-2xl font-semibold text-emerald-700 mb-6 border-l-4 border-emerald-400 pl-4">
                Discount Kitty Configuration
              </h2>
              <label className="block mb-3 text-emerald-600 font-semibold text-lg">Total Available Budget (₹)</label>
              <input
                type="number"
                value={siteKitty}
                onChange={(e) => setSiteKitty(Number(e.target.value))}
                min={0}
                className="w-full px-6 py-4 rounded-xl border border-emerald-300 focus:outline-none focus:ring-4 focus:ring-emerald-300 text-xl font-semibold placeholder-emerald-300 transition"
                placeholder="Enter total discount budget"
              />
            </section>

            <section className="bg-white rounded-3xl shadow-md p-8 border border-emerald-200">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-semibold text-emerald-700 border-l-4 border-emerald-400 pl-4">
                  Sales Agents ({salesAgents.length})
                </h2>
                <button
                  onClick={addAgent}
                  className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-semibold shadow-lg hover:from-teal-600 hover:to-emerald-700 transition"
                >
                  <Plus className="w-6 h-6" />
                  Add Agent
                </button>
              </div>

              <div className="space-y-6 max-h-[480px] overflow-y-auto pr-3 scrollbar-thin scrollbar-thumb-emerald-400 scrollbar-track-emerald-100">
                {salesAgents.map((agent) => (
                  <div
                    key={agent.id}
                    className="p-6 bg-emerald-50 rounded-3xl border border-emerald-300 shadow-sm hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 flex items-center justify-center text-white font-bold text-lg select-none">
                          {agent.id}
                        </div>
                        <h3 className="font-semibold text-emerald-700 text-xl">Agent {agent.id}</h3>
                      </div>
                      {salesAgents.length > 1 && (
                        <button
                          onClick={() => removeAgent(agent.id)}
                          className="p-3 rounded-lg text-red-600 hover:bg-red-100 transition"
                          aria-label={`Remove agent ${agent.id}`}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-emerald-800">
                      <div>
                        <label className="block font-semibold mb-1">Performance Score (0-100)</label>
                        <input
                          type="number"
                          value={agent.performanceScore}
                          onChange={(e) => updateAgent(agent.id, "performanceScore", Number(e.target.value))}
                          min="0"
                          max="100"
                          className="w-full px-5 py-3 rounded-lg border border-emerald-300 focus:ring-emerald-400 focus:outline-none text-lg transition"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Seniority (months)</label>
                        <input
                          type="number"
                          value={agent.seniorityMonths}
                          onChange={(e) => updateAgent(agent.id, "seniorityMonths", Number(e.target.value))}
                          min="0"
                          className="w-full px-5 py-3 rounded-lg border border-emerald-300 focus:ring-emerald-400 focus:outline-none text-lg transition"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Target Achievement (%)</label>
                        <input
                          type="number"
                          value={agent.targetAchievedPercent}
                          onChange={(e) => updateAgent(agent.id, "targetAchievedPercent", Number(e.target.value))}
                          min="0"
                          max="200"
                          className="w-full px-5 py-3 rounded-lg border border-emerald-300 focus:ring-emerald-400 focus:outline-none text-lg transition"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Active Clients</label>
                        <input
                          type="number"
                          value={agent.activeClients}
                          onChange={(e) => updateAgent(agent.id, "activeClients", Number(e.target.value))}
                          min="0"
                          className="w-full px-5 py-3 rounded-lg border border-emerald-300 focus:ring-emerald-400 focus:outline-none text-lg transition"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 pt-8 border-t border-emerald-300">
                <button
                  onClick={calculateAllocations}
                  disabled={salesAgents.length === 0}
                  className="w-full bg-gradient-to-r from-teal-600 to-emerald-700 text-white py-5 rounded-3xl text-xl font-bold shadow-lg hover:from-emerald-700 hover:to-teal-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-4"
                >
                  <Calculator className="w-7 h-7" />
                  Calculate Allocations
                </button>
              </div>
            </section>
          </div>

          <div className="space-y-8">
            {showResults ? (
              <>
                <section className="bg-gradient-to-tr from-teal-600 to-emerald-700 rounded-3xl shadow-xl p-8 text-white">
                  <h3 className="text-2xl font-extrabold mb-6 flex items-center gap-4">
                    <Users className="w-7 h-7" />
                    Allocation Summary
                  </h3>
                  <div className="text-lg font-semibold space-y-5">
                    <div className="flex justify-between">
                      <span>Total Budget:</span>
                      <span>₹{siteKitty.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Allocated:</span>
                      <span>₹{totalAllocated.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Remaining:</span>
                      <span>₹{(siteKitty - totalAllocated).toLocaleString()}</span>
                    </div>
                    <div className="pt-6 border-t border-white/30 flex justify-between text-sm">
                      <span>Efficiency:</span>
                      <span>{((totalAllocated / siteKitty) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-3xl shadow-xl p-6 border border-emerald-200 max-h-[600px] overflow-auto font-mono text-sm whitespace-pre-wrap">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-emerald-700">Allocations JSON Data</h3>
                    <button
                      onClick={exportResults}
                      className="inline-flex items-center gap-2 px-4 py-2 text-teal-600 hover:bg-teal-100 rounded-lg transition"
                      title="Export JSON"
                    >
                      <Download className="w-5 h-5" />
                      Export
                    </button>
                  </div>

                  <pre>{JSON.stringify({ siteKitty, totalAllocated, allocations }, null, 2)}</pre>
                </section>
              </>
            ) : (
              <section className="bg-white/90 rounded-3xl shadow-xl p-10 border border-emerald-200 text-center text-emerald-700">
                <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <Calculator className="w-10 h-10 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">Ready to Calculate</h3>
                <p className="max-w-md mx-auto text-lg leading-relaxed">
                  Configure your sales agents and click <strong>Calculate Allocations</strong> to see the intelligent distribution.
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;








