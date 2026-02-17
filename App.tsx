
import React, { useState, useMemo, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { DISC_QUESTIONS } from './constants';
import { UserAnswers, DISCScore, ReportData, Selection } from './types';
import { DISCCard } from './components/DISCCard';
import { Button } from './components/Button';
import { generateDISCAnalysis } from './services/geminiService';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

// --- Pantalla de Inicio ---
const Home = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-2xl mb-8 shadow-lg shadow-blue-200">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">DISC Perfil Pro</h1>
        <p className="text-lg text-gray-600 mb-10 leading-relaxed">
          Desbloquea tu potencial conductual. Descubre cómo interactúas con el mundo a través de un análisis preciso de 10 grupos de comportamiento impulsado por IA.
        </p>
        <Button onClick={() => navigate('/test')} className="w-full md:w-auto px-12 py-4 text-lg">
          Iniciar Evaluación
        </Button>
        <p className="mt-6 text-sm text-gray-400">Toma aproximadamente de 5 a 8 minutos completarlo.</p>
      </div>
    </div>
  );
};

// --- Pantalla de Test ---
const Test = () => {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<UserAnswers>(
    Object.fromEntries(DISC_QUESTIONS.map(q => [q.id, { most: null, least: null }]))
  );

  const isComplete = useMemo(() => {
    return (Object.values(answers) as Selection[]).every(a => a.most !== null && a.least !== null);
  }, [answers]);

  const progress = useMemo(() => {
    const completed = (Object.values(answers) as Selection[]).filter(a => a.most !== null && a.least !== null).length;
    return (completed / DISC_QUESTIONS.length) * 100;
  }, [answers]);

  const handleSubmit = () => {
    const scores: DISCScore = { D: 0, I: 0, S: 0, C: 0 };
    (Object.entries(answers) as [string, Selection][]).forEach(([qId, selection]) => {
      const question = DISC_QUESTIONS.find(q => q.id === parseInt(qId));
      if (!question) return;

      const mostOption = question.options.find(o => o.id === selection.most);
      if (mostOption && mostOption.category !== 'N') {
        scores[mostOption.category as keyof DISCScore]++;
      }
    });

    sessionStorage.setItem('disc_scores', JSON.stringify(scores));
    navigate('/results');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span className="font-bold text-blue-600 text-lg">Cuestionario</span>
          <div className="flex items-center gap-4 w-1/2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="text-xs font-semibold text-gray-500">{Math.round(progress)}%</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto p-4 pt-8">
        {DISC_QUESTIONS.map((q) => (
          <DISCCard
            key={q.id}
            question={q}
            selection={answers[q.id]}
            onUpdate={(val) => setAnswers(prev => ({ ...prev, [q.id]: val }))}
          />
        ))}

        <div className="flex justify-center mt-8">
          <Button 
            disabled={!isComplete} 
            onClick={handleSubmit}
            className="w-full md:w-1/2 py-4"
          >
            Generar Mi Informe
          </Button>
        </div>
      </div>
    </div>
  );
};

// --- Pantalla de Resultados ---
const Results = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState<DISCScore | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem('disc_scores');
    if (!saved) {
      navigate('/');
      return;
    }
    const parsed = JSON.parse(saved);
    setScores(parsed);
    fetchAnalysis(parsed);
  }, []);

  const fetchAnalysis = async (scoreData: DISCScore) => {
    setIsGenerating(true);
    try {
      const text = await generateDISCAnalysis(scoreData);
      setAnalysis(text);
    } finally {
      setIsGenerating(false);
    }
  };

  const chartData = useMemo(() => {
    if (!scores) return [];
    return [
      { subject: 'Dominancia', value: scores.D, fullMark: 10, color: '#2563eb' },
      { subject: 'Influencia', value: scores.I, fullMark: 10, color: '#f59e0b' },
      { subject: 'Estabilidad', value: scores.S, fullMark: 10, color: '#10b981' },
      { subject: 'Cumplimiento', value: scores.C, fullMark: 10, color: '#8b5cf6' },
    ];
  }, [scores]);

  const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#8b5cf6'];

  if (!scores) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-extrabold text-gray-900">Tu Perfil de Personalidad</h1>
          <p className="text-gray-500 mt-2">Análisis basado en tus patrones de comportamiento</p>
        </header>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center">
            <h3 className="text-xl font-bold text-gray-800 mb-6 w-full">Distribución DISC</h3>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <Radar
                    name="DISC"
                    dataKey="value"
                    stroke="#2563eb"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 gap-4 w-full mt-8">
              {chartData.map((d, idx) => (
                <div key={d.subject} className="flex items-center gap-2 p-3 rounded-xl bg-gray-50">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx] }}></div>
                  <span className="text-sm font-bold text-gray-700">{d.subject}: {d.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Análisis Profundo con IA</h3>
              {isGenerating && (
                <div className="flex items-center gap-2 text-blue-600 text-sm font-medium animate-pulse">
                   <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                   La IA está pensando...
                </div>
              )}
            </div>

            <div className="prose prose-blue max-w-none text-gray-600 flex-1 overflow-y-auto">
              {isGenerating ? (
                <div className="space-y-4">
                  <div className="h-4 bg-gray-100 rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-100 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-gray-100 rounded w-5/6 animate-pulse"></div>
                  <div className="h-4 bg-gray-100 rounded w-1/2 animate-pulse"></div>
                  <div className="h-4 bg-gray-100 rounded w-2/3 animate-pulse"></div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap leading-relaxed">
                   {analysis || "Generando tu análisis personalizado..."}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center pt-8">
          <Button variant="outline" onClick={() => navigate('/')}>
            Reiniciar Evaluación
          </Button>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/test" element={<Test />} />
        <Route path="/results" element={<Results />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
