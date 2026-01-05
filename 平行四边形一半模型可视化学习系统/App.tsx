
import React, { useState, useEffect } from 'react';
import { ModelType } from './types';
import { MODELS } from './constants';
import GeometryCanvas from './components/GeometryCanvas';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<ModelType>(ModelType.STANDARD_TRIANGLE);
  const [activeTab, setActiveTab] = useState<'derivation' | 'calculator'>('derivation');
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
    }
  }, []);

  const currentModel = MODELS.find(m => m.id === selectedModel) || MODELS[0];

  return (
    <div className={`min-h-screen flex flex-col bg-[#f0f4f8] ${isStandalone ? 'pt-safe' : ''}`}>
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 rotate-3">
                <i className="fas fa-shapes text-xl"></i>
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-900 leading-none">几何一半</h1>
                <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-1">平行四边形面积关系可视化系统</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-2xl text-[10px] font-black uppercase tracking-wider border border-blue-100">
               <i className="fas fa-graduation-cap"></i>
               <span>专业教学版</span>
            </div>
          </div>
          
          <nav className="flex overflow-x-auto no-scrollbar -mx-4 px-4 space-x-3 pb-1">
            {MODELS.map(model => (
              <button
                key={model.id}
                onClick={() => setSelectedModel(model.id)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-2xl text-sm font-black transition-all active-scale ${
                  selectedModel === model.id 
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 scale-105' 
                    : 'bg-white text-slate-500 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {model.title}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20 md:pb-10">
        {/* Left: Canvas Area */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-4 md:p-6 rounded-[2.5rem] shadow-sm border border-slate-200 relative overflow-hidden">
            <div className="absolute top-6 left-6 z-10">
              <span className="bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-black text-blue-600 border border-blue-50/50 shadow-sm">
                交互式动态演示
              </span>
            </div>
            <div className="h-[340px] md:h-[500px] rounded-3xl bg-slate-50/30">
               <GeometryCanvas type={selectedModel} />
            </div>

            {/* Current Model Info Section */}
            <div className="mt-6 px-2 animate-in fade-in slide-in-from-bottom-2 duration-500">
               <h2 className="text-xl font-black text-slate-900 mb-1">{currentModel.title}</h2>
               <p className="text-sm font-medium text-slate-500">{currentModel.subtitle}</p>
            </div>

            <div className="mt-6 flex items-center justify-center space-x-4">
               <div className="flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                  <span className="text-[10px] font-bold text-slate-500">顶点 P (可拖拽)</span>
               </div>
               <div className="flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-[10px] font-bold text-slate-500">缩放手柄</span>
               </div>
            </div>
          </div>
        </div>

        {/* Right: Info Area */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full min-h-[400px]">
            {/* Tabs */}
            <div className="flex p-2 bg-slate-50/80 border-b border-slate-100">
              {(['derivation', 'calculator'] as const).map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 py-3 px-2 rounded-2xl text-xs font-black transition-all flex items-center justify-center capitalize ${
                    activeTab === tab 
                      ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-200/50' 
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <i className={`fas fa-${tab === 'derivation' ? 'list-check' : 'calculator'} mr-1.5`}></i>
                  {tab === 'derivation' ? '推导过程' : '模型计算'}
                </button>
              ))}
            </div>

            <div className="p-6 flex-1 overflow-y-auto no-scrollbar">
              {activeTab === 'derivation' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="text-center mb-8">
                    <div className="inline-block px-5 py-3 bg-blue-50 rounded-2xl mb-2">
                      <span className="text-xl font-bold text-blue-700">{currentModel.formula}</span>
                    </div>
                    <p className="text-sm font-bold text-slate-400">核心几何结论</p>
                  </div>
                  <div className="space-y-5">
                    {currentModel.derivation.map((step, i) => (
                      <div key={i} className="flex group">
                        <div className="mr-4 mt-1">
                          <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center text-[10px] font-black group-hover:bg-blue-600 group-hover:text-white transition-all">
                            {i + 1}
                          </div>
                        </div>
                        <p className="text-slate-600 text-sm md:text-base leading-relaxed font-medium">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'calculator' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                  <Calculator type={selectedModel} />
                </div>
              )}
            </div>
          </div>

          {/* Tips Card */}
          <div className="bg-slate-900 p-6 rounded-[2.5rem] text-white/90 shadow-xl">
             <div className="flex items-center space-x-2 mb-3">
               <i className="fas fa-lightbulb text-amber-400 text-sm"></i>
               <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">解题要点</h4>
             </div>
             <p className="text-xs font-medium leading-relaxed">
               在处理复杂几何题时，识别出“一半模型”是快速切入的关键。通过寻找等底等高关系，可以将复杂的面积比转化为简单的线段比。
             </p>
          </div>
        </div>
      </main>

      {/* Floating Help Button (Mobile Only) */}
      <button className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center active-scale z-40">
        <i className="fas fa-info text-xl"></i>
      </button>

      {/* Footer Decoration */}
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-rose-500 z-50"></div>
    </div>
  );
};

export default App;
