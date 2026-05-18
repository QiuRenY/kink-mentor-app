'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface ChatInputProps {
  onSend: (message: string, images?: string[]) => void;
  isLoading: boolean;
  onCancel: () => void;
  compact?: boolean;
}

export default function ChatInput({ onSend, isLoading, onCancel, compact }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const statusTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [input]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  const showStatus = useCallback((type: 'success' | 'error', message: string) => {
    if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    setUploadStatus({ type, message });
    statusTimeoutRef.current = setTimeout(() => setUploadStatus(null), 3000);
  }, []);

  const processFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const imageFiles = fileArray.filter(f => f.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      showStatus('error', '请选择图片文件');
      return;
    }

    if (imageFiles.length + images.length > 9) {
      showStatus('error', '最多上传 9 张图片');
      return;
    }

    const newImages: string[] = [];
    let loaded = 0;
    let hasError = false;

    imageFiles.forEach((file) => {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        showStatus('error', `${file.name} 超过 10MB 限制`);
        hasError = true;
        loaded++;
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        newImages.push(ev.target?.result as string);
        loaded++;
        if (loaded === imageFiles.length) {
          if (newImages.length > 0) {
            setImages(prev => [...prev, ...newImages]);
            showStatus('success', `已添加 ${newImages.length} 张图片`);
          }
        }
      };
      reader.onerror = () => {
        loaded++;
        showStatus('error', `读取 ${file.name} 失败`);
      };
      reader.readAsDataURL(file);
    });
  }, [images.length, showStatus]);

  const handleImageSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    processFiles(files);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [processFiles]);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if we're leaving the drop zone
    const rect = dropZoneRef.current?.getBoundingClientRect();
    if (rect) {
      const { clientX, clientY } = e;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        setIsDragging(false);
      }
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFiles(files);
    }
  }, [processFiles]);

  // Paste handler for images
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const imageFiles: File[] = [];

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) imageFiles.push(file);
      }
    }

    if (imageFiles.length > 0) {
      e.preventDefault();
      processFiles(imageFiles);
    }
  }, [processFiles]);

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if ((input.trim() || images.length > 0) && !isLoading) {
      onSend(input.trim(), images.length > 0 ? images : undefined);
      setInput('');
      setImages([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const inputBox = (
    <div
      ref={dropZoneRef}
      className={`flex flex-col relative transition-all ${isDragging ? 'ring-2 ring-[#1677FF] ring-offset-2 rounded-2xl' : ''}`}
      style={{ gap: '8px' }}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-[#1677FF]/10 rounded-2xl z-10 flex items-center justify-center pointer-events-none">
          <div className="bg-white rounded-xl px-4 py-2 shadow-lg border border-[#1677FF]">
            <div className="flex items-center text-[#1677FF]" style={{ gap: '8px' }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-[14px] font-medium">松开上传图片</span>
            </div>
          </div>
        </div>
      )}

      {/* Upload status */}
      {uploadStatus && (
        <div className={`flex items-center px-3 py-2 rounded-xl text-[13px] animate-fade-in ${
          uploadStatus.type === 'success'
            ? 'bg-[#F6FFED] text-[#389E0D] border border-[#B7EB8F]'
            : 'bg-[#FFF2F0] text-[#FF4D4F] border border-[#FFCCC7]'
        }`}>
          {uploadStatus.type === 'success' ? (
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          )}
          <span>{uploadStatus.message}</span>
        </div>
      )}

      {/* Image preview */}
      {images.length > 0 && (
        <div className="flex flex-wrap" style={{ gap: '8px' }}>
          {images.map((img, i) => (
            <div key={i} className="relative group">
              <img src={img} alt="预览" className="w-16 h-16 object-cover rounded-lg border border-[#E5E6EB]" />
              <button
                onClick={() => removeImage(i)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FF4D4F] text-white flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            </div>
          ))}
          {images.length < 9 && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-16 h-16 rounded-lg border-2 border-dashed border-[#D9D9D9] hover:border-[#1677FF] flex items-center justify-center transition-colors"
            >
              <svg className="w-6 h-6 text-[#D9D9D9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          )}
        </div>
      )}

      <div className="flex items-end" style={{ gap: '12px' }}>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageSelect}
          accept="image/*"
          multiple
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="shrink-0 w-[48px] h-[48px] rounded-full bg-[#F2F3F5] hover:bg-[#E5E6EB] active:scale-95 flex items-center justify-center transition-all relative"
          title="上传图片"
        >
          <svg className="w-5 h-5 text-[#8C8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5a1.5 1.5 0 001.5-1.5V4.5a1.5 1.5 0 00-1.5-1.5H3.75a1.5 1.5 0 00-1.5 1.5v15a1.5 1.5 0 001.5 1.5z" />
          </svg>
          {images.length > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#1677FF] text-white text-[10px] rounded-full flex items-center justify-center">
              {images.length}
            </span>
          )}
        </button>
        <div className="flex-1 bg-[#F2F3F5] rounded-[20px] px-4 py-[10px] border-2 border-transparent focus-within:border-[#1677FF] transition-colors">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={images.length > 0 ? "添加描述（可选）..." : "输入你的问题..."}
            rows={1}
            className="w-full bg-transparent text-[#333333] resize-none focus:outline-none placeholder-[#8C8C8C] text-[15px] leading-[1.6] min-h-[24px] max-h-[120px]"
            disabled={isLoading}
          />
        </div>
        {isLoading ? (
          <button
            onClick={onCancel}
            className="shrink-0 w-[48px] h-[48px] rounded-full bg-[#F2F3F5] hover:bg-[#E5E6EB] active:scale-95 flex items-center justify-center transition-all"
            title="停止"
          >
            <svg className="w-5 h-5 text-[#8C8C8C]" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" rx="3" />
            </svg>
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!input.trim() && images.length === 0}
            className="shrink-0 w-[48px] h-[48px] rounded-full bg-[#1677FF] hover:bg-[#4096FF] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 flex items-center justify-center transition-all"
            title="发送"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="w-full max-w-2xl mx-auto animate-slide-up">
        {inputBox}
      </div>
    );
  }

  return (
    <div className="px-4 md:px-6 py-3">
      <div className="max-w-2xl mx-auto">
        {inputBox}
      </div>
    </div>
  );
}
