import React, { useState, useEffect } from 'react';
import { AppState, AssessmentResult, Curriculum, Lesson, PracticeSession } from './types';
import { generateAssessmentPrompt, evaluateEssay, createCurriculum } from './services/geminiService';
import WritingEditor from './components/WritingEditor';
import RadialChart from './components/RadialChart';
import ReactMarkdown from 'react-markdown';
import { Tooltip, Legend, ResponsiveContainer } from 'recharts';

const App = () => {
  const [state, setState] = useState<AppState>(AppState.INTRO);
  const [loading, setLoading] = useState(false);
  const [assessmentPrompt, setAssessmentPrompt] = useState<string>("");
  const [assessmentResult, setAssessmentResult] = useState<AssessmentResult | null>(null);
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  
  // Practice Mode State
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [practiceFeedback, setPracticeFeedback] = useState<AssessmentResult | null>(null);

  // Handlers
  const startAssessment = async () => {
    setLoading(true);
    const prompt = await generateAssessmentPrompt();
    setAssessmentPrompt(prompt);
    setLoading(false);
    setState(AppState.ASSESSMENT_WRITING);
  };

  const handleAssessmentSubmit = async (text: string) => {
    setLoading(true);
    try {
      const result = await evaluateEssay(assessmentPrompt, text);
      setAssessmentResult(result);
      
      // Generate Curriculum immediately
      const generatedCurriculum = await createCurriculum(result);
      setCurriculum(generatedCurriculum);
      
      setState(AppState.RESULTS);
    } catch (error) {
      console.error(error);
      alert("Something went wrong with the AI evaluation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePracticeSubmit = async (text: string) => {
    if (!currentLesson?.prompt) return;
    setLoading(true);
    try {
      const result = await evaluateEssay(currentLesson.prompt, text);
      setPracticeFeedback(result);
      
      // Mark lesson as completed
      if (curriculum) {
        const updatedModules = curriculum.modules.map(m => 
          m.id === currentLesson.id ? { ...m, completed: true } : m
        );
        setCurriculum({ ...curriculum, modules: updatedModules });
      }
      
      setState(AppState.FEEDBACK_VIEW);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const startLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setState(AppState.PRACTICE_MODE);
  };

  const returnToDashboard = () => {
    setState(AppState.CURRICULUM);
    setPracticeFeedback(null);
    setCurrentLesson(null);
  };

  // --- Render Functions ---

  const renderIntro = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center max-w-2xl mx-auto px-6">
      <div className="mb-8 p-4 bg-indigo-50 rounded-full">
        <i className="fas fa-feather-alt text-5xl text-indigo-600"></i>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
        Master IELTS Writing to <span className="text-indigo-600">C1 Level</span>
      </h1>
      <p className="text-xl text-slate-600 mb-10 leading-relaxed">
        Our AI Tutor assesses your current writing capability, identifies your exact weaknesses, and builds a custom curriculum to take you to Band 7.5+.
      </p>
      <button 
        onClick={startAssessment}
        disabled={loading}
        className="group relative px-8 py-4 bg-indigo-600 text-white text-lg font-semibold rounded-full shadow-xl hover:bg-indigo-700 hover:shadow-2xl hover:-translate-y-1 transition-all duration-200 overflow-hidden"
      >
        <span className="relative z-10 flex items-center gap-2">
           {loading ? 'Initializing AI...' : 'Take Placement Test'} <i className="fas fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
        </span>
      </button>
    </div>
  );

  const renderAssessmentWriting = () => (
    <div className="h-[calc(100vh-100px)]">
       <WritingEditor 
        prompt={assessmentPrompt} 
        onSubmit={handleAssessmentSubmit} 
        isSubmitting={loading}
      />
    </div>
  );

  const renderResults = () => {
    if (!assessmentResult) return null;
    return (
      <div className="max-w-5xl mx-auto pb-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Assessment Complete</h2>
          <p className="text-slate-500">Here is your detailed breakdown.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Main Score Card */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center md:col-span-1 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Overall Band</p>
              <div className="text-7xl font-extrabold text-indigo-600 mb-2">{assessmentResult.bandScore}</div>
              <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold">
                Level {assessmentResult.cefrLevel}
              </span>
            </div>

            {/* Analysis Radial */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 md:col-span-2">
              <h3 className="text-lg font-bold text-slate-700 mb-4 px-4">Performance Criteria</h3>
              <RadialChart breakdown={assessmentResult.breakdown} />
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
           <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
              <h3 className="flex items-center gap-2 text-emerald-800 font-bold text-lg mb-4">
                <i className="fas fa-check-circle"></i> Strengths
              </h3>
              <ul className="space-y-2">
                {assessmentResult.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-emerald-700">
                    <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0"></span>
                    {s}
                  </li>
                ))}
              </ul>
           </div>
           <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
              <h3 className="flex items-center gap-2 text-amber-800 font-bold text-lg mb-4">
                <i className="fas fa-exclamation-triangle"></i> Areas for Improvement
              </h3>
              <ul className="space-y-2">
                {assessmentResult.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-amber-700">
                     <span className="mt-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full flex-shrink-0"></span>
                    {w}
                  </li>
                ))}
              </ul>
           </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 mb-10">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Detailed Feedback</h3>
          <div className="prose prose-slate max-w-none prose-a:text-indigo-600 prose-headings:text-slate-800">
            <ReactMarkdown>{assessmentResult.essayReview}</ReactMarkdown>
          </div>
        </div>

        <div className="text-center">
          <button 
            onClick={() => setState(AppState.CURRICULUM)}
            className="px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 hover:shadow-indigo-200 transition-all transform active:scale-95"
          >
            View Your C1 Roadmap <i className="fas fa-arrow-right ml-2"></i>
          </button>
        </div>
      </div>
    );
  };

  const renderCurriculum = () => {
    if (!curriculum) return null;
    return (
      <div className="max-w-4xl mx-auto pb-20">
        <div className="bg-indigo-900 text-white p-8 rounded-3xl mb-10 relative overflow-hidden shadow-xl">
           <div className="absolute top-0 right-0 p-12 opacity-10">
             <i className="fas fa-map-signs text-9xl"></i>
           </div>
           <h2 className="text-3xl font-bold mb-2">Your Path to C1</h2>
           <p className="text-indigo-200 text-lg">
             Based on your assessment, we've designed this 5-module intensive course.
           </p>
        </div>

        <div className="relative">
           {/* Timeline Line */}
           <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-200 rounded-full z-0"></div>

           <div className="space-y-8 relative z-10">
              {curriculum.modules.map((module, idx) => (
                <div key={module.id} className="flex gap-6">
                  {/* Status Indicator */}
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 border-4 shadow-sm bg-white transition-colors duration-300 ${
                    module.completed ? 'border-emerald-500 text-emerald-500' : 
                    idx === 0 || curriculum.modules[idx-1].completed ? 'border-indigo-500 text-indigo-600' : 'border-slate-300 text-slate-300'
                  }`}>
                    {module.completed ? <i className="fas fa-check text-2xl"></i> : <span className="text-xl font-bold">{idx + 1}</span>}
                  </div>

                  {/* Card */}
                  <div className={`flex-1 bg-white p-6 rounded-2xl border transition-all ${
                     idx === 0 || curriculum.modules[idx-1].completed ? 'border-indigo-100 shadow-md hover:shadow-lg' : 'border-slate-100 opacity-70'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="text-xl font-bold text-slate-800">{module.title}</h3>
                       <span className="text-xs font-semibold px-2 py-1 bg-slate-100 text-slate-600 rounded uppercase">{module.focusArea}</span>
                    </div>
                    <p className="text-slate-600 mb-6">{module.description}</p>
                    
                    <button 
                      onClick={() => startLesson(module)}
                      disabled={!module.completed && idx > 0 && !curriculum.modules[idx-1].completed}
                      className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                        module.completed 
                          ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                          : idx === 0 || curriculum.modules[idx-1].completed
                            ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {module.completed ? 'Review Lesson' : 'Start Lesson'}
                    </button>
                  </div>
                </div>
              ))}
           </div>
        </div>
      </div>
    );
  };

  const renderPracticeMode = () => {
    if (!currentLesson?.prompt) return null;
    return (
      <div className="h-[calc(100vh-100px)]">
        <div className="mb-4 flex items-center gap-2 text-sm text-slate-500">
           <button onClick={returnToDashboard} className="hover:text-indigo-600"><i className="fas fa-arrow-left"></i> Curriculum</button>
           <span>/</span>
           <span className="font-semibold text-slate-800">{currentLesson.title}</span>
        </div>
        <WritingEditor 
          prompt={currentLesson.prompt} 
          onSubmit={handlePracticeSubmit} 
          isSubmitting={loading}
        />
      </div>
    );
  };

  const renderFeedbackView = () => {
    if (!practiceFeedback) return null;
    return (
      <div className="max-w-4xl mx-auto pb-12">
        <button onClick={returnToDashboard} className="mb-6 flex items-center gap-2 text-indigo-600 font-medium hover:underline">
           <i className="fas fa-arrow-left"></i> Back to Curriculum
        </button>

        <div className="bg-white p-8 rounded-2xl shadow-lg border border-indigo-100 mb-8">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Lesson Feedback</h2>
              <div className="flex items-center gap-3">
                 <span className="text-sm text-slate-500">Lesson Score:</span>
                 <span className="text-3xl font-bold text-indigo-600">{practiceFeedback.bandScore}</span>
              </div>
           </div>
           
           <div className="prose prose-slate max-w-none">
             <ReactMarkdown>{practiceFeedback.summary}</ReactMarkdown>
           </div>
        </div>

        <div className="bg-slate-50 p-8 rounded-2xl border border-slate-200">
           <h3 className="font-bold text-lg mb-4 text-slate-800">Detailed Corrections</h3>
           <div className="prose prose-slate max-w-none prose-blockquote:border-l-indigo-500 prose-blockquote:bg-white prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic">
              <ReactMarkdown>{practiceFeedback.essayReview}</ReactMarkdown>
           </div>
        </div>
        
        <div className="mt-8 flex justify-end">
             <button onClick={returnToDashboard} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700">
               Continue Journey
             </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 h-16">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => state !== AppState.INTRO && setState(AppState.CURRICULUM)}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <i className="fas fa-graduation-cap text-sm"></i>
            </div>
            <span className="font-bold text-slate-800 tracking-tight">IELTS<span className="text-indigo-600">Pro</span></span>
          </div>
          
          {assessmentResult && (
             <div className="flex items-center gap-4 text-sm">
                <div className="hidden md:flex items-center gap-2">
                   <span className="text-slate-500">Current Level:</span>
                   <span className="font-bold text-slate-800">{assessmentResult.cefrLevel} (Band {assessmentResult.bandScore})</span>
                </div>
                <div className="w-px h-4 bg-slate-300 hidden md:block"></div>
                <div className="flex items-center gap-2">
                   <span className="text-slate-500">Target:</span>
                   <span className="font-bold text-indigo-600">C1 (7.5+)</span>
                </div>
             </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {state === AppState.INTRO && renderIntro()}
        {state === AppState.ASSESSMENT_WRITING && renderAssessmentWriting()}
        {state === AppState.RESULTS && renderResults()}
        {state === AppState.CURRICULUM && renderCurriculum()}
        {state === AppState.PRACTICE_MODE && renderPracticeMode()}
        {state === AppState.FEEDBACK_VIEW && renderFeedbackView()}
      </main>
    </div>
  );
};

export default App;