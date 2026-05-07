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
        loadRoles();
        loadMenus();
    }, []);

    // When role selection changes, load existing mapping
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
            if (res.code === 200) {
                setRoleName('');
                loadRoles();
            } else {
                alert(res.message);
            }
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
            if (res.code === 200) {
                setMenuName('');
                loadMenus();
            } else {
                alert(res.message);
            }
        }, token);
    }

    // ── Mapping ────────────────────────────────────────────────────────────────
    function handleMappingLoad(res) {
        setIsProgress(false);
        if (res.code === 200) {
            setCheckedMenus(res.mappings.map((m) => m.mid));
        }
    }

    function toggleMenu(mid) {
        setCheckedMenus((prev) =>
            prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]
        );
    }

    function saveMapping() {
        if (!selectedRole) {
            alert('Please select a role.');
            return;
        }
        setIsProgress(true);
        callApi(
            'POST',
            `${apibaseurl}/roles/mapping/save`,
            { role: Number(selectedRole), mids: checkedMenus },
            null,
            (res) => {
                setIsProgress(false);
                alert(res.message);
            },
            token
        );
    }

    return (
        <div className="roles-page">

            {/* ── Section 1: Add Role ─────────────────────────────────────────── */}
            <div className="roles-section">
                <div className="section-title-bar">
                    <span className="section-title-icon purple">🛡️</span>
                    <span className="section-title-text">Roles</span>
                </div>
                <div className="roles-section-row">
                    <span className="roles-label">Roles</span>
                    <input
                        type="text"
                        className="roles-input"
                        placeholder="Enter role name"
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addRole()}
                    />
                    <button className="roles-btn" onClick={addRole}>Add Role</button>
                </div>
                {rolesList.length > 0 ? (
                    <div className="roles-chips">
                        {rolesList.map((r) => (
                            <span key={r.role} className="chip">{r.rolename}</span>
                        ))}
                    </div>
                ) : (
                    <span className="roles-empty">No roles added yet.</span>
                )}
            </div>

            {/* ── Section 2: Add Menu ─────────────────────────────────────────── */}
            <div className="roles-section">
                <div className="section-title-bar">
                    <span className="section-title-icon teal">📋</span>
                    <span className="section-title-text">Menu</span>
                </div>
                <div className="roles-section-row">
                    <span className="roles-label">Menu</span>
                    <input
                        type="text"
                        className="roles-input"
                        placeholder="Enter menu name"
                        value={menuName}
                        onChange={(e) => setMenuName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addMenu()}
                    />
                    <button className="roles-btn" onClick={addMenu}>Add</button>
                </div>
                {menusList.length > 0 ? (
                    <div className="roles-chips">
                        {menusList.map((m) => (
                            <span key={m.mid} className="chip">{m.menu}</span>
                        ))}
                    </div>
                ) : (
                    <span className="roles-empty">No menus added yet.</span>
                )}
            </div>

            {/* ── Section 3: Map Menu with Roles ─────────────────────────────── */}
            <div className="roles-section">
                <div className="section-title-bar">
                    <span className="section-title-icon orange">🔗</span>
                    <span className="section-title-text">Map Menu with Roles</span>
                </div>
                <div className="mapping-body">
                    <div className="mapping-left">
                        <select
                            className="roles-select"
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                        >
                            <option value="">Select Role</option>
                            {rolesList.map((r) => (
                                <option key={r.role} value={r.role}>{r.rolename}</option>
                            ))}
                        </select>
                    </div>
                    <div className="mapping-right">
                        {menusList.length === 0 && (
                            <span className="roles-empty">No menus available to map.</span>
                        )}
                        {menusList.map((m) => (
                            <label key={m.mid} className="menu-check-item">
                                <input
                                    type="checkbox"
                                    checked={checkedMenus.includes(m.mid)}
                                    onChange={() => toggleMenu(m.mid)}
                                />
                                {m.menu}
                            </label>
                        ))}
                    </div>
                </div>
                <div className="mapping-footer">
                    <button className="roles-btn save-btn" onClick={saveMapping}>Add</button>
                </div>
            </div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

export default Roles;
