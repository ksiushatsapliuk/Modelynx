import { useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandMark, BrandWordmark } from './landing/Brand';
import './Workspace.css';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [leaving, setLeaving] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const handleLogout = async () => {
    if (leaving) return;
    setLeaving(true);
    setLogoutError('');
    try {
      await logout();
      navigate('/');
    } catch {
      setLogoutError('Не вдалося вийти. Спробуйте ще раз.');
    } finally {
      setLeaving(false);
    }
  };

  if (pathname === '/login' || pathname === '/register') return null;
  if (pathname === '/')
    return (
      <nav
        className="landing-nav"
        aria-label="Головна навігація"
        lang="uk"
      >
        <Link
          to="/"
          className="landing-brand"
          aria-label="Modelynx – головна"
        >
          <BrandMark />
          <BrandWordmark />
        </Link>
        <div className="landing-nav-links">
          <a
            href="#possibilities"
            className="nav-explore"
          >
            Можливості <span aria-hidden="true">↗</span>
          </a>
          <a href="#contacts">Контакти</a>
          <span
            className="nav-divider"
            aria-hidden="true"
          />
          <Link to="/login">Увійти</Link>
          <Link
            to="/register"
            className="nav-register"
          >
            Реєстрація <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>
    );

  return (
    <header
      className="work-header"
      lang="uk"
    >
      <Link
        to="/"
        className="work-brand"
        aria-label="Modelynx – головна"
      >
        <BrandMark />
        <BrandWordmark />
      </Link>
      <nav
        className="work-nav"
        aria-label="Навігація робочого простору"
      >
        <NavLink to="/diagrams">Мої діаграми</NavLink>
        <NavLink to="/editor">
          Редактор <span aria-hidden="true">↗</span>
        </NavLink>
        <NavLink to="/instruction">Інструкція</NavLink>
      </nav>
      {user ? (
        <div className="work-account">
          <span
            className="work-avatar"
            role="img"
            aria-label={`Ви увійшли як ${user.email}`}
            title={user.email}
          >
            {user.email.slice(0, 1).toLocaleUpperCase('uk')}
          </span>
          <span
            className="work-email"
            title={user.email}
          >
            {user.email}
          </span>
          <button
            type="button"
            disabled={leaving}
            onClick={handleLogout}
          >
            {leaving ? 'Вихід…' : 'Вийти'}
          </button>
        </div>
      ) : (
        <div className="work-account">
          <Link to="/login">Увійти</Link>
          <Link to="/register">Реєстрація</Link>
        </div>
      )}
      {logoutError && (
        <p
          className="work-logout-error"
          role="alert"
        >
          {logoutError}
        </p>
      )}
    </header>
  );
};
