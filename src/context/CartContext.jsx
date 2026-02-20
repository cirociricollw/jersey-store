import React, { createContext, useState, useEffect } from 'react';
import pb from '../lib/pocketbase';

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [cartId, setCartId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const sessionKey = 'jerseystore_sessionId';

  useEffect(() => {
    const init = async () => {
      try {
        let sid = localStorage.getItem(sessionKey);
        if (!sid) {
          sid = `${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
          localStorage.setItem(sessionKey, sid);
        }
        setSessionId(sid);
        console.log('[Cart] init sessionId=', sid);

        const res = await pb.collection('carts').getList(1, 1, {
          filter: `sessionId = "${sid}"`,
        });

        if (res.items && res.items.length > 0) {
          const cart = res.items[0];
          console.log('[Cart] trovato cart:', cart.id);
          setCartId(cart.id);
          setItems(cart.items || []);
        } else {
          console.log('[Cart] nessun cart trovato, creo uno nuovo');
          const newCart = await pb.collection('carts').create({ sessionId: sid, items: [], total: 0 });
          console.log('[Cart] creato cart:', newCart.id);
          setCartId(newCart.id);
          setItems([]);
        }
      } catch (err) {
        console.error('Errore inizializzazione carrello:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const computeTotal = (arr) => {
    return arr.reduce((s, i) => s + (Number(i.price || 0) * Number(i.quantity || 0)), 0);
  };

  const sync = async (newItems) => {
    setItems(newItems);
    try {
      if (!cartId) {
        // Se non abbiamo ancora cartId, proviamo a crearne uno (fallback)
        const sid = sessionId || localStorage.getItem(sessionKey);
        if (!sid) {
          console.warn('[Cart] nessun sessionId trovato, non sincronizzo su server');
          return;
        }
        try {
          const totalVal = computeTotal(newItems);
          console.log('[Cart] sync -> creando cart sul server con items=', newItems, ' total=', totalVal);
          const newCart = await pb.collection('carts').create({ sessionId: sid, items: newItems, total: totalVal });
          setCartId(newCart.id);
          console.log('[Cart] cart creato in sync:', newCart.id);
          return;
        } catch (err) {
          console.error('[Cart] errore creazione cart in sync:', err);
          return;
        }
      }

      const totalVal = computeTotal(newItems);
      console.log('[Cart] sync -> aggiornando cart', cartId, ' total=', totalVal);
      await pb.collection('carts').update(cartId, { items: newItems, total: totalVal });
    } catch (err) {
      console.error('Errore sincronizzazione carrello:', err);
    }
  };

  const addItem = async (item) => {
    console.log('[Cart] addItem called', item);
    const newItems = [...items];
    const idx = newItems.findIndex(i => i.id === item.id && i.size === item.size);
    if (idx >= 0) {
      newItems[idx].quantity = (newItems[idx].quantity || 1) + (item.quantity || 1);
    } else {
      newItems.push({ ...item, quantity: item.quantity || 1 });
    }
    await sync(newItems);
  };

  const removeItem = async (itemId, size) => {
    console.log('[Cart] removeItem', itemId, size);
    const newItems = items.filter(i => !(i.id === itemId && i.size === size));
    await sync(newItems);
  };

  const updateQuantity = async (itemId, size, quantity) => {
    console.log('[Cart] updateQuantity', itemId, size, quantity);
    const newItems = items.map(i => (i.id === itemId && i.size === size) ? { ...i, quantity } : i);
    await sync(newItems);
  };

  const clearCart = async () => {
    await sync([]);
  };

  const total = computeTotal(items);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQuantity, clearCart, total, loading }}>
      {children}
    </CartContext.Provider>
  );
}

export default CartContext;
