// client/src/components/Toast.jsx — Typed toasts: success, error, info
import { useEffect, useState } from 'react';

const ICONS = { success: '✓', error: '✕', info: 'ℹ' };

export default function Toast({ id, message, type = 'success', onRemove }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const show = setTimeout(() => setVisible(true), 10);
        const hide = setTimeout(() => {
            setVisible(false);
            setTimeout(() => onRemove(id), 400);
        }, 3500);
        return () => { clearTimeout(show); clearTimeout(hide); };
    }, [id, onRemove]);

    return (
        <div className={`toast toast--${type}${visible ? ' toast--visible' : ''}`} role="alert">
            <span className="toast__icon">{ICONS[type] || ICONS.success}</span>
            <span className="toast__msg">{message}</span>
            <button className="toast__close" onClick={() => { setVisible(false); setTimeout(() => onRemove(id), 400); }} aria-label="Dismiss">✕</button>
        </div>
    );
}
