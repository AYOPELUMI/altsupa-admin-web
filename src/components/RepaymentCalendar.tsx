"use client";

import React, { useEffect, useMemo, useState } from 'react';

type Repayment = { date: string; amount: number; loanId: string };

function loadAllRepayments(): Repayment[] {
  const items: Repayment[] = [];
  if (typeof window === 'undefined') return items;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)!;
    if (key && key.startsWith('repayments_')) {
      try {
        const arr = JSON.parse(localStorage.getItem(key) || '[]');
        arr.forEach((r: Repayment) => items.push(r));
      } catch (e) {
        // ignore parse errors
      }
    }
  }
  return items;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

function formatDateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default function RepaymentCalendar({ onView, onClose, inline = false }: { onView: (repayment: Repayment | any) => void; onClose?: () => void; inline?: boolean }) {
  const [repayments, setRepayments] = useState<Repayment[]>([]);
  const [cursor, setCursor] = useState<Date>(startOfMonth(new Date()));

  useEffect(() => {
    setRepayments(loadAllRepayments());
  }, []);

  const monthGrid = useMemo(() => {
    const start = startOfMonth(cursor);
    const end = endOfMonth(cursor);
    const days: Date[] = [];
    const firstWeekday = start.getDay();
    for (let i = firstWeekday - 1; i >= 0; i--) {
      const d = new Date(start);
      d.setDate(start.getDate() - (i + 1));
      days.push(d);
    }
    for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
      days.push(new Date(dt));
    }
    while (days.length < 42) {
      const last = days[days.length - 1];
      const d = new Date(last);
      d.setDate(last.getDate() + 1);
      days.push(d);
    }
    return days;
  }, [cursor]);

  const byDate = useMemo(() => {
    const m: Record<string, Repayment[]> = {};
    const source: Repayment[] = repayments.length > 0 ? repayments : monthGrid.flatMap((d, idx) => {
      const key = formatDateKey(d);
      const items: Repayment[] = [];
      const day = d.getDate();
      // Always include at least one dummy repayment per day
      items.push({ date: key, amount: Math.round((200 + (idx % 10) * 10) * 100) / 100, loanId: `LR-DUMMY-${idx}-A` });
      // Add extra mock entries for certain days to simulate busy days
      if (day % 3 === 0) {
        items.push({ date: key, amount: Math.round((1234.56 + idx) * 100) / 100, loanId: `LR-DUMMY-${idx}-B` });
        items.push({ date: key, amount: Math.round((500.0 + idx) * 100) / 100, loanId: `LR-DUMMY-${idx}-C` });
      }
      if (day % 7 === 0) {
        items.push({ date: key, amount: Math.round((2000 + idx) * 100) / 100, loanId: `LR-DUMMY-${idx}-D` });
        items.push({ date: key, amount: Math.round((1500 + idx) * 100) / 100, loanId: `LR-DUMMY-${idx}-E` });
      }
      if (day % 5 === 0) {
        items.push({ date: key, amount: Math.round((900 + idx) * 100) / 100, loanId: `LR-DUMMY-${idx}-F` });
      }
      return items;
    });

    source.forEach(r => {
      (m[r.date] ||= []).push(r);
    });
    return m;
  }, [repayments, monthGrid]);

  const goPrev = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1));
  const goNext = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1));

  const renderGrid = () => (
    <>
      <div className="grid grid-cols-7 gap-1 text-xs text-center text-gray-600 mb-2">
        <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {monthGrid.map((d) => {
          const key = formatDateKey(d);
          const items = byDate[key] || [];
          const inMonth = d.getMonth() === cursor.getMonth();
          return (
            <div key={key} className={`border p-2 rounded min-h-[80px] ${inMonth ? 'bg-white' : 'bg-gray-50 text-gray-400'}`}>
              <div className="flex justify-between items-center mb-1">
                <div className="text-sm font-medium">{d.getDate()}</div>
              </div>
              <div className="space-y-1">
                {items.slice(0, 3).map((r, idx) => (
                  <button key={r.loanId + idx} onClick={() => onView({ type: 'single', ...r })} className="block w-full text-left text-xs py-0.5 px-1 hover:bg-gray-50 rounded">{r.loanId} — ${r.amount.toFixed(2)}</button>
                ))}
                {items.length > 3 && (
                  <button onClick={() => onView({ type: 'day', date: key, items })} className="mt-1 text-xs text-gray-500">+{items.length - 3} more</button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  if (inline) {
    return (
      <div className="bg-white p-4 rounded shadow w-full">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Repayment Calendar — {cursor.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <div className="flex items-center gap-2">
            <button onClick={goPrev} className="px-2 py-1 border rounded">Prev</button>
            <button onClick={() => setCursor(startOfMonth(new Date()))} className="px-2 py-1 border rounded">Today</button>
            <button onClick={goNext} className="px-2 py-1 border rounded">Next</button>
          </div>
        </div>
        {renderGrid()}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-center z-50 p-6">
      <div className="bg-white p-4 rounded shadow w-full max-w-4xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Repayment Calendar — {cursor.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <div className="flex items-center gap-2">
            <button onClick={goPrev} className="px-2 py-1 border rounded">Prev</button>
            <button onClick={() => setCursor(startOfMonth(new Date()))} className="px-2 py-1 border rounded">Today</button>
            <button onClick={goNext} className="px-2 py-1 border rounded">Next</button>
            {onClose && <button onClick={onClose} className="px-2 py-1 border rounded text-destructive">Close</button>}
          </div>
        </div>
        {renderGrid()}
      </div>
    </div>
  );
}
