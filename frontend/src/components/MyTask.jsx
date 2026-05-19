import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './TaskManager.css';

const MyTask = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);
    const [assignments, setAssignments] = useState([]);

    useEffect(() => {
        if (!token) return;
        loadMyTasks();
    }, [token]);

    function loadMyTasks() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/task/assignments/mine`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setAssignments(res.assignments);
        }, token);
    }

    function statusClass(s) {
        if (s === 'Completed') return 'tm-badge-done';
        if (s === 'In Progress') return 'tm-badge-wip';
        return 'tm-badge-pending';
    }

    const pending   = assignments.filter(a => a.status === 'Pending').length;
    const inProgress = assignments.filter(a => a.status === 'In Progress').length;
    const completed = assignments.filter(a => a.status === 'Completed').length;

    return (
        <div className="tm-page">

            {/* ── Header ───────────────────────────────────────────────────── */}
            <div className="tm-header">
                <div className="tm-header-left">
                    <span className="tm-header-sub">MY WORK</span>
                    <span className="tm-header-title">My Tasks</span>
                </div>
                <div className="tm-stats">
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{assignments.length}</span>
                        <span className="tm-stat-label">Total</span>
                    </div>
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{pending}</span>
                        <span className="tm-stat-label">Pending</span>
                    </div>
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{inProgress}</span>
                        <span className="tm-stat-label">In Progress</span>
                    </div>
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{completed}</span>
                        <span className="tm-stat-label">Completed</span>
                    </div>
                </div>
            </div>

            {/* ── Tasks Table ──────────────────────────────────────────────── */}
            <div className="tm-card">
                <div className="tm-table-head">
                    <div>
                        <div className="tm-card-sub">ASSIGNED TO ME</div>
                        <div className="tm-card-title">My Assigned Tasks</div>
                    </div>
                    <button className="tm-btn tm-btn-outline" onClick={loadMyTasks}>↻ Refresh</button>
                </div>

                <div className="tm-table-wrap">
                    <table className="tm-table">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>Task Name</th>
                                <th>Description</th>
                                <th>Due Date</th>
                                <th>Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="tm-empty">
                                        No tasks assigned to you yet.
                                    </td>
                                </tr>
                            ) : assignments.map((a, i) => (
                                <tr key={a.aid}>
                                    <td className="tm-td-idx">{i + 1}</td>
                                    <td className="tm-td-name">{a.taskname}</td>
                                    <td className="tm-td-desc">
                                        {a.taskdescription || <span className="tm-na">—</span>}
                                    </td>
                                    <td>{a.dueDate}</td>
                                    <td className="tm-td-time">
                                        {String(a.dueHour).padStart(2, '0')}:{String(a.dueMinute).padStart(2, '0')}
                                    </td>
                                    <td>
                                        <span className={`tm-status-badge ${statusClass(a.status)}`}>
                                            {a.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

export default MyTask;
