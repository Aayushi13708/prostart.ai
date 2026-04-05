'use client';
import React, { useState, useEffect } from 'react';
import { 
  Send, LayoutDashboard, Search, Zap, Mail, Coffee, 
  BarChart3, Settings, ShieldCheck, Sparkles, PlusCircle, 
  Bell, User, Award, TrendingUp, Lightbulb, ChevronRight, CheckCircle2 
} from 'lucide-react';

// --- GROQ CONFIGURATION ---
const GROQ_API_KEY ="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"; 
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export default function ProStartPlatform() {
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [input, setInput] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [currentScenario, setCurrentScenario] = useState<any>(null);
  const [isCustomMode, setIsCustomMode] = useState(false);
  
  // Profile & Stats State
  const [profile, setProfile] = useState({
    firstName: 'Alex',
    lastName: 'Johnson',
    email: 'alex.j@prostart.ai',
    notifications: true,
    reliabilityIndex: 98.4,
    completedScenarios: 24,
    sessionsToday: 3
  });

  const [chat, setChat] = useState([{ role: 'ai', text: `Welcome ${profile.firstName}. Groq LPU™ Intelligence is now active.` }]);

  const getInitials = () => `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

  useEffect(() => {
    let initialMessage = "";
    if (activeTab === 'lab') {
      initialMessage = "🧪 **EMPATHY LAB**\n\nChoose a preset scenario or click **'+ New Custom Scenario'** to simulate a specific challenge you're facing. I will roleplay the counterpart.";
    } else if (activeTab === 'ghostwriter') {
      initialMessage = "📝 **GHOSTWRITER TERMINAL**\n\nWelcome to your professional drafting suite. I can help you craft high-impact emails, sensitive Slack messages, or executive summaries.\n\n**What are we writing today?**";
    } else if (activeTab === 'meeting') {
      initialMessage = "☕ **STRATEGIC MEETING PREP**\n\nObjective-driven preparation is the key to leadership. Provide the meeting context, and I will generate a strategy, potential objections, and talking points.\n\n**What is the goal of your upcoming session?**";
    } else if (activeTab === 'dashboard') {
      initialMessage = `Welcome back, ${profile.firstName}. Your workspace is optimized.`;
    }

    if (initialMessage) setChat([{ role: 'ai', text: initialMessage }]);
    setCurrentScenario(null);
    setIsCustomMode(false);
  }, [activeTab, profile.firstName]);

  const scenarioLibrary = [
    { title: "Angry Boss (Missed Deadline)", persona: "Aggressive Manager", context: "You missed a major report deadline.", prompt: "This is unacceptable. Explain yourself immediately." },
    { title: "Salary Negotiation", persona: "HR Director", context: "Asking for a raise after a year of high performance.", prompt: "Budget cycles are tight. Why should we prioritize your increase right now?" },
    { title: "Unclear Instructions", persona: "Vague Team Lead", context: "Conflicting project goals given verbally.", prompt: "Why haven't you started yet? We are on a very tight deadline." },
    { title: "Lazy Teammate", persona: "Defensive Peer", context: "A teammate is avoiding their part of a shared project.", prompt: "I'm busy with other stuff. Can you just finish my section for me?" }
  ];

  const askAI = async (userText: string, scenario: any) => {
    const systemPrompt = `
      You are a Professional Corporate Coach. The user is in a simulation: "${scenario.title}".
      The persona talking to them is: "${scenario.persona}".
      The context is: "${scenario.context}".
      
      INSTRUCTIONS:
      1. Roleplay the short reaction of the ${scenario.persona} to the user's text.
      2. Provide "📊 SIMULATION FEEDBACK".
      3. Give a Score (0-100%).
      4. Provide an Observation on their tone and professionalism.
      5. Provide an "Improved Response" using corporate jargon.
    `;

    try {
      const response = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Authorization": `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userText }],
          temperature: 0.7
        })
      });
      const data = await response.json();
      return data.choices[0].message.content;
    } catch (err) {
      return "⚠️ Connectivity Error: Please check Groq API status.";
    }
  };

  const handleSendMessage = async (content?: any, isScenario = false) => {
    const userInput = isScenario ? "" : (content || input);
    if (!userInput.trim() && !isScenario) return;
    
    setChat(prev => [...prev, { role: 'user', text: isScenario ? `Initiating: ${content.title}` : userInput }]);
    setLoading(true);
    setInput('');

    if (isScenario) {
      if (content.isCustomSetup) {
        setIsCustomMode(true);
        setCurrentScenario(null);
        setChat(prev => [...prev, { role: 'ai', text: "📝 **CUSTOM SCENARIO SETUP**\n\nWhat's the situation? Tell me who you are talking to and what the conflict is." }]);
        setLoading(false);
      } else {
        setCurrentScenario(content);
        setChat(prev => [...prev, { role: 'ai', text: `📍 **SITUATION:** ${content.context}\n\n**${content.persona}:** "${content.prompt}"` }]);
        setLoading(false);
      }
    } else if (isCustomMode && !currentScenario) {
        const newScenario = { title: "Custom Challenge", persona: "Your Contact", context: userInput, prompt: "What are we going to do about this?" };
        setCurrentScenario(newScenario);
        setIsCustomMode(false);
        setChat(prev => [...prev, { role: 'ai', text: `✅ **Scenario Created.**\n\n**Situation:** ${userInput}\n\nI am now roleplaying as the person in this situation. How do you respond to them?` }]);
        setLoading(false);
    } else {
      const aiResponse = await askAI(userInput, currentScenario || { title: "General Advice", persona: "Pro Coach", context: "Professional workplace support" });
      setChat(prev => [...prev, { role: 'ai', text: aiResponse }]);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-white border-r flex flex-col shrink-0">
        <div className="p-8 font-black text-2xl text-blue-600 italic uppercase tracking-tighter">ProStart.AI</div>
        <nav className="flex-1 px-4 space-y-1">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
            { id: 'lab', icon: Zap, label: 'Empathy Lab' },
            { id: 'ghostwriter', icon: Mail, label: 'Ghostwriter' },
            { id: 'meeting', icon: Coffee, label: 'Meeting Prep' },
            { id: 'progress', icon: BarChart3, label: 'Progress' },
            { id: 'settings', icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-3 p-4 rounded-xl font-bold transition-all ${activeTab === item.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}>
                <item.icon size={20} /> {item.label}
            </button>
          ))}
        </nav>
        <div className="p-6 m-4 bg-orange-50 rounded-2xl border border-orange-100 text-[10px] text-orange-700 font-bold uppercase flex items-center gap-2">
          <ShieldCheck size={16}/> Groq LPU™ Active
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* HEADER */}
        <header className="h-20 bg-white border-b flex items-center justify-between px-10 shrink-0">
          <div className="flex items-center gap-4 bg-slate-100 px-6 py-2 rounded-2xl w-[400px] border border-slate-200">
            <Search size={18} className="text-slate-400" />
            <input className="bg-transparent outline-none text-sm w-full font-medium" placeholder="Search training history..." />
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right">
                <p className="text-[10px] font-black uppercase text-slate-400">EQ Performance</p>
                <p className="text-sm font-bold text-slate-700">{profile.firstName} {profile.lastName}</p>
             </div>
             <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-blue-200">{getInitials()}</div>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-8 bg-gradient-to-br from-blue-700 to-indigo-900 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden">
                        <h1 className="text-5xl font-black mb-4 uppercase italic tracking-tighter">Coach Active.</h1>
                        <p className="text-blue-100 text-lg opacity-80 mb-8 max-w-md">Practice complex workplace diplomacy with ultra-low latency LPU inference.</p>
                        
                        <div className="flex gap-6 mb-10">
                            <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20">
                                <p className="text-[10px] uppercase font-bold opacity-60 mb-1">Total Sessions Completed</p>
                                <p className="text-3xl font-black italic">{profile.completedScenarios}</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20">
                                <p className="text-[10px] uppercase font-bold opacity-60 mb-1">Reliability Index</p>
                                <p className="text-3xl font-black italic">{profile.reliabilityIndex}%</p>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20">
                                <p className="text-[10px] uppercase font-bold opacity-60 mb-1">Sessions Today</p>
                                <p className="text-3xl font-black italic">{profile.sessionsToday}</p>
                            </div>
                        </div>

                        {/* Recent History Inline for Dashboard */}
                        <div className="bg-black/20 rounded-3xl p-6 backdrop-blur-sm border border-white/5">
                           <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-50">Recent Session Activity</h4>
                           <div className="flex gap-2">
                              {[1,2,3,4,5,6,7].map((i) => (
                                <div key={i} className={`h-8 flex-1 rounded-md ${i <= 5 ? 'bg-emerald-400/40 border border-emerald-400/50' : 'bg-white/5 border border-white/10'}`}></div>
                              ))}
                           </div>
                           <p className="text-[10px] mt-3 font-bold opacity-40 uppercase">Daily Goal: 5/7 Sessions</p>
                        </div>
                        <Sparkles className="absolute -right-16 -bottom-16 opacity-10" size={350} />
                    </div>
                    
                    <div className="col-span-4 flex flex-col gap-6">
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col flex-1">
                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                              <Lightbulb size={24}/>
                            </div>
                            <h3 className="font-black uppercase text-xs text-slate-400 tracking-widest mb-3">Professional Tip</h3>
                            <p className="text-slate-800 font-bold text-lg leading-snug italic">
                              "Instead of saying 'I don't know', try 'I'll find out and circle back by EOD.' It signals ownership."
                            </p>
                        </div>

                        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
                            <h3 className="font-black uppercase text-[10px] text-slate-400 tracking-widest mb-4">Quick Action</h3>
                            <button onClick={() => setActiveTab('lab')} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
                               Next Training <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* New Session Summary List on Dashboard */}
                <div className="bg-white rounded-[3.5rem] border border-slate-200 p-10">
                   <div className="flex justify-between items-center mb-8">
                      <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-3">
                        <CheckCircle2 className="text-emerald-500" /> Completed Session Log
                      </h3>
                      <button onClick={() => setActiveTab('progress')} className="text-xs font-black text-blue-600 uppercase">View All Metrics</button>
                   </div>
                   <div className="grid grid-cols-3 gap-6">
                      {[
                        { title: 'Salary Talk', score: 92, time: '2h ago' },
                        { title: 'Crisis Comm', score: 84, time: '5h ago' },
                        { title: 'Peer Sync', score: 76, time: 'Yesterday' }
                      ].map((session, i) => (
                        <div key={i} className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                           <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{session.time}</p>
                           <p className="font-bold text-slate-800 mb-3">{session.title}</p>
                           <div className="flex items-center justify-between">
                              <div className="h-1.5 flex-1 bg-slate-200 rounded-full overflow-hidden mr-4">
                                 <div className="h-full bg-blue-600 rounded-full" style={{ width: `${session.score}%` }}></div>
                              </div>
                              <span className="text-xs font-black text-blue-600">{session.score}%</span>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
            </div>
          )}

          {/* PROGRESS */}
          {activeTab === 'progress' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div className="flex justify-between items-end">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Your Progress</h2>
                  <p className="text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-full">Level: Senior Diplomat</p>
                </div>
                <div className="grid grid-cols-4 gap-6">
                    {[
                        { label: 'Avg Feedback', value: '82%', icon: Award, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Growth rate', value: '+14.2%', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                        { label: 'Total Sessions', value: profile.completedScenarios, icon: Zap, color: 'text-orange-500', bg: 'bg-orange-50' },
                        { label: 'Tone Stability', value: 'High', icon: ShieldCheck, color: 'text-purple-600', bg: 'bg-purple-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4`}><stat.icon size={20} /></div>
                            <p className="text-[10px] font-black uppercase text-slate-400">{stat.label}</p>
                            <p className="text-2xl font-black text-slate-800">{stat.value}</p>
                        </div>
                    ))}
                </div>
                <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
                    <h3 className="font-black text-sm uppercase mb-8 flex items-center gap-2"><BarChart3 size={18} className="text-blue-600"/> Recent Scenario Mastery</h3>
                    <div className="space-y-2">
                        {[
                            { title: 'Salary Negotiation', score: '92%', date: 'Apr 05, 2026', tag: 'Negotiation' },
                            { title: 'Angry Boss (Missed Deadline)', score: '88%', date: 'Apr 04, 2026', tag: 'Crisis' },
                            { title: 'Public Error Correction', score: '64%', date: 'Apr 02, 2026', tag: 'Conflict' },
                            { title: 'Lazy Teammate', score: '79%', date: 'Mar 30, 2026', tag: 'Management' },
                        ].map((act, i) => (
                            <div key={i} className="flex items-center justify-between p-5 hover:bg-slate-50 rounded-2xl transition-colors border-b border-slate-50 last:border-0">
                                <div className="flex items-center gap-5">
                                    <div className={`w-3 h-3 rounded-full ${parseInt(act.score) > 80 ? 'bg-emerald-500' : 'bg-orange-400'}`} />
                                    <div>
                                      <p className="font-bold text-slate-700">{act.title}</p>
                                      <p className="text-[10px] uppercase font-bold text-slate-400">{act.tag}</p>
                                    </div>
                                </div>
                                <div className="flex gap-12 items-center">
                                    <span className="text-xs font-bold text-slate-400 italic">{act.date}</span>
                                    <span className="w-12 text-right font-black text-blue-600 text-lg">{act.score}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
                <div className="bg-white p-12 rounded-[3.5rem] border shadow-sm">
                    <h2 className="text-2xl font-black uppercase mb-10 flex items-center gap-3"><User className="text-blue-600" /> User Profile</h2>
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">First Name</label>
                                <input className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 ring-blue-500 outline-none" value={profile.firstName} onChange={(e) => setProfile({...profile, firstName: e.target.value})} />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Last Name</label>
                                <input className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 ring-blue-500 outline-none" value={profile.lastName} onChange={(e) => setProfile({...profile, lastName: e.target.value})} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Email Address</label>
                            <input className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold focus:ring-2 ring-blue-500 outline-none" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} />
                        </div>
                        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><Bell size={20}/></div>
                                <div><p className="font-bold text-slate-700">Push Notifications</p><p className="text-xs text-slate-400 font-medium">Get real-time feedback alerts</p></div>
                            </div>
                            <button onClick={() => setProfile({...profile, notifications: !profile.notifications})} className={`w-16 h-9 rounded-full relative transition-all duration-300 ${profile.notifications ? 'bg-blue-600' : 'bg-slate-200'}`}>
                                <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full shadow-md transition-all duration-300 ${profile.notifications ? 'left-8' : 'left-1.5'}`} />
                            </button>
                        </div>
                        <button className="w-full mt-8 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700">Update Profile</button>
                    </div>
                </div>
            </div>
          )}

          {/* CHAT INTERFACES */}
          {(activeTab === 'lab' || activeTab === 'ghostwriter' || activeTab === 'meeting') && (
            <div className="grid grid-cols-12 gap-8 h-[600px] max-w-7xl mx-auto">
              <div className={`${activeTab === 'lab' ? 'col-span-8' : 'col-span-12'} bg-white rounded-[3.5rem] shadow-2xl border border-slate-200 flex flex-col overflow-hidden`}>
                <div className="flex-1 p-10 space-y-6 overflow-y-auto bg-slate-50/30 whitespace-pre-wrap">
                  {chat.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'ai' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`p-6 rounded-[2rem] text-sm max-w-[85%] shadow-sm leading-relaxed ${m.role === 'ai' ? 'bg-white border border-slate-100 text-slate-700' : 'bg-blue-600 text-white font-medium'}`}>{m.text}</div>
                    </div>
                  ))}
                  {loading && <div className="text-[10px] font-black text-orange-500 animate-pulse uppercase tracking-widest flex items-center gap-2"><Zap size={14}/> Groq Inference Processing...</div>}
                </div>
                <div className="p-8 border-t border-slate-100 flex gap-4 bg-white">
                  <input className="flex-1 bg-slate-100 rounded-2xl px-8 py-5 text-sm outline-none font-bold placeholder:text-slate-400 focus:ring-4 ring-blue-50 transition-all" placeholder={isCustomMode ? "Detail the scenario setup..." : "Type your professional response..."} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
                  <button onClick={() => handleSendMessage()} className="bg-blue-600 text-white w-16 h-16 rounded-2xl shadow-2xl shadow-blue-100 flex items-center justify-center hover:bg-blue-700 hover:-rotate-12 transition-all shrink-0"><Send size={24} /></button>
                </div>
              </div>
              {activeTab === 'lab' && (
                <div className="col-span-4 bg-white p-8 rounded-[3.5rem] border border-slate-200 shadow-sm overflow-y-auto">
                    <h3 className="text-[11px] font-black uppercase text-slate-400 mb-6 tracking-widest px-2">Sim Library</h3>
                    <div className="space-y-3">
                        <button onClick={() => handleSendMessage({ title: "Custom Sim", isCustomSetup: true }, true)} className="w-full text-left p-5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-[2rem] border-2 border-dashed border-blue-200 transition-all font-black text-xs uppercase flex items-center gap-3 group">
                           <PlusCircle size={20} className="group-hover:rotate-90 transition-all" /> New Custom Scenario
                        </button>
                        <div className="h-px bg-slate-100 my-6" />
                        {scenarioLibrary.map((s, i) => (
                            <button key={i} onClick={() => handleSendMessage(s, true)} className="w-full text-left p-6 bg-white hover:bg-blue-600 hover:text-white rounded-[2rem] border border-slate-100 transition-all font-bold text-sm shadow-sm group">
                              <span className="block mb-1 group-hover:translate-x-1 transition-transform">{s.title}</span>
                              <span className="text-[9px] uppercase opacity-50 block font-black tracking-widest italic">Target: {s.persona}</span>
                            </button>
                        ))}
                    </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}