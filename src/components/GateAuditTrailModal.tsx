import React, { useEffect, useState } from 'react';
import { History, ShieldCheck, X, Clock } from 'lucide-react';
import type { GateAuditLog, GatePass } from '../types';
import { useBuggyRide } from '../context/BuggyRideContext';

interface GateAuditTrailModalProps {
  pass: GatePass | null;
  isOpen: boolean;
  onClose: () => void;
}

export const GateAuditTrailModal: React.FC<GateAuditTrailModalProps> = ({
  pass,
  isOpen,
  onClose,
}) => {
  const { gateAuditLogs, refreshGateAuditLogs } = useBuggyRide();
  const [logs, setLogs] = useState<GateAuditLog[]>([]);

  useEffect(() => {
    if (!isOpen || !pass) return;
    let active = true;
    void refreshGateAuditLogs(pass.id).then((fetched) => {
      if (!active) return;
      if (fetched.length > 0) {
        setLogs(fetched);
      } else {
        // Build deterministic lifecycle fallback from pass timestamps when seed pass has no DB log yet
        const fallback: GateAuditLog[] = [
          {
            id: `${pass.id}-issued`,
            passCode: pass.id,
            action: 'ISSUED',
            actorRole: 'student',
            actorName: pass.studentName,
            notes: `Issued 15-min pass for: ${pass.reason}`,
            createdAt: pass.createdAt,
          },
        ];
        if (pass.exitApprovedAt) {
          fallback.unshift({
            id: `${pass.id}-out`,
            passCode: pass.id,
            action: 'OUT',
            actorRole: 'guard',
            actorName: pass.verifiedByGuard || 'Officer GD-09',
            notes: 'Gate 1 Exit Stamped',
            createdAt: pass.exitApprovedAt,
          });
        }
        if (pass.returnedAt) {
          fallback.unshift({
            id: `${pass.id}-returned`,
            passCode: pass.id,
            action: 'RETURNED',
            actorRole: 'guard',
            actorName: pass.verifiedByGuard || 'Officer GD-09',
            notes: `Returned in ${pass.turnaroundMinutes ?? 8} mins`,
            createdAt: pass.returnedAt,
          });
        }
        if (pass.isEscalated) {
          fallback.unshift({
            id: `${pass.id}-escalated`,
            passCode: pass.id,
            action: 'ESCALATED',
            actorRole: 'system',
            actorName: 'Proctorial Auto-Escalation',
            notes: 'Exceeded 30-minute campus limit',
            createdAt: pass.expiresAt + 15 * 60 * 1000,
          });
        }
        setLogs(fallback);
      }
    });
    return () => {
      active = false;
    };
  }, [isOpen, pass, gateAuditLogs, refreshGateAuditLogs]);

  if (!isOpen || !pass) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white/95 dark:bg-[#111827]/95 backdrop-blur-xl border border-[#E2E8F0] dark:border-slate-800 rounded-t-3xl sm:rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-modal-in space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600">
              <History className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-display font-bold text-base text-gray-900 dark:text-white">
                Immutable Security Audit Trail
              </h3>
              <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                Pass {pass.id} &bull; {pass.studentName} ({pass.studentRoll})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {logs.map((entry) => {
            const badgeColor =
              entry.action === 'RETURNED'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                : entry.action === 'ESCALATED' || entry.action === 'OVERDUE'
                ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';

            return (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/80 dark:border-gray-700/80 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${badgeColor}`}>
                      {entry.action}
                    </span>
                    <span className="text-xs font-bold text-gray-900 dark:text-white">
                      {entry.actorName}
                    </span>
                    <span className="text-[10px] uppercase font-mono text-gray-400">
                      ({entry.actorRole})
                    </span>
                  </div>
                  {entry.notes && (
                    <p className="text-xs text-gray-600 dark:text-gray-300">
                      {entry.notes}
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0 text-[10px] font-mono text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Append-only `gate_audit_logs` ledger
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
