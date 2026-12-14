import React, { useState } from 'react';
import { CalendarDays, Plus, XCircle, RotateCcw, AlertCircle } from 'lucide-react';
import {
  useLeaveDrivers,
  useUpcomingLeaves,
  useLeaveHistory,
  useMarkLeave,
  useCancelLeave,
} from '../hooks/useLeaves';

export default function DriverLeaves() {
  const [driverId, setDriverId] = useState('');
  const [leaveDate, setLeaveDate] = useState('');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [histFilters, setHistFilters] = useState({ driver: '', date_from: '', date_to: '' });

  const { data: drivers = [], isLoading: driversLoading, error: driversError, refetch: refetchDrivers } = useLeaveDrivers();
  const { data: upcoming = [], isLoading: upcomingLoading, error: upcomingError, refetch: refetchUpcoming } = useUpcomingLeaves();
  const { data: history = [], isLoading: historyLoading, error: historyError, refetch: refetchHistory } = useLeaveHistory(histFilters);

  const markLeave = useMarkLeave();
  const cancelLeave = useCancelLeave();
  const [cancellingId, setCancellingId] = useState(null);

  const activeDrivers = drivers.filter((d) => d.is_active);

  const handleMarkSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMsg('');
    try {
      await markLeave.mutateAsync({
        driver: Number(driverId),
        leave_date: leaveDate,
        reason: reason.trim(),
      });
      setSuccessMsg('Driver leave marked successfully.');
      setDriverId('');
      setLeaveDate('');
      setReason('');
    } catch (err) {
      const data = err.response?.data;
      const msg =
        data?.non_field_errors?.[0] ||
        data?.driver?.[0] ||
        data?.leave_date?.[0] ||
        data?.detail ||
        'Failed to mark leave.';
      setFormError(msg);
    }
  };

  const handleCancel = async (id) => {
    setCancellingId(id);
    try {
      await cancelLeave.mutateAsync(id);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
          <CalendarDays className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Driver Leave Management</h1>
          <p className="text-xs text-slate-500">Informational leave tracking only (Asia/Kolkata). Does not affect salary, rent, or calculations.</p>
        </div>
      </div>

      {/* Mark Leave Form */}
      <form onSubmit={handleMarkSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Plus className="w-4 h-4 text-emerald-600" />
          <span>Mark Driver Leave</span>
        </h2>

        {driversError && (
          <div className="text-xs text-rose-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>Failed to load drivers.</span>
            <button type="button" onClick={() => refetchDrivers()} className="underline font-bold">Retry</button>
          </div>
        )}
        {formError && <div className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{formError}</div>}
        {successMsg && <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">{successMsg}</div>}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Active Driver</label>
            <select
              required
              disabled={driversLoading}
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-300"
            >
              <option value="">{driversLoading ? 'Loading drivers...' : 'Select driver'}</option>
              {activeDrivers.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name || d.username}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Leave Date</label>
            <input
              type="date"
              required
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Reason (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Personal / Medical"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={markLeave.isPending}
              className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {markLeave.isPending ? 'Saving...' : 'Mark Leave'}
            </button>
          </div>
        </div>
      </form>

      {/* Today & Upcoming Active Leaves */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Today & Upcoming Active Leaves</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Driver</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {upcomingLoading ? (
                <tr><td colSpan="4" className="py-6 text-center text-slate-500">Loading upcoming leaves...</td></tr>
              ) : upcomingError ? (
                <tr>
                  <td colSpan="4" className="py-6 text-center text-rose-600">
                    Failed to load upcoming leaves.{' '}
                    <button onClick={() => refetchUpcoming()} className="underline font-bold">Retry</button>
                  </td>
                </tr>
              ) : upcoming.length === 0 ? (
                <tr><td colSpan="4" className="py-6 text-center text-slate-400">No upcoming active leaves.</td></tr>
              ) : (
                upcoming.map((lv) => (
                  <tr key={lv.id}>
                    <td className="py-3 px-4 font-semibold">{lv.leave_date}</td>
                    <td className="py-3 px-4">{lv.driver_name}</td>
                    <td className="py-3 px-4 text-slate-600">{lv.reason || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        disabled={cancellingId === lv.id}
                        onClick={() => handleCancel(lv.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{cancellingId === lv.id ? 'Saving...' : 'Cancel'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/60 flex flex-wrap gap-3 items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Leave History</h2>
          <div className="flex flex-wrap gap-2 items-center">
            <select
              value={histFilters.driver}
              onChange={(e) => setHistFilters((p) => ({ ...p, driver: e.target.value }))}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Drivers</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name || d.username}{d.is_active ? '' : ' (Inactive)'}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={histFilters.date_from}
              onChange={(e) => setHistFilters((p) => ({ ...p, date_from: e.target.value }))}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            />
            <input
              type="date"
              value={histFilters.date_to}
              onChange={(e) => setHistFilters((p) => ({ ...p, date_to: e.target.value }))}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
            />
            <button
              type="button"
              onClick={() => setHistFilters({ driver: '', date_from: '', date_to: '' })}
              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase border-b border-slate-200/60">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Driver</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {historyLoading ? (
                <tr><td colSpan="5" className="py-6 text-center text-slate-500">Loading leave history...</td></tr>
              ) : historyError ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-rose-600">
                    Failed to load leave history.{' '}
                    <button onClick={() => refetchHistory()} className="underline font-bold">Retry</button>
                  </td>
                </tr>
              ) : history.length === 0 ? (
                <tr><td colSpan="5" className="py-6 text-center text-slate-400">No leave records found.</td></tr>
              ) : (
                history.map((lv) => (
                  <tr key={lv.id}>
                    <td className="py-3 px-4 font-semibold">{lv.leave_date}</td>
                    <td className="py-3 px-4">{lv.driver_name}{lv.driver_is_active ? '' : ' (Inactive)'}</td>
                    <td className="py-3 px-4 text-slate-600">{lv.reason || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        lv.status === 'ACTIVE' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {lv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {lv.status === 'ACTIVE' ? (
                        <button
                          disabled={cancellingId === lv.id}
                          onClick={() => handleCancel(lv.id)}
                          className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold disabled:opacity-50"
                        >
                          {cancellingId === lv.id ? 'Saving...' : 'Cancel'}
                        </button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
