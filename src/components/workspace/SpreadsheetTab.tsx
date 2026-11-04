import React, { useState } from 'react';
import { Table, Download, Plus, Trash2, Calculator, FileSpreadsheet, ArrowUpRight, Check, Upload } from 'lucide-react';

export const SpreadsheetTab: React.FC = () => {
  // 8 columns A-H x 12 rows
  const columns = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const initialData: Record<string, string> = {
    A1: 'Module Name',
    B1: 'Assignments',
    C1: 'Midterm',
    D1: 'Final Score',
    E1: 'Grade',
    
    A2: 'Deep Transformer Architectures',
    B2: '95',
    C2: '92',
    D2: '=AVERAGE(B2:C2)',
    E2: 'A+',

    A3: 'eBPF Kernel Exploitation',
    B3: '88',
    C3: '90',
    D3: '=AVERAGE(B3:C3)',
    E3: 'A',

    A4: 'Qiskit Quantum Circuits',
    B4: '98',
    C4: '96',
    D4: '=AVERAGE(B4:C4)',
    E4: 'A+',

    A5: 'Cumulative Average',
    B5: '=AVERAGE(B2:B4)',
    C5: '=AVERAGE(C2:C4)',
    D5: '=AVERAGE(D2:D4)',
    E5: 'PASSED',
  };

  const [gridData, setGridData] = useState<Record<string, string>>(initialData);
  const [selectedCell, setSelectedCell] = useState<string>('A1');
  const [formulaValue, setFormulaValue] = useState<string>(initialData['A1'] || '');

  // Evaluate simple formulas like =SUM(B2:B4) or =AVERAGE(B2:C2)
  const evaluateCell = (cellKey: string): string => {
    const rawVal = gridData[cellKey] || '';
    if (!rawVal.startsWith('=')) return rawVal;

    const formula = rawVal.toUpperCase().trim();

    try {
      if (formula.startsWith('=AVERAGE(') || formula.startsWith('=SUM(')) {
        const isAvg = formula.startsWith('=AVERAGE(');
        const match = formula.match(/\((.+)\)/);
        if (match && match[1]) {
          const parts = match[1].split(':');
          if (parts.length === 2) {
            const startCol = parts[0][0];
            const startRow = parseInt(parts[0].slice(1), 10);
            const endCol = parts[1][0];
            const endRow = parseInt(parts[1].slice(1), 10);

            let sum = 0;
            let count = 0;

            for (let r = startRow; r <= endRow; r++) {
              for (
                let c = startCol.charCodeAt(0);
                c <= endCol.charCodeAt(0);
                c++
              ) {
                const key = `${String.fromCharCode(c)}${r}`;
                const val = parseFloat(evaluateCell(key));
                if (!isNaN(val)) {
                  sum += val;
                  count++;
                }
              }
            }

            if (count === 0) return '0';
            const result = isAvg ? sum / count : sum;
            return result.toFixed(2);
          }
        }
      }
    } catch (err) {
      return '#VALUE!';
    }

    return rawVal;
  };

  const handleCellClick = (cellKey: string) => {
    setSelectedCell(cellKey);
    setFormulaValue(gridData[cellKey] || '');
  };

  const handleFormulaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setFormulaValue(newVal);
    setGridData((prev) => ({ ...prev, [selectedCell]: newVal }));
  };

  const handleCellBlur = (cellKey: string, val: string) => {
    setGridData((prev) => ({ ...prev, [cellKey]: val }));
  };

  const exportToCSV = () => {
    let csv = '';
    for (let r = 1; r <= 10; r++) {
      const rowVals = columns.map((col) => {
        const key = `${col}${r}`;
        return `"${evaluateCell(key).replace(/"/g, '""')}"`;
      });
      csv += rowVals.join(',') + '\n';
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Academic_Grades_Spreadsheet.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-[750px] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl font-sans">
      {/* Top Google Sheets Toolbar */}
      <div className="bg-slate-950 border-b border-slate-800 p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500/20 border border-emerald-500/40 rounded-xl flex items-center justify-center text-emerald-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Academic Grades & Performance Ledger.xlsx</h3>
            <p className="text-[10px] text-slate-400 font-mono">Google Sheets Ecosystem • Formula Engine Active</p>
          </div>
        </div>

        <button
          onClick={exportToCSV}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-950"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      {/* Formula Bar */}
      <div className="bg-slate-900 border-b border-slate-800 p-2 flex items-center gap-2 text-xs font-mono">
        <div className="px-2 py-1 bg-slate-950 border border-slate-800 rounded text-cyan-400 font-bold min-w-[50px] text-center">
          {selectedCell}
        </div>
        <div className="text-slate-500 font-bold">fx</div>
        <input
          type="text"
          value={formulaValue}
          onChange={handleFormulaChange}
          placeholder="Enter text or formula like =SUM(B2:B4) or =AVERAGE(B2:C2)"
          className="flex-1 bg-slate-950 border border-slate-800 rounded px-3 py-1 text-slate-200 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Grid Container */}
      <div className="flex-1 bg-slate-950 overflow-auto">
        <table className="w-full border-collapse font-mono text-xs text-slate-200">
          <thead>
            <tr className="bg-slate-900 text-slate-400 text-center select-none sticky top-0 z-10 border-b border-slate-800">
              <th className="w-12 py-2 border-r border-slate-800 text-[10px] font-bold">#</th>
              {columns.map((col) => (
                <th key={col} className="w-32 py-2 border-r border-slate-800 text-[11px] font-bold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 12 }, (_, rowIndex) => {
              const rowNum = rowIndex + 1;
              return (
                <tr key={rowNum} className="border-b border-slate-800/60 hover:bg-slate-900/40">
                  {/* Row Number Header */}
                  <td className="bg-slate-900 text-slate-400 text-center font-bold py-1.5 border-r border-slate-800 text-[10px] select-none">
                    {rowNum}
                  </td>

                  {/* Columns A-H */}
                  {columns.map((col) => {
                    const cellKey = `${col}${rowNum}`;
                    const isSelected = selectedCell === cellKey;
                    const displayVal = evaluateCell(cellKey);

                    return (
                      <td
                        key={cellKey}
                        onClick={() => handleCellClick(cellKey)}
                        className={`p-0 border-r border-slate-800/60 relative ${
                          isSelected ? 'ring-2 ring-emerald-400 bg-emerald-500/10 z-10' : ''
                        }`}
                      >
                        <input
                          type="text"
                          value={isSelected ? gridData[cellKey] || '' : displayVal}
                          onChange={(e) => {
                            const val = e.target.value;
                            setGridData((prev) => ({ ...prev, [cellKey]: val }));
                            setFormulaValue(val);
                          }}
                          onFocus={() => handleCellClick(cellKey)}
                          className={`w-full h-full px-2 py-1.5 bg-transparent text-xs text-slate-200 focus:outline-none ${
                            rowNum === 1 ? 'font-bold text-cyan-300' : ''
                          }`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Spreadsheet Status Footer */}
      <div className="bg-slate-950 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>SHEET 1 ACTIVE</span>
        </div>
        <div className="flex items-center gap-4 text-[10px]">
          <span>Selected: <span className="text-cyan-400 font-bold">{selectedCell}</span></span>
          <span>Formulas Supported: <span className="text-emerald-400 font-bold">=SUM(), =AVERAGE()</span></span>
        </div>
      </div>
    </div>
  );
};
