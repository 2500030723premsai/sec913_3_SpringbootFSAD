import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './TaskManager.css';

const TaskManager = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);

    // ── Create Task ────────────────────────────────────────────────────────────
    const [taskName, setTaskName] = useState('');
    const [taskDesc, setTaskDesc] = useState('');
    const [tasksList, setTasksList] = useState([]);

    // ── Assign Task ────────────────────────────────────────────────────────────
    const [usersList, setUsersList] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedTask, setSelectedTask] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [dueHour, setDueHour] = useState('09');
    const [dueMinute, setDueMinute] = useState('00');

    // ── Assignments table ──────────────────────────────────────────────────────
    const [assignments, setAssignments] = useState([]);

    useEffect(() => {
        if (!token) return;   // wait until token is ready
        loadTasks();
        loadUsers();
        loadAssignments();
    }, [token]);  // re-run whenever token changes

    // ── Loaders ────────────────────────────────────────────────────────────────
    function loadTasks() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/task/all`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setTasksList(res.tasks);
        }, token);
    }

    function loadUsers() {
        callApi('GET', `${apibaseurl}/user/all`, null, null, (res) => {
            if (res.code === 200) setUsersList(res.users);
        }, token);
    }

    function loadAssignments() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/task/assignments/all`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setAssignments(res.assignments);
        }, token);
    }

    // ── Add Task ───────────────────────────────────────────────────────────────
    function addTask() {
        if (!taskName.trim()) return;
        setIsProgress(true);
        callApi('POST', `${apibaseurl}/task/add`,
            { taskname: taskName.trim(), taskdescription: taskDesc.trim() },
            null,
            (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    setTaskName('');
                    setTaskDesc('');
                    loadTasks();
                } else {
                    alert(res.message);
                }
            }, token);
    }

    // ── Delete Task ────────────────────────────────────────────────────────────
    function deleteTask(tid) {
        if (!window.confirm('Delete this task?')) return;
        setIsProgress(true);
        callApi('DELETE', `${apibaseurl}/task/delete/${tid}`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) loadTasks();
            else alert(res.message);
        }, token);
    }

    // ── Assign Task ────────────────────────────────────────────────────────────
    function assignTask() {
        if (!selectedUser || !selectedTask || !dueDate) {
            alert('Please select user, task and due date.');
            return;
        }
        setIsProgress(true);
        callApi('POST', `${apibaseurl}/task/assignments/add`,
            {
                userId: Number(selectedUser),
                taskId: Number(selectedTask),
                dueDate,
                dueHour: Number(dueHour),
                dueMinute: Number(dueMinute),
            },
            null,
            (res) => {
                setIsProgress(false);
                if (res.code === 200) {
                    setSelectedUser('');
                    setSelectedTask('');
                    setDueDate('');
                    setDueHour('09');
                    setDueMinute('00');
                    loadAssignments();
                } else {
                    alert(res.message);
                }
            }, token);
    }

    // ── Delete Assignment ──────────────────────────────────────────────────────
    function deleteAssignment(aid) {
        if (!window.confirm('Remove this assignment?')) return;
        setIsProgress(true);
        callApi('DELETE', `${apibaseurl}/task/assignments/delete/${aid}`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) loadAssignments();
            else alert(res.message);
        }, token);
    }

    // ── Status badge colour ────────────────────────────────────────────────────
    function statusClass(s) {
        if (s === 'Completed') return 'tm-badge-done';
        if (s === 'In Progress') return 'tm-badge-wip';
        return 'tm-badge-pending';
    }

    return (
        <div className="tm-page">

            {/* ── Page header ──────────────────────────────────────────────── */}
            <div className="tm-header">
                <div className="tm-header-left">
                    <span className="tm-header-sub">ADMINISTRATION</span>
                    <span className="tm-header-title">Task Manager</span>
                </div>
                <div className="tm-stats">
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{tasksList.length}</span>
                        <span className="tm-stat-label">Tasks</span>
                    </div>
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">{assignments.length}</span>
                        <span className="tm-stat-label">Assigned</span>
                    </div>
                    <div className="tm-stat-card">
                        <span className="tm-stat-num">
                            {assignments.filter(a => a.status === 'Completed').length}
                        </span>
                        <span className="tm-stat-label">Completed</span>
                    </div>
                </div>
            </div>

            {/* ── Section 1 : Create Task ───────────────────────────────────── */}
            <div className="tm-card">
                <div className="tm-card-head">
                    <span className="tm-card-icon" style={{ background: '#6366f1' }}>T</span>
                    <div>
                        <div className="tm-card-sub">NEW TASK</div>
                        <div className="tm-card-title">Create Task</div>
                    </div>
                </div>

                <div className="tm-create-grid">
                    <div className="tm-field">
                        <label className="tm-label">Task Name <span className="tm-req">*</span></label>
                        <input
                            className="tm-input"
                            type="text"
                            placeholder="Enter a clear, concise task name"
                            value={taskName}
                            onChange={e => setTaskName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addTask()}
                        />
                    </div>
                    <div className="tm-field">
                        <label className="tm-label">Task Description</label>
                        <div className="tm-desc-row">
                            <textarea
                                className="tm-textarea"
                                placeholder="Describe what needs to be done..."
                                value={taskDesc}
                                onChange={e => setTaskDesc(e.target.value)}
                                rows={2}
                            />
                            <button className="tm-btn tm-btn-primary" onClick={addTask}>
                                <span className="tm-btn-icon">＋</span> Add Task
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Section 2 : Assign Task ───────────────────────────────────── */}
            <div className="tm-card">
                <div className="tm-card-head">
                    <span className="tm-card-icon" style={{ background: '#f59e0b' }}>A</span>
                    <div>
                        <div className="tm-card-sub">ASSIGNMENT</div>
                        <div className="tm-card-title">Assign Task to User</div>
                    </div>
                </div>

                <div className="tm-assign-grid">
                    {/* User */}
                    <div className="tm-field">
                        <label className="tm-label">User <span className="tm-req">*</span></label>
                        <select className="tm-select" value={selectedUser} onChange={e => setSelectedUser(e.target.value)}>
                            <option value="">Select user</option>
                            {usersList.map(u => (
                                <option key={u.id} value={u.id}>{u.fullname}</option>
                            ))}
                        </select>
                    </div>

                    {/* Task */}
                    <div className="tm-field">
                        <label className="tm-label">Task <span className="tm-req">*</span></label>
                        <select className="tm-select" value={selectedTask} onChange={e => setSelectedTask(e.target.value)}>
                            <option value="">Select task</option>
                            {tasksList.map(t => (
                                <option key={t.tid} value={t.tid}>{t.taskname}</option>
                            ))}
                        </select>
                    </div>

                    {/* Due Date */}
                    <div className="tm-field">
                        <label className="tm-label">Due Date <span className="tm-req">*</span></label>
                        <input
                            className="tm-input"
                            type="date"
                            value={dueDate}
                            onChange={e => setDueDate(e.target.value)}
                        />
                    </div>

                    {/* Time */}
                    <div className="tm-field">
                        <label className="tm-label">Due Time</label>
                        <div className="tm-time-row">
                            <div className="tm-time-group">
                                <span className="tm-time-label">HH</span>
                                <input
                                    className="tm-input tm-time-input"
                                    type="number"
                                    min="0" max="23"
                                    value={dueHour}
                                    onChange={e => setDueHour(e.target.value.padStart(2, '0'))}
                                />
                            </div>
                            <span className="tm-time-sep">:</span>
                            <div className="tm-time-group">
                                <span className="tm-time-label">MM</span>
                                <input
                                    className="tm-input tm-time-input"
                                    type="number"
                                    min="0" max="59"
                                    value={dueMinute}
                                    onChange={e => setDueMinute(e.target.value.padStart(2, '0'))}
                                />
                            </div>
                            <button className="tm-btn tm-btn-amber" onClick={assignTask}>
                                <span className="tm-btn-icon">↗</span> Assign
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Section 3 : Tasks list ────────────────────────────────────── */}
            <div className="tm-card">
                <div className="tm-table-head">
                    <div>
                        <div className="tm-card-sub">TASK LIBRARY</div>
                        <div className="tm-card-title">All Tasks</div>
                    </div>
                    <button className="tm-btn tm-btn-outline" onClick={loadTasks}>↻ Refresh</button>
                </div>

                <div className="tm-table-wrap">
                    <table className="tm-table">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>Task Name</th>
                                <th>Description</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasksList.length === 0 ? (
                                <tr><td colSpan={4} className="tm-empty">No tasks created yet.</td></tr>
                            ) : tasksList.map((t, i) => (
                                <tr key={t.tid}>
                                    <td className="tm-td-idx">{i + 1}</td>
                                    <td className="tm-td-name">{t.taskname}</td>
                                    <td className="tm-td-desc">{t.taskdescription || <span className="tm-na">—</span>}</td>
                                    <td>
                                        <button className="tm-del-btn" onClick={() => deleteTask(t.tid)} title="Delete task">
                                            🗑
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Section 4 : Assignments table ─────────────────────────────── */}
            <div className="tm-card">
                <div className="tm-table-head">
                    <div>
                        <div className="tm-card-sub">ASSIGNMENTS</div>
                        <div className="tm-card-title">Assigned Tasks</div>
                    </div>
                    <button className="tm-btn tm-btn-outline" onClick={loadAssignments}>↻ Refresh</button>
                </div>

                <div className="tm-table-wrap">
                    <table className="tm-table">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>User</th>
                                <th>Task</th>
                                <th>Description</th>
                                <th>Due Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {assignments.length === 0 ? (
                                <tr><td colSpan={8} className="tm-empty">No assignments yet.</td></tr>
                            ) : assignments.map((a, i) => (
                                <tr key={a.aid}>
                                    <td className="tm-td-idx">{i + 1}</td>
                                    <td className="tm-td-name">{a.username}</td>
                                    <td className="tm-td-name">{a.taskname}</td>
                                    <td className="tm-td-desc">{a.taskdescription || <span className="tm-na">—</span>}</td>
                                    <td>{a.dueDate}</td>
                                    <td className="tm-td-time">
                                        {String(a.dueHour).padStart(2,'0')}:{String(a.dueMinute).padStart(2,'0')}
                                    </td>
                                    <td>
                                        <span className={`tm-status-badge ${statusClass(a.status)}`}>
                                            {a.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="tm-del-btn" onClick={() => deleteAssignment(a.aid)} title="Remove assignment">
                                            🗑
                                        </button>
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

export default TaskManager;
