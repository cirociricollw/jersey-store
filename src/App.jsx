import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useContext } from 'react';
import Home from './pages/Home';
import JerseyDetail from './pages/JerseyDetail';
import Cart from './pages/Cart';
import './App.css'; // Useremo un CSS semplice
import { CartProvider, CartContext } from './context/CartContext';

function InnerApp() {
  const { items } = useContext(CartContext);
  const count = items.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <BrowserRouter>
      <div className="container">
        <header>
          <h1>⚽ JerseyStore</h1>
          <nav style={{ marginTop: 8 }}>
            <Link to="/cart">Carrello ({count})</Link>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jersey/:id" element={<JerseyDetail />} />
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function App() {
  return (
    <CartProvider>
      <InnerApp />
    </CartProvider>
  );
}

export default App;