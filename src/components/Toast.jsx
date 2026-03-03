// client/src/components/Toast.jsx
import { useEffect } from 'react';

export function Toast({ id, message, onRemove }) {
    useEffect(() => {
        const t = setTimeout(() => onRemove(id), 3000);
        return () => clearTimeout(t);
    }, [id, onRemove]);

    return <div className="toast">{message}</div>;
}

export default Toast;
