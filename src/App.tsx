/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Camera, Upload, Loader2, Sparkles, Info, DollarSign, Calendar, Factory, User, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface IdentificationResult {
  brand: string;
  manufacturer: string;
  year: string;
  designer: string;
  marketValue: string;
  interestingFacts: string;
  origin: 'American' | 'European' | 'Other' | 'Unknown';
}

const IDENTIFICATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    brand: { type: Type.STRING, description: "The brand name or name of the company." },
    manufacturer: { type: Type.STRING, description: "The factory or manufacturing entity." },
    year: { type: Type.STRING, description: "Estimated year or period of production (e.g., 1950s)." },
    designer: { type: Type.STRING, description: "The name of the artist or designer if known." },
    marketValue: { type: Type.STRING, description: "Estimated market value in USD or EUR." },
    interestingFacts: { type: Type.STRING, description: "Interesting facts about the piece, its history, and design in Russian." },
    origin: { type: Type.STRING, enum: ['American', 'European', 'Other', 'Unknown'], description: "Region of origin." }
  },
  required: ["brand", "manufacturer", "year", "designer", "marketValue", "interestingFacts", "origin"]
};

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<IdentificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const base64Data = image.split(',')[1];

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Data,
              },
            },
            {
              text: "Analyze this vintage costume jewelry. Identify the brand, manufacturer, estimated year, designer, market value, and provide interesting facts in Russian. Be as specific as possible based on visual marks, style, and materials.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: IDENTIFICATION_SCHEMA,
        },
      });

      const text = response.text;
      if (text) {
        setResult(JSON.parse(text));
      } else {
        throw new Error("Не удалось получить результат анализа.");
      }
    } catch (err) {
      console.error(err);
      setError("Произошла ошибка при анализе изображения. Пожалуйста, попробуйте еще раз.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#fdfcfb] text-[#2c2c2c] font-sans selection:bg-amber-100">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-8 h-8 bg-amber-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-amber-200">
              <Sparkles size={18} />
            </div>
            <h1 className="text-xl font-serif italic font-semibold tracking-tight">Vintage Jewel</h1>
          </div>
          {image && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-stone-500 hover:text-stone-900 transition-colors flex items-center gap-1"
            >
              <ArrowLeft size={16} /> Назад
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center text-center space-y-8 py-12"
            >
              <div className="space-y-4 max-w-2xl">
                <h2 className="text-5xl md:text-6xl font-serif font-light leading-tight">
                  Раскройте историю ваших <span className="italic text-amber-700">винтажных сокровищ</span>
                </h2>
                <p className="text-stone-500 text-lg">
                  Загрузите фотографию изделия, чтобы узнать его происхождение, эпоху, создателя и рыночную стоимость.
                </p>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative w-full max-w-xl aspect-[16/9] border-2 border-dashed border-stone-300 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-amber-400 hover:bg-amber-50/30 transition-all duration-500 overflow-hidden"
              >
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-100 transition-transform duration-500">
                  <Upload className="text-stone-400 group-hover:text-amber-600" size={32} />
                </div>
                <div className="text-center">
                  <p className="font-medium text-stone-700">Нажмите для загрузки или перетащите фото</p>
                  <p className="text-sm text-stone-400">JPG, PNG до 10MB</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full pt-12 border-t border-stone-100">
                <Feature icon={<Calendar className="text-amber-600" />} title="Эпоха" desc="Определение десятилетия и стиля производства." />
                <Feature icon={<Factory className="text-amber-600" />} title="Бренд" desc="Поиск производителя и клейма мастера." />
                <Feature icon={<DollarSign className="text-amber-600" />} title="Оценка" desc="Ориентировочная стоимость на антикварном рынке." />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="analysis"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12"
            >
              {/* Image Section */}
              <div className="space-y-6">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-stone-200 bg-stone-100 aspect-square flex items-center justify-center">
                  <img src={image} alt="Preview" className="w-full h-full object-contain" />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white space-y-4">
                      <Loader2 className="animate-spin" size={48} />
                      <p className="text-xl font-serif italic">Анализируем детали...</p>
                    </div>
                  )}
                </div>
                
                {!result && !isAnalyzing && (
                  <button
                    onClick={analyzeImage}
                    className="w-full py-4 bg-amber-700 hover:bg-amber-800 text-white rounded-2xl font-medium shadow-lg shadow-amber-200 transition-all flex items-center justify-center gap-2 group"
                  >
                    <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                    Идентифицировать изделие
                  </button>
                )}

                {error && (
                  <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm">
                    {error}
                  </div>
                )}
              </div>

              {/* Results Section */}
              <div className="space-y-8">
                {result ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-8"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-amber-700 text-sm font-semibold uppercase tracking-widest">
                        <Info size={14} />
                        Результаты идентификации
                      </div>
                      <h2 className="text-4xl font-serif font-bold text-stone-900">{result.brand}</h2>
                      <p className="text-stone-500 italic">{result.origin} Vintage Jewelry</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <InfoCard icon={<Calendar size={18} />} label="Период" value={result.year} />
                      <InfoCard icon={<User size={18} />} label="Дизайнер" value={result.designer} />
                      <InfoCard icon={<Factory size={18} />} label="Производитель" value={result.manufacturer} />
                      <InfoCard icon={<DollarSign size={18} />} label="Рыночная цена" value={result.marketValue} />
                    </div>

                    <div className="space-y-4 pt-6 border-t border-stone-200">
                      <h3 className="text-xl font-serif font-semibold flex items-center gap-2">
                        <Sparkles size={20} className="text-amber-600" />
                        История и интересные факты
                      </h3>
                      <div className="prose prose-stone prose-amber max-w-none text-stone-600 leading-relaxed">
                        <Markdown>{result.interestingFacts}</Markdown>
                      </div>
                    </div>
                  </motion.div>
                ) : !isAnalyzing ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-stone-200 rounded-3xl text-stone-400 space-y-4">
                    <ImageIcon size={48} strokeWidth={1} />
                    <p>Нажмите кнопку слева, чтобы начать анализ изделия</p>
                  </div>
                ) : (
                  <div className="space-y-8 animate-pulse">
                    <div className="h-8 bg-stone-100 rounded-lg w-1/3" />
                    <div className="h-12 bg-stone-100 rounded-lg w-3/4" />
                    <div className="grid grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-24 bg-stone-100 rounded-2xl" />
                      ))}
                    </div>
                    <div className="space-y-4">
                      <div className="h-6 bg-stone-100 rounded-lg w-1/2" />
                      <div className="h-32 bg-stone-100 rounded-lg w-full" />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-stone-100 text-center text-stone-400 text-sm">
        <p>© {new Date().getFullYear()} Vintage Jewel Identifier. Искусственный интеллект может ошибаться, всегда консультируйтесь с экспертами.</p>
      </footer>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col items-center text-center space-y-2 p-4 rounded-2xl hover:bg-stone-50 transition-colors">
      <div className="mb-2">{icon}</div>
      <h4 className="font-semibold text-stone-900">{title}</h4>
      <p className="text-sm text-stone-500">{desc}</p>
    </div>
  );
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow space-y-3">
      <div className="flex items-center gap-2 text-stone-400">
        {icon}
        <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-stone-900 font-medium">{value || "Неизвестно"}</div>
    </div>
  );
}
