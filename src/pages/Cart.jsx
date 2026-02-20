import { useContext } from 'react';
import { Link } from 'react-router-dom';
import CartContext from '../context/CartContext';

export default function Cart() {
  const { items, removeItem, updateQuantity, total, clearCart, loading } = useContext(CartContext);

  if (loading) return <div>Caricamento...</div>;

  return (
    <div className="cart-page">
      <Link to="/" className="back-btn">← Torna al catalogo</Link>
      <h1>Carrello</h1>

      {items.length === 0 ? (
        <p>Il carrello è vuoto.</p>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={`${item.id}-${item.size}`} className="cart-item">
                <img src={item.image} alt={item.team} style={{ width: 120, marginRight: 16 }} />
                <div>
                  <h3>{item.team}</h3>
                  <p>Taglia: {item.size}</p>
                  <p>Prezzo: €{item.price}</p>
                  <div className="qty">
                    <button onClick={() => updateQuantity(item.id, item.size, Math.max(1, (item.quantity || 1) - 1))}>−</button>
                    <span style={{ margin: '0 8px' }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.size, (item.quantity || 1) + 1)}>+</button>
                  </div>
                  <button className="remove-btn" onClick={() => removeItem(item.id, item.size)}>Rimuovi</button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <p>Totale: €{total.toFixed(2)}</p>
            <button className="checkout-btn" onClick={() => alert('Funzionalità di checkout non implementata')}>Procedi al pagamento</button>
            <button onClick={() => clearCart()}>Svuota carrello</button>
          </div>
        </>
      )}
    </div>
  );
}
