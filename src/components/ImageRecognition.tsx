'use client';

import { useState, useRef, useCallback } from 'react';

export interface ChatBubble {
  side: 'left' | 'right' | 'system';
  text: string;
  confidence: number;
  isBlurry?: boolean;
}

interface ImageRecognitionProps {
  onBack: () => void;
  onInsertAnalysis: (analysis: string) => void;
}

export default function ImageRecognition({ onBack, onInsertAnalysis }: ImageRecognitionProps) {
  const [image, setImage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressText, setProgressText] = useState('');
  const [results, setResults] = useState<ChatBubble[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target?.result as string);
      setResults(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const analyzeImage = useCallback(async () => {
    if (!image) return;

    setProcessing(true);
    setProgress(0);
    setProgressText('正在初始化 OCR 引擎...');
    setError(null);

    try {
      // Load image to canvas for analysis
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = image;
      });

      const canvas = canvasRef.current;
      if (!canvas) throw new Error('Canvas not available');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Cannot get canvas context');

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      setProgress(10);
      setProgressText('正在识别文字...');

      // Dynamically import tesseract.js
      const Tesseract = await import('tesseract.js');
      const createWorker = Tesseract.createWorker;

      // Create Tesseract worker
      const worker = await createWorker('chi_sim+eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(10 + Math.round(m.progress * 70));
            setProgressText('正在识别文字...');
          }
        },
      });

      const { data } = await worker.recognize(image);

      setProgress(80);
      setProgressText('正在分析气泡位置...');

      // Analyze each word's position to determine bubble side
      const bubbles: ChatBubble[] = [];
      let currentBubble: ChatBubble | null = null;
      let lastY = 0;
      const imageWidth = img.width;
      const imageHeight = img.height;

      // Sort words by vertical position
      const words = [...data.words].sort((a, b) => a.bbox.y0 - b.bbox.y0);

      for (const word of words) {
        const text = word.text.trim();
        if (!text) continue;

        const confidence = word.confidence;
        const isBlurry = confidence < 60;
        const xCenter = (word.bbox.x0 + word.bbox.x1) / 2;
        const yCenter = (word.bbox.y0 + word.bbox.y1) / 2;

        // Determine side based on x position
        // Right side = user's messages (typically blue/green bubbles on right)
        // Left side = other person's messages (typically gray/white bubbles on left)
        // System messages are usually centered
        let side: 'left' | 'right' | 'system';

        if (xCenter > imageWidth * 0.6) {
          side = 'right';
        } else if (xCenter < imageWidth * 0.4) {
          side = 'left';
        } else {
          side = 'system';
        }

        // Check if this word is part of the same bubble (close vertical position)
        const verticalGap = word.bbox.y0 - lastY;
        const lineHeight = word.bbox.y1 - word.bbox.y0;

        if (currentBubble && verticalGap < lineHeight * 1.5 && currentBubble.side === side) {
          // Same bubble, append text
          currentBubble.text += text;
          currentBubble.confidence = Math.min(currentBubble.confidence, confidence);
          if (isBlurry) currentBubble.isBlurry = true;
        } else {
          // New bubble
          if (currentBubble) {
            bubbles.push(currentBubble);
          }
          currentBubble = {
            side,
            text,
            confidence,
            isBlurry,
          };
        }
        lastY = word.bbox.y1;
      }

      // Don't forget the last bubble
      if (currentBubble) {
        bubbles.push(currentBubble);
      }

      // Merge consecutive bubbles on the same side that are close together
      const mergedBubbles: ChatBubble[] = [];
      for (const bubble of bubbles) {
        const lastMerged = mergedBubbles[mergedBubbles.length - 1];
        if (lastMerged && lastMerged.side === bubble.side && !lastMerged.isBlurry && !bubble.isBlurry) {
          // Check if they're close enough vertically
          lastMerged.text += '\n' + bubble.text;
          lastMerged.confidence = Math.min(lastMerged.confidence, bubble.confidence);
          if (bubble.isBlurry) lastMerged.isBlurry = true;
        } else {
          mergedBubbles.push({ ...bubble });
        }
      }

      setResults(mergedBubbles);
      await worker.terminate();

      setProgress(100);
      setProgressText('识别完成');
    } catch (e: any) {
      setError(`识别失败: ${e.message}`);
    } finally {
      setProcessing(false);
    }
  }, [image]);

  const formatAnalysis = useCallback(() => {
    if (!results) return '';

    const myMessages = results.filter(b => b.side === 'right');
    const otherMessages = results.filter(b => b.side === 'left');
    const systemMessages = results.filter(b => b.side === 'system');

    let analysis = '## 聊天截图分析\n\n';

    if (otherMessages.length > 0) {
      analysis += '### 对方发言\n';
      otherMessages.forEach(b => {
        const blurryMark = b.isBlurry ? ' [模糊/无法识别]' : '';
        analysis += `> ${b.text}${blurryMark}\n\n`;
      });
    }

    if (myMessages.length > 0) {
      analysis += '### 我方发言\n';
      myMessages.forEach(b => {
        const blurryMark = b.isBlurry ? ' [模糊/无法识别]' : '';
        analysis += `${b.text}${blurryMark}\n\n`;
      });
    }

    if (systemMessages.length > 0) {
      analysis += '### 系统消息\n';
      systemMessages.forEach(b => {
        const blurryMark = b.isBlurry ? ' [模糊/无法识别]' : '';
        analysis += `_${b.text}${blurryMark}_\n\n`;
      });
    }

    return analysis;
  }, [results]);

  const handleInsert = useCallback(() => {
    const analysis = formatAnalysis();
    if (analysis) {
      onInsertAnalysis(analysis);
      onBack();
    }
  }, [formatAnalysis, onInsertAnalysis, onBack]);

  return (
    <div className="min-h-screen bg-[#F7F8FA]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E6EB] px-4 h-[56px] flex items-center gap-3 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="w-[44px] h-[44px] flex items-center justify-center rounded-xl hover:bg-[#F2F3F5] active:scale-95 transition-all"
        >
          <svg className="w-[22px] h-[22px] text-[#333333]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <span className="text-[16px] font-semibold text-[#333333]">图片识别</span>
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-4 pb-24">
        {/* Upload Area */}
        <section className="bg-white rounded-2xl border border-[#E5E6EB] overflow-hidden">
          <div className="p-4 border-b border-[#F0F0F0]">
            <h2 className="text-[15px] font-semibold text-[#333333]">上传聊天截图</h2>
            <p className="text-[12px] text-[#8C8C8C] mt-1">支持 JPG、PNG 格式，自动识别气泡位置</p>
          </div>
          <div className="p-4">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-[#D9D9D9] rounded-xl p-8 hover:border-[#1677FF] hover:bg-[#F0F5FF] transition-all active:scale-[0.99]"
            >
              {image ? (
                <div className="flex flex-col items-center gap-3">
                  <img src={image} alt="预览" className="max-h-[200px] rounded-lg object-contain" />
                  <span className="text-[14px] text-[#1677FF]">点击更换图片</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#F0F5FF] flex items-center justify-center">
                    <svg className="w-6 h-6 text-[#1677FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                    </svg>
                  </div>
                  <div className="text-center">
                    <div className="text-[14px] font-medium text-[#333333]">点击上传图片</div>
                    <div className="text-[12px] text-[#8C8C8C] mt-1">或拖拽图片到此处</div>
                  </div>
                </div>
              )}
            </button>
          </div>
        </section>

        {/* Analyze Button */}
        {image && (
          <button
            onClick={analyzeImage}
            disabled={processing}
            className={`w-full rounded-xl py-3.5 text-[15px] font-medium transition-all flex items-center justify-center gap-2 ${
              processing
                ? 'bg-[#F2F3F5] text-[#8C8C8C] cursor-not-allowed'
                : 'bg-gradient-to-r from-[#1677FF] to-[#4096FF] hover:from-[#0958d9] hover:to-[#1677FF] active:scale-[0.99] text-white shadow-sm'
            }`}
          >
            {processing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                识别中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                开始识别
              </>
            )}
          </button>
        )}

        {/* Progress */}
        {processing && (
          <section className="bg-white rounded-2xl border border-[#E5E6EB] p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[13px] text-[#333333]">{progressText}</span>
              <span className="text-[13px] text-[#1677FF] font-medium">{progress}%</span>
            </div>
            <div className="w-full bg-[#F0F0F0] rounded-full h-2">
              <div
                className="bg-gradient-to-r from-[#1677FF] to-[#4096FF] h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </section>
        )}

        {/* Error */}
        {error && (
          <section className="bg-[#FFF2F0] border border-[#FFCCC7] rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FF4D4F] flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="text-[14px] font-medium text-[#CF1322]">识别失败</div>
                <div className="text-[13px] text-[#8C8C8C]">{error}</div>
              </div>
            </div>
          </section>
        )}

        {/* Results */}
        {results && results.length > 0 && (
          <>
            <section className="bg-white rounded-2xl border border-[#E5E6EB] overflow-hidden">
              <div className="p-4 border-b border-[#F0F0F0] bg-[#F6FFED]">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-[#52C41A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-[15px] font-semibold text-[#333333]">识别结果</span>
                </div>
                <p className="text-[12px] text-[#8C8C8C] mt-1">
                  共识别 {results.length} 条消息 ·
                  我方 {results.filter(b => b.side === 'right').length} 条 ·
                  对方 {results.filter(b => b.side === 'left').length} 条
                </p>
              </div>

              <div className="p-4 space-y-4">
                {/* Other person's messages */}
                {results.filter(b => b.side === 'left').length > 0 && (
                  <div>
                    <div className="text-[12px] font-medium text-[#8C8C8C] mb-2 flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-[#E5E6EB]"></div>
                      对方发言
                    </div>
                    <div className="space-y-2">
                      {results.filter(b => b.side === 'left').map((bubble, i) => (
                        <div key={i} className="flex gap-2">
                          <div className="bg-[#F7F8FA] rounded-xl rounded-tl-sm px-3 py-2 max-w-[85%]">
                            <div className="text-[14px] text-[#333333] leading-relaxed whitespace-pre-wrap">
                              {bubble.text}
                            </div>
                            {bubble.isBlurry && (
                              <div className="text-[11px] text-[#FAAD14] mt-1">⚠ 模糊/无法识别</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* My messages */}
                {results.filter(b => b.side === 'right').length > 0 && (
                  <div>
                    <div className="text-[12px] font-medium text-[#8C8C8C] mb-2 flex items-center gap-1 justify-end">
                      我方发言
                      <div className="w-2 h-2 rounded-full bg-[#1677FF]"></div>
                    </div>
                    <div className="space-y-2">
                      {results.filter(b => b.side === 'right').map((bubble, i) => (
                        <div key={i} className="flex justify-end">
                          <div className="bg-[#1677FF] rounded-xl rounded-tr-sm px-3 py-2 max-w-[85%]">
                            <div className="text-[14px] text-white leading-relaxed whitespace-pre-wrap">
                              {bubble.text}
                            </div>
                            {bubble.isBlurry && (
                              <div className="text-[11px] text-white/70 mt-1">⚠ 模糊/无法识别</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* System messages */}
                {results.filter(b => b.side === 'system').length > 0 && (
                  <div>
                    <div className="text-[12px] font-medium text-[#8C8C8C] mb-2 flex items-center gap-1 justify-center">
                      <div className="w-2 h-2 rounded-full bg-[#FAAD14]"></div>
                      系统消息
                    </div>
                    <div className="space-y-2">
                      {results.filter(b => b.side === 'system').map((bubble, i) => (
                        <div key={i} className="flex justify-center">
                          <div className="bg-[#FFFBE6] border border-[#FFE58F] rounded-xl px-3 py-2 max-w-[85%]">
                            <div className="text-[13px] text-[#8C8C8C] leading-relaxed whitespace-pre-wrap text-center">
                              {bubble.text}
                            </div>
                            {bubble.isBlurry && (
                              <div className="text-[11px] text-[#FAAD14] mt-1 text-center">⚠ 模糊/无法识别</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Insert Button */}
            <button
              onClick={handleInsert}
              className="w-full bg-[#52C41A] hover:bg-[#73D13D] active:scale-[0.99] text-white rounded-xl py-3.5 text-[15px] font-medium transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              插入到对话
            </button>
          </>
        )}

        {/* Empty state */}
        {results && results.length === 0 && (
          <section className="bg-white rounded-2xl border border-[#E5E6EB] p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#F7F8FA] flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-[#8C8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m5.231 13.481L15 17.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v16.5c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9zm3.75 11.625a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            </div>
            <div className="text-[14px] text-[#8C8C8C]">未识别到文字内容</div>
            <div className="text-[12px] text-[#BFBFBF] mt-1">请确保图片清晰，包含聊天内容</div>
          </section>
        )}

        {/* Hidden canvas for image processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
