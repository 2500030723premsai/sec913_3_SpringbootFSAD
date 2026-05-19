import { useEffect, useState } from 'react';
import { apibaseurl, callApi } from '../lib';
import ProgressBar from './ProgressBar';
import './Roles.css';

const Roles = ({ token }) => {
    const [isProgress, setIsProgress] = useState(false);

    // ── Roles state ────────────────────────────────────────────────────────────
    const [roleName, setRoleName] = useState('');
    const [rolesList, setRolesList] = useState([]);

    // ── Menus state ────────────────────────────────────────────────────────────
    const [menuName, setMenuName] = useState('');
    const [menusList, setMenusList] = useState([]);

    // ── Mapping state ──────────────────────────────────────────────────────────
    const [selectedRole, setSelectedRole] = useState('');
    const [checkedMenus, setCheckedMenus] = useState([]);

    // ── Load on mount ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!token) return;
        loadRoles();
        loadMenus();
    }, [token]);

    useEffect(() => {
        if (selectedRole) {
            setIsProgress(true);
            callApi('GET', `${apibaseurl}/roles/mapping/${selectedRole}`, null, null, handleMappingLoad, token);
        } else {
            setCheckedMenus([]);
        }
    }, [selectedRole]);

    // ── Roles ──────────────────────────────────────────────────────────────────
    function loadRoles() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/roles/all`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setRolesList(res.roles);
        }, token);
    }

    function addRole() {
        if (!roleName.trim()) return;
        setIsProgress(true);
        callApi('POST', `${apibaseurl}/roles/add`, { rolename: roleName.trim() }, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) { setRoleName(''); loadRoles(); }
            else alert(res.message);
        }, token);
    }

    // ── Menus ──────────────────────────────────────────────────────────────────
    function loadMenus() {
        setIsProgress(true);
        callApi('GET', `${apibaseurl}/roles/menus/all`, null, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) setMenusList(res.menus);
        }, token);
    }

    function addMenu() {
        if (!menuName.trim()) return;
        setIsProgress(true);
        callApi('POST', `${apibaseurl}/roles/menus/add`, { menu: menuName.trim() }, null, (res) => {
            setIsProgress(false);
            if (res.code === 200) { setMenuName(''); loadMenus(); }
            else alert(res.message);
        }, token);
    }

    // ── Mapping ────────────────────────────────────────────────────────────────
    function handleMappingLoad(res) {
        setIsProgress(false);
        if (res.code === 200) setCheckedMenus(res.mappings.map((m) => m.mid));
    }

    function toggleMenu(mid) {
        setCheckedMenus((prev) =>
            prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]
        );
    }

    function saveMapping() {
        if (!selectedRole) { alert('Please select a role.'); return; }
        setIsProgress(true);
        callApi('POST', `${apibaseurl}/roles/mapping/save`,
            { role: Number(selectedRole), mids: checkedMenus },
            null,
            (res) => { setIsProgress(false); alert(res.message); },
            token
        );
    }

    // ── Chunk menus into pairs for 2-column grid ───────────────────────────────
    const menuPairs = [];
    for (let i = 0; i < menusList.length; i += 2) {
        menuPairs.push(menusList.slice(i, i + 2));
    }

    return (
        <div className="rp-page">

            {/* ── Page header ─────────────────────────────────────────────────── */}
            <div className="rp-header">
                <div className="rp-header-left">
                    <span className="rp-header-sub">ACCESS CONTROL</span>
                    <span className="rp-header-title">Roles</span>
                </div>
                <div className="rp-stats">
                    <div className="rp-stat-card">
                        <span className="rp-stat-num">{rolesList.length}</span>
                        <span className="rp-stat-label">Roles</span>
                    </div>
                    <div className="rp-stat-card">
                        <span className="rp-stat-num">{menusList.length}</span>
                        <span className="rp-stat-label">Menus</span>
                    </div>
                </div>
            </div>

            {/* ── Create Role + Create Menu side by side ───────────────────────── */}
            <div className="rp-row-2col">
                {/* Create Role */}
                <div className="rp-card">
                    <div className="rp-card-header">
                        <span className="rp-card-icon role-icon">R</span>
                        <span className="rp-card-title">Create Role</span>
                    </div>
                    <div className="rp-card-body">
                        <input
                            className="rp-input"
                            type="text"
                            placeholder="Role name"
                            value={roleName}
                            onChange={(e) => setRoleName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addRole()}
                        />
                        <button className="rp-btn rp-btn-green" onClick={addRole}>Add Role</button>
                    </div>
                </div>

                {/* Create Menu */}
                <div className="rp-card">
                    <div className="rp-card-header">
                        <span className="rp-card-icon menu-icon">M</span>
                        <span className="rp-card-title">Create Menu</span>
                    </div>
                    <div className="rp-card-body">
                        <input
                            className="rp-input"
                            type="text"
                            placeholder="Menu name"
                            value={menuName}
                            onChange={(e) => setMenuName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addMenu()}
                        />
                        <button className="rp-btn rp-btn-green" onClick={addMenu}>Add Menu</button>
                    </div>
                </div>
            </div>

            {/* ── Permissions: Map Menus with Roles ───────────────────────────── */}
            <div className="rp-card rp-full">
                <div className="rp-perm-header">
                    <div>
                        <span className="rp-header-sub">PERMISSIONS</span>
                        <div className="rp-card-title" style={{ fontSize: 16, marginTop: 2 }}>Map Menus With Roles</div>
                    </div>
                    <select
                        className="rp-select"
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                    >
                        <option value="">Select Role</option>
                        {rolesList.map((r) => (
                            <option key={r.role} value={r.role}>{r.rolename}</option>
                        ))}
                    </select>
                </div>

                <div className="rp-menu-grid">
                    {menusList.length === 0 && (
                        <span className="rp-empty">No menus available.</span>
                    )}
                    {menuPairs.map((pair, pi) => (
                        <div key={pi} className="rp-menu-row">
                            {pair.map((m) => (
                                <label key={m.mid} className={`rp-menu-cell ${checkedMenus.includes(m.mid) ? 'checked' : ''}`}>
                                    <input
                                        type="checkbox"
                                        checked={checkedMenus.includes(m.mid)}
                                        onChange={() => toggleMenu(m.mid)}
                                    />
                                    <span className="rp-menu-dot"></span>
                                    {m.menu}
                                </label>
                            ))}
                            {/* fill empty cell if odd number */}
                            {pair.length === 1 && <div className="rp-menu-cell rp-menu-cell-empty" />}
                        </div>
                    ))}
                </div>

                <div className="rp-perm-footer">
                    <button className="rp-btn rp-btn-green" onClick={saveMapping}>Add</button>
                </div>
            </div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

export default Roles;
