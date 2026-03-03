// client/src/context/CartContext.jsx

import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_ITEM': {
            const existing = state.items.find(i => i.name === action.payload.name);
            const items = existing
                ? state.items.map(i =>
                    i.name === action.payload.name ? { ...i, qty: i.qty + 1 } : i
                )
                : [...state.items, { ...action.payload, qty: 1 }];
            return { ...state, items };
        }
        case 'REMOVE_ITEM': {
            const items = state.items.filter(i => i.name !== action.payload);
            return { ...state, items };
        }
        case 'CHANGE_QTY': {
            const items = state.items
                .map(i => i.name === action.payload.name ? { ...i, qty: action.payload.qty } : i)
                .filter(i => i.qty > 0);
            return { ...state, items };
        }
        case 'CLEAR_CART':
            return { ...state, items: [] };
        case 'SET_CART':
            return { ...state, items: action.payload };
        default:
            return state;
    }
};

const initialState = { items: [] };

export function CartProvider({ children }) {
    const [state, dispatch] = useReducer(cartReducer, initialState, (init) => {
        try {
            const saved = localStorage.getItem('splashbar_cart');
            return saved ? { items: JSON.parse(saved) } : init;
        } catch {
            return init;
        }
    });

    useEffect(() => {
        localStorage.setItem('splashbar_cart', JSON.stringify(state.items));
    }, [state.items]);

    const total = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const count = state.items.reduce((sum, i) => sum + i.qty, 0);

    const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: item });
    const removeItem = (name) => dispatch({ type: 'REMOVE_ITEM', payload: name });
    const changeQty = (name, qty) => dispatch({ type: 'CHANGE_QTY', payload: { name, qty } });
    const clearCart = () => dispatch({ type: 'CLEAR_CART' });

    return (
        <CartContext.Provider value={{ items: state.items, total, count, addItem, removeItem, changeQty, clearCart }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
