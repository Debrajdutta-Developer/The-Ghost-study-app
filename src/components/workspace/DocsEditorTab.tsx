import React, { useState } from 'react';
import { FileText, Download, Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Code, Sparkles, Printer, Check } from 'lucide-react';
import jsPDF from 'jspdf';

interface DocsEditorTabProps {
  documentTitle?: string;
  initialContent?: string;
}

export const DocsEditorTab: React.FC<DocsEditorTabProps> = ({
  documentTitle = 'Lecture Notes & Research Draft.docx',
  initialContent = `# Advanced Transformer Architectures & Multi-Head Self-Attention\n\n## 1. Executive Summary\nThe Transformer model relies entirely on self-attention mechanisms to compute representations of its input and output without using sequence-aligned RNNs or convolution.\n\n## 2. Key Equations\nAttention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V\n\n## 3. Implementation Guidelines\n- Always scale dot-product attention by sqrt(d_k) to prevent gradient vanishing.\n- Apply Rotary Position Embeddings (RoPE) directly before KV-Cache matrix multiplication.\n- Utilize FlashAttention-2 GPU kernel blocks for O(N) memory efficiency.`,
}) => {
  const [title, setTitle] = useState(documentTitle);
  const [content, setContent] = useState(initialContent);
  const [copied, setCopied] = useState(false);
  const [fontSize, setFontSize] = useState('14px');
  const [fontFamily, setFontFamily] = useState('sans-serif');

  const insertFormatting = (prefix: string, suffix: string = '') => {
    setContent((prev) => prev + `\n${prefix}Text${suffix}`);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text(title.replace('.docx', ''), 15, 20);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    
    const lines = doc.splitTextToSize(content, 180);
    doc.text(lines, 15, 30);
    doc.save(`${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${title.replace('.docx', '')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-[750px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl font-sans">
      {/* Top Google Docs Header Toolbar */}
      <div className="bg-slate-950 border-b border-slate-800 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-500/20 border border-blue-500/40 rounded-xl flex items-center justify-center text-blue-400">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent text-sm font-bold text-white hover:bg-slate-900 focus:bg-slate-900 border border-transparent focus:border-slate-700 rounded px-2 py-0.5 focus:outline-none"
            />
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono pl-2">
              <span className="text-emerald-400 flex items-center gap-1">
                <Check className="w-3 h-3" /> Auto-saved to Cloud Workspace
              </span>
              <span>•</span>
              <span>Google Docs Format</span>
            </div>
          </div>
        </div>

        {/* Export & Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono rounded-lg transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Markdown
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-blue-950"
          >
            <Printer className="w-3.5 h-3.5" /> Export PDF
          </button>
        </div>
      </div>

      {/* Rich Formatting Toolbar (Google Docs Style) */}
      <div className="bg-slate-900 border-b border-slate-800 p-2 flex flex-wrap items-center gap-1 text-slate-300 text-xs font-mono">
        <select
          value={fontFamily}
          onChange={(e) => setFontFamily(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none"
        >
          <option value="sans-serif">Sans Serif</option>
          <option value="serif">Serif</option>
          <option value="monospace">Monospace</option>
        </select>

        <select
          value={fontSize}
          onChange={(e) => setFontSize(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none"
        >
          <option value="12px">12 pt</option>
          <option value="14px">14 pt</option>
          <option value="18px">18 pt</option>
          <option value="24px">24 pt</option>
        </select>

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <button
          onClick={() => insertFormatting('**', '**')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('*', '*')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('<u>', '</u>')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Underline"
        >
          <Underline className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('~~', '~~')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <button
          onClick={() => insertFormatting('# ')}
          className="px-2 py-1 hover:bg-slate-800 rounded text-xs font-bold text-slate-200"
          title="Heading 1"
        >
          H1
        </button>
        <button
          onClick={() => insertFormatting('## ')}
          className="px-2 py-1 hover:bg-slate-800 rounded text-xs font-bold text-slate-200"
          title="Heading 2"
        >
          H2
        </button>

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <button
          onClick={() => insertFormatting('- ')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('1. ')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          onClick={() => insertFormatting('```\n', '\n```')}
          className="p-1.5 hover:bg-slate-800 rounded text-slate-300"
          title="Code Block"
        >
          <Code className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Body Page View */}
      <div className="flex-1 bg-slate-950 p-6 overflow-y-auto flex justify-center">
        <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-8 min-h-[550px] shadow-2xl space-y-4">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ fontSize, fontFamily }}
            className="w-full h-full min-h-[500px] bg-transparent text-slate-100 focus:outline-none resize-none leading-relaxed font-sans border-0"
            placeholder="Start typing your research notes or lecture summary..."
          />
        </div>
      </div>
    </div>
  );
};
