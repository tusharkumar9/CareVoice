import React, { useState, useEffect, useRef } from 'react';
import Vapi from '@vapi-ai/web';
import { Mic, PhoneOff, Activity, FileText, User, AlertCircle, Clock, HeartPulse, Stethoscope, ChevronRight } from 'lucide-react';

// Vapi Configuration (Logic remains exactly the same)
const vapi = new Vapi(import.meta.env.VITE_VAPI_PUBLIC_KEY);

export default function App() {
  const [callStatus, setCallStatus] = useState('idle'); // 'idle' | 'loading' | 'active'
  const [transcripts, setTranscripts] = useState([]);
  const [report, setReport] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const transcriptEndRef = useRef(null);
  const transcriptsRef = useRef([]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  useEffect(() => {
    const onCallStart = () => {
      setCallStatus('active');
      setIsAnalyzing(false);
    };

    const onCallEnd = async () => {
      setCallStatus('idle');
      
      const fullTranscript = transcriptsRef.current.join('\n');
      if (fullTranscript.trim() !== '') {
        setIsAnalyzing(true);
        try {
          const res = await fetch('http://localhost:5000/api/generate-report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript: fullTranscript }),
          });
          const data = await res.json();
          setReport(data);
        } catch (err) {
          console.error('Report Generation Error:', err);
        } finally {
          setIsAnalyzing(false);
        }
      }
    };

    const onMessage = (message) => {
      if (message.type === 'transcript' && message.transcriptType === 'final') {
        const newText = `${message.role}: ${message.transcript}`;
        setTranscripts((prev) => [...prev, newText]);
        transcriptsRef.current.push(newText);
      }
    };

    const onError = (e) => {
      console.error('Vapi Error:', e);
      setCallStatus('idle');
    };

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('message', onMessage);
    vapi.on('error', onError);

    return () => {
      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
      vapi.off('message', onMessage);
      vapi.off('error', onError);
    };
  }, []);

  const handleStartCall = async () => {
    setCallStatus('loading');
    setReport(null);
    setTranscripts([]);
    transcriptsRef.current = [];

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      await vapi.start(import.meta.env.VITE_VAPI_ASSISTANT_ID);
    } catch (err) {
      console.error('Failed to start call:', err);
      alert('Call Error: ' + (err.message || 'Microphone access issue'));
      setCallStatus('idle');
    }
  };

  const handleEndCall = () => {
    vapi.stop();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 font-sans p-4 sm:p-8 flex flex-col items-center justify-center">
      
      {/* Dashboard Container */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 h-full min-h-[80vh]">
        
        {/* LEFT PANEL - Controls & AI Visualizer */}
        <div className="lg:col-span-5 bg-zinc-900/50 border border-zinc-800/80 rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden backdrop-blur-xl">
          
          {/* Header */}
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800/50 border border-zinc-700 text-xs font-semibold tracking-widest uppercase text-zinc-400 mb-6">
              <Activity size={14} className="text-indigo-400" />
              Terminal Setup
            </div>
            <h1 className="text-4xl font-light text-white mb-2 tracking-tight">Care<span className="font-bold text-indigo-500">Voice</span></h1>
            <p className="text-zinc-500 text-sm">Next-gen autonomous patient intake system.</p>
          </div>

          {/* AI Visualizer (The Orb) */}
          <div className="flex-1 flex flex-col items-center justify-center my-12">
            <div className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-700 ${callStatus === 'active' ? 'bg-indigo-500/10 shadow-[0_0_80px_rgba(99,102,241,0.4)]' : 'bg-zinc-800/30'}`}>
              
              {/* Outer Ring */}
              <div className={`absolute inset-0 rounded-full border-2 border-indigo-500/20 ${callStatus === 'active' ? 'animate-ping opacity-75' : 'opacity-20'}`}></div>
              
              {/* Inner Core */}
              <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500 ${callStatus === 'active' ? 'bg-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.8)]' : 'bg-zinc-700'}`}>
                <Stethoscope size={32} className={callStatus === 'active' ? 'text-white' : 'text-zinc-500'} />
              </div>
            </div>
            
            <div className="mt-8 text-center h-8">
              {callStatus === 'loading' && <span className="text-indigo-400 font-mono text-sm animate-pulse">Initializing connection...</span>}
              {callStatus === 'active' && <span className="text-indigo-400 font-mono text-sm flex items-center gap-2"><span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span> AI is listening</span>}
              {isAnalyzing && <span className="text-emerald-400 font-mono text-sm animate-pulse">Synthesizing report...</span>}
            </div>
          </div>

          {/* Controls */}
          <div className="w-full">
            {callStatus === 'idle' && !isAnalyzing ? (
              <button
                onClick={handleStartCall}
                className="w-full bg-white text-black hover:bg-zinc-200 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-transform active:scale-95"
              >
                <Mic size={20} /> Initialize Screening
              </button>
            ) : (
              <button
                onClick={handleEndCall}
                disabled={isAnalyzing}
                className={`w-full font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-transform ${isAnalyzing ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 active:scale-95'}`}
              >
                <PhoneOff size={20} /> {isAnalyzing ? 'Processing...' : 'End Call & Generate Report'}
              </button>
            )}
          </div>
        </div>

        {/* RIGHT PANEL - Transcript & Report */}
        <div className="lg:col-span-7 bg-black/40 border border-zinc-800/50 rounded-3xl p-6 lg:p-8 flex flex-col h-full overflow-hidden">
          
          {/* Welcome Screen / Empty State */}
          {callStatus === 'idle' && !report && !isAnalyzing && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
              <Activity size={48} className="text-zinc-700 mb-4" />
              <p className="text-lg font-medium text-zinc-400">Awaiting Session Connection</p>
              <p className="text-sm text-zinc-600 mt-2 max-w-sm">Press initialize to begin the real-time AI health assessment protocol.</p>
            </div>
          )}

          {/* Live Transcript */}
          {callStatus === 'active' && (
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800/50">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">Live Transcript Stream</span>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-4 space-y-6 font-mono text-sm">
                {transcripts.length === 0 ? (
                  <div className="text-zinc-600 italic mt-4">System ready. Awaiting voice input...</div>
                ) : (
                  <>
                    {transcripts.map((t, idx) => {
                      const role = t.split(':')[0];
                      const text = t.split(':').slice(1).join(':');
                      const isUser = role === 'user';
                      
                      return (
                        <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                          <span className={`text-[10px] uppercase font-bold tracking-widest mb-1 ${isUser ? 'text-zinc-500' : 'text-indigo-500'}`}>
                            {isUser ? 'Patient' : 'CareVoice AI'}
                          </span>
                          <div className={`px-4 py-3 rounded-lg max-w-[85%] ${isUser ? 'bg-zinc-800/50 text-zinc-300 border-r-2 border-zinc-500' : 'bg-indigo-500/10 text-indigo-100 border-l-2 border-indigo-500'}`}>
                            {text}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={transcriptEndRef} />
                  </>
                )}
              </div>
            </div>
          )}

          {/* Structured Final Report */}
          {report && (
            <div className="h-full flex flex-col animate-fade-in">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-zinc-800/50">
                <FileText size={18} className="text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">Post-Encounter Summary</h2>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
                  <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <User size={14} /> <span className="text-[10px] uppercase font-bold tracking-widest">Patient Name</span>
                  </div>
                  <p className="text-white font-medium">{report.name || 'Not provided'}</p>
                </div>
                
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
                  <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <Clock size={14} /> <span className="text-[10px] uppercase font-bold tracking-widest">Duration</span>
                  </div>
                  <p className="text-white font-medium">{report.duration || 'Not provided'}</p>
                </div>

                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 col-span-2 sm:col-span-1">
                  <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <AlertCircle size={14} /> <span className="text-[10px] uppercase font-bold tracking-widest">Primary Concern</span>
                  </div>
                  <p className="text-white font-medium">{report.primarySymptom || 'Not provided'}</p>
                </div>

                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 col-span-2 sm:col-span-1">
                  <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <HeartPulse size={14} /> <span className="text-[10px] uppercase font-bold tracking-widest">Severity Score</span>
                  </div>
                  <p className="text-white font-medium flex items-baseline gap-1">
                    <span className="text-2xl text-emerald-400">{report.severity || '--'}</span> <span className="text-xs text-zinc-500">/ 10</span>
                  </p>
                </div>
              </div>

              <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/20 flex-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-4 mb-3 flex items-center gap-2">
                  <ChevronRight size={14} /> Clinical Synthesis
                </span>
                <p className="text-indigo-100/80 text-sm leading-relaxed mb-4">
                  {report.doctorSummary || 'Assessment terminated prior to data collection.'}
                </p>
                
                {report.additionalSymptoms && report.additionalSymptoms !== 'None reported' && (
                  <div className="mt-4 pt-4 border-t border-indigo-500/20">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500 block mb-2">Secondary Symptoms</span>
                    <p className="text-zinc-400 text-sm">{report.additionalSymptoms}</p>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}