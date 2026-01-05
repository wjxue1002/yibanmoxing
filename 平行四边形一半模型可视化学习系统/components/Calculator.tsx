
import React, { useState, useEffect } from 'react';
import { ModelType } from '../types';

interface CalculatorProps {
  type: ModelType;
}

const Calculator: React.FC<CalculatorProps> = ({ type }) => {
  const [inputs, setInputs] = useState<Record<string, number>>({
    base: 20,
    height: 12,
    area1: 25,
    area2: 25,
    totalArea: 100
  });

  const [results, setResults] = useState<Record<string, any>>({});

  useEffect(() => {
    let res: Record<string, any> = {};
    const { base, height, area1, area2, totalArea } = inputs;

    switch (type) {
      case ModelType.STANDARD_TRIANGLE:
        res.parallelogram = base * height;
        res.triangle = 0.5 * base * height;
        res.description = "三角形面积正好是四边形的一半";
        break;
      case ModelType.INTERNAL_POINT:
        res.sum = area1 + area2;
        res.parallelogram = (area1 + area2) * 2;
        res.otherSum = area1 + area2;
        res.description = "两组三角形加起来都是一半";
        break;
      case ModelType.DIAGONAL_SPLIT:
        res.triangle = totalArea / 2;
        res.quadrant = totalArea / 4;
        res.description = "切开后的每一半都是 1/2";
        break;
    }
    setResults(res);
  }, [inputs, type]);

  const adjustValue = (key: string, delta: number) => {
    setInputs(prev => ({
      ...prev,
      [key]: Math.max(1, (prev[key] || 0) + delta)
    }));
  };

  const InputField = ({ label, value, fieldKey, colorClass }: any) => (
    <div className="space-y-2 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">{label}</label>
      <div className="flex items-center justify-between">
        <button 
          onClick={() => adjustValue(fieldKey, -1)}
          className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 active:bg-slate-200 transition-colors"
        >
          <i className="fas fa-minus text-xs"></i>
        </button>
        <input 
          type="number" 
          value={value}
          onChange={(e) => setInputs(prev => ({ ...prev, [fieldKey]: parseFloat(e.target.value) || 0 }))}
          className={`w-16 text-center text-xl font-black bg-transparent outline-none ${colorClass}`}
        />
        <button 
          onClick={() => adjustValue(fieldKey, 1)}
          className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 active:bg-slate-200 transition-colors"
        >
          <i className="fas fa-plus text-xs"></i>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4">
        {type === ModelType.STANDARD_TRIANGLE && (
          <>
            <InputField label="下面的长度" value={inputs.base} fieldKey="base" colorClass="text-blue-600" />
            <InputField label="四边形的高度" value={inputs.height} fieldKey="height" colorClass="text-blue-600" />
          </>
        )}
        {type === ModelType.INTERNAL_POINT && (
          <>
            <InputField label="上面三角形面积" value={inputs.area1} fieldKey="area1" colorClass="text-rose-600" />
            <InputField label="下面三角形面积" value={inputs.area2} fieldKey="area2" colorClass="text-rose-600" />
          </>
        )}
        {type === ModelType.DIAGONAL_SPLIT && (
          <InputField label="原来总共的面积" value={inputs.totalArea} fieldKey="totalArea" colorClass="text-emerald-600" />
        )}
      </div>

      <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-[2rem] text-white shadow-xl">
        <div className="flex items-center space-x-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">算算看</span>
        </div>
        
        <div className="space-y-4">
          {type === ModelType.STANDARD_TRIANGLE && (
            <div className="flex justify-between items-end border-b border-white/5 pb-4">
              <div>
                <p className="text-[10px] font-bold text-slate-500 mb-1">三角形面积</p>
                <h4 className="text-3xl font-black text-blue-400">{results.triangle?.toFixed(1)}</h4>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500 mb-1">总面积</p>
                <h4 className="text-xl font-bold text-slate-200">{results.parallelogram?.toFixed(1)}</h4>
              </div>
            </div>
          )}
          
          {type === ModelType.INTERNAL_POINT && (
            <div className="flex justify-between items-end border-b border-white/5 pb-4">
              <div>
                <p className="text-[10px] font-bold text-slate-500 mb-1">两块加起来</p>
                <h4 className="text-3xl font-black text-rose-400">{results.sum?.toFixed(1)}</h4>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500 mb-1">总面积</p>
                <h4 className="text-xl font-bold text-slate-200">{results.parallelogram?.toFixed(1)}</h4>
              </div>
            </div>
          )}

          {type === ModelType.DIAGONAL_SPLIT && (
            <div className="flex justify-between items-end border-b border-white/5 pb-4">
              <div>
                <p className="text-[10px] font-bold text-slate-500 mb-1">分出来的块</p>
                <h4 className="text-3xl font-black text-emerald-400">{results.triangle?.toFixed(1)}</h4>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500 mb-1">小块面积</p>
                <h4 className="text-xl font-bold text-slate-200">{results.quadrant?.toFixed(1)}</h4>
              </div>
            </div>
          )}
        </div>
        
        <p className="mt-4 text-[10px] font-bold text-slate-500 italic text-center">
          发现没：{results.description}
        </p>
      </div>
    </div>
  );
};

export default Calculator;
