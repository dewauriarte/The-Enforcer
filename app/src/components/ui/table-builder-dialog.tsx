'use client';

import { useState } from 'react';
import { Table2, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

interface TableData {
  rows: number;
  cols: number;
  headers: string[];
  cells: string[][];
}

interface TableBuilderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInsert: (data: TableData) => void;
}

export function TableBuilderDialog({ open, onOpenChange, onInsert }: TableBuilderDialogProps) {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);
  const [headers, setHeaders] = useState<string[]>(['Header 1', 'Header 2', 'Header 3']);
  const [cells, setCells] = useState<string[][]>([
    ['Cell 1', 'Cell 2', 'Cell 3'],
    ['Cell 4', 'Cell 5', 'Cell 6'],
  ]);

  const handleRowsChange = (newRows: number) => {
    if (newRows < 1 || newRows > 20) return;
    
    const currentDataRows = cells.length;
    const newCells = [...cells];
    
    if (newRows > currentDataRows) {
      // Add new rows
      for (let i = currentDataRows; i < newRows; i++) {
        newCells.push(Array(cols).fill(''));
      }
    } else {
      // Remove rows
      newCells.splice(newRows);
    }
    
    setRows(newRows);
    setCells(newCells);
  };

  const handleColsChange = (newCols: number) => {
    if (newCols < 1 || newCols > 10) return;
    
    const currentCols = headers.length;
    const newHeaders = [...headers];
    const newCells = cells.map(row => [...row]);
    
    if (newCols > currentCols) {
      // Add new columns
      for (let i = currentCols; i < newCols; i++) {
        newHeaders.push(`Header ${i + 1}`);
      }
      newCells.forEach(row => {
        for (let i = currentCols; i < newCols; i++) {
          row.push('');
        }
      });
    } else {
      // Remove columns
      newHeaders.splice(newCols);
      newCells.forEach(row => row.splice(newCols));
    }
    
    setCols(newCols);
    setHeaders(newHeaders);
    setCells(newCells);
  };

  const handleHeaderChange = (colIndex: number, value: string) => {
    const newHeaders = [...headers];
    newHeaders[colIndex] = value;
    setHeaders(newHeaders);
  };

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    const newCells = [...cells];
    newCells[rowIndex][colIndex] = value;
    setCells(newCells);
  };

  const handleInsert = () => {
    // Return structured table data
    onInsert({
      rows: cells.length,
      cols: headers.length,
      headers,
      cells,
    });
    toast.success('Table inserted!');
    handleClose();
  };

  const handleClose = () => {
    // Reset to defaults
    setRows(3);
    setCols(3);
    setHeaders(['Header 1', 'Header 2', 'Header 3']);
    setCells([
      ['Cell 1', 'Cell 2', 'Cell 3'],
      ['Cell 4', 'Cell 5', 'Cell 6'],
    ]);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto" fullScreenOnMobile>
        <DialogHeader>
          <DialogTitle className="font-mono text-terminal-cyan flex items-center gap-2">
            <Table2 className="h-5 w-5" />
            Insert Table
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Configure table dimensions and content
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Dimensions Controls */}
          <div className="grid grid-cols-2 gap-4">
            {/* Rows Control */}
            <div className="space-y-2">
              <Label className="font-mono text-xs">
                Rows (Data): {rows}
              </Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => handleRowsChange(rows - 1)}
                  disabled={rows <= 1}
                  className="h-8 w-8"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={rows}
                  onChange={(e) => handleRowsChange(parseInt(e.target.value) || 1)}
                  className="font-mono text-sm text-center h-8"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => handleRowsChange(rows + 1)}
                  disabled={rows >= 20}
                  className="h-8 w-8"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Columns Control */}
            <div className="space-y-2">
              <Label className="font-mono text-xs">
                Columns: {cols}
              </Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => handleColsChange(cols - 1)}
                  disabled={cols <= 1}
                  className="h-8 w-8"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={cols}
                  onChange={(e) => handleColsChange(parseInt(e.target.value) || 1)}
                  className="font-mono text-sm text-center h-8"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => handleColsChange(cols + 1)}
                  disabled={cols >= 10}
                  className="h-8 w-8"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Table Editor */}
          <div className="border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                {/* Header Row */}
                <thead className="bg-zinc-800">
                  <tr>
                    {headers.map((header, colIndex) => (
                      <th key={colIndex} className="border border-zinc-700 p-2">
                        <Input
                          value={header}
                          onChange={(e) => handleHeaderChange(colIndex, e.target.value)}
                          placeholder={`Header ${colIndex + 1}`}
                          className="font-mono text-xs font-bold h-7 bg-transparent border-0 focus-visible:ring-0 text-center"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Data Rows */}
                <tbody>
                  {cells.map((row, rowIndex) => (
                    <tr key={rowIndex} className="even:bg-muted/30">
                      {row.map((cell, colIndex) => (
                        <td key={colIndex} className="border border-zinc-800 p-2">
                          <Input
                            value={cell}
                            onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                            placeholder={`Cell ${rowIndex * cols + colIndex + 1}`}
                            className="font-mono text-xs h-7 bg-transparent border-0 focus-visible:ring-0"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">
              Table Preview:
            </Label>
            <div className="border rounded-lg overflow-hidden bg-muted/30">
              <table className="w-full border-collapse text-xs font-mono">
                <thead className="bg-zinc-800">
                  <tr>
                    {headers.map((header, i) => (
                      <th key={i} className="border border-zinc-700 px-2 py-1 text-left">
                        {header || `Header ${i + 1}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cells.map((row, rowIndex) => (
                    <tr key={rowIndex} className="even:bg-muted/20">
                      {row.map((cell, colIndex) => (
                        <td key={colIndex} className="border border-zinc-800 px-2 py-1">
                          {cell || `Cell ${rowIndex * cols + colIndex + 1}`}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="font-mono text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleInsert}
            className="font-mono text-xs bg-terminal-cyan text-black hover:bg-terminal-cyan/80"
          >
            <Table2 className="h-3.5 w-3.5 mr-1" />
            Insert Table
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
