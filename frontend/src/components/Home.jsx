import { useEffect, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';
import Roles from './Roles';
import UserManager from './UserManager';
import TaskManager from './TaskManager';
import MyTask from './MyTask';

// Map menu names (lowercase) to their page components
const PAGE_MAP = {
    roles: Roles,
    'user manager': UserManager,
    'task manager': TaskManager,
    'my task': MyTask,
};

const Home = () => {
    const [fullname, setFullname] = useState('');
    const [isProgress, setIsProgress] = useState(false);
    const [token, setToken] = useState('');
    const [menuList, setMenuList] = useState([]);
    const [activePage, setActivePage] = useState('dashboard');

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (!storedToken) {
            logout();
        } else {
            setToken(storedToken);
            setIsProgress(true);
            callApi('GET', apibaseurl + '/user/uinfo', null, null, loadUinfo, storedToken);
        }
    }, []);

    const HIDDEN_MENUS = ['payment manager', 'teaching'];

    function loadUinfo(res) {
        setIsProgress(false);
        if (res.code !== 200) return;
        setFullname(res.fullname);
        setMenuList(res.menulist.filter(m => !HIDDEN_MENUS.includes(m.menu.toLowerCase())));
    }

    function logout() {
        localStorage.clear();
        window.location.replace('/');
    }

    function renderContent() {
        const PageComponent = PAGE_MAP[activePage];
        if (PageComponent) {
            return <PageComponent token={token} />;
        }
        // Default: show the active page name as a placeholder
        return (
            <div style={{ padding: 24, color: '#555', fontSize: 15 }}>
                {activePage.charAt(0).toUpperCase() + activePage.slice(1)}
            </div>
        );
    }

    return (
        <div className="home">
            <div className="home-header">
                <img src="/logo.png" alt="" />
                <div className="info">
                    {fullname}
                    <img src="/shutdown.png" alt="" onClick={() => logout()} />
                </div>
            </div>
            <div className="home-workspace">
                <div className="home-menus">
                    <ul>
                        {menuList.map((m) => (
                            <li
                                key={m.mid}
                                className={activePage === m.menu.toLowerCase() ? 'active' : ''}
                                onClick={() => setActivePage(m.menu.toLowerCase())}
                            >
                                <img src={imgurl + m.icon} alt="" />
                                {m.menu}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="home-content">
                    {renderContent()}
                </div>
            </div>
            <div className="home-footer">@2500030723@</div>

            <ProgressBar isProgress={isProgress} />
        </div>
    );
};

export default Home;
