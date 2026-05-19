import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './UserManager.css';

const UserManager = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);
    const [usersList, setUsersList] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!token) return;
        loadUsers();
    }, [token]);

    function loadUsers() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/user/all`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setUsersList(res.users);
        }, token);
    }

    const filtered = usersList.filter((u) =>
        u.fullname?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.rolename?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="um-page">

            {/* ── Header ──────────────────────────────────────────────────────── */}
            <div className="um-header">
                <div className="um-header-left">
                    <span className="um-header-sub">ADMINISTRATION</span>
                    <span className="um-header-title">User Manager</span>
                </div>
                <div className="um-stats">
                    <div className="um-stat-card">
                        <span className="um-stat-num">{usersList.length}</span>
                        <span className="um-stat-label">Total Users</span>
                    </div>
                    <div className="um-stat-card">
                        <span className="um-stat-num">
                            {usersList.filter((u) => u.status === 'Active').length}
                        </span>
                        <span className="um-stat-label">Active</span>
                    </div>
                </div>
            </div>

            {/* ── Table card ──────────────────────────────────────────────────── */}
            <div className="um-card">
                <div className="um-toolbar">
                    <input
                        className="um-search"
                        type="text"
                        placeholder="Search by name, email or role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button className="um-btn um-btn-outline" onClick={loadUsers}>
                        ↻ Refresh
                    </button>
                </div>

                <div className="um-table-wrap">
                    <table className="um-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>NAME</th>
                                <th>EMAIL</th>
                                <th>PHONE</th>
                                <th>ROLE</th>
                                <th>STATUS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="um-empty-cell">
                                        {search ? 'No users match your search.' : 'No users found.'}
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((u, idx) => (
                                    <tr key={u.id}>
                                        <td className="um-td-idx">{idx + 1}</td>
                                        <td className="um-td-name">{u.fullname}</td>
                                        <td>{u.email}</td>
                                        <td>{u.phone}</td>
                                        <td>
                                            <span className={`um-role-badge role-${u.role}`}>
                                                {u.rolename}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`um-status-badge ${u.status === 'Active' ? 'active' : 'inactive'}`}>
                                                {u.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {filtered.length > 0 && (
                    <div className="um-footer">
                        Showing {filtered.length} of {usersList.length} users
                    </div>
                )}
            </div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

export default UserManager;
