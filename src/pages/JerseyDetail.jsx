import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import pb from '../lib/pocketbase';
import { CartContext } from '../context/CartContext';

export default function JerseyDetail() {
  const { id } = useParams(); // Prende l'ID dall'URL
  const [jersey, setJersey] = useState(null);
  const [size, setSize] = useState('M');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const { addItem } = useContext(CartContext);

  useEffect(() => {
    const getJersey = async () => {
      try {
        const record = await pb.collection('jerseys').getOne(id);
        setJersey(record);
      } catch (error) {
        console.error("Errore:", error);
      }
    };
    getJersey();
  }, [id]);

  if (!jersey) return <div>Caricamento...</div>;

  const imageUrl = `http://127.0.0.1:8090/api/files/${jersey.collectionId}/${jersey.id}/${jersey.photo}`;

  return (
    <div className="detail-page">
      <Link to="/" className="back-btn">← Torna al catalogo</Link>
      
      <div className="detail-container">
        <div className="detail-image">
           <img src={imageUrl} alt={jersey.team} />
        </div>
        
        <div className="detail-info">
          <h1>Maglia {jersey.team}</h1>
          <span className="badge">{jersey.season}</span>
          <h2 className="league-title">{jersey.league}</h2>
          <p className="price-large">€{jersey.price}</p>

          <div className="add-controls">
            <div className="size-select">
              <label htmlFor="size">Taglia:</label>
              <select id="size" value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
              </select>
            </div>

            <div className="qty-control" role="group" aria-label="Quantità">
              <button type="button" aria-label="decrementa" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
              <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(Number(e.target.value) || 1)} />
              <button type="button" aria-label="incrementa" onClick={() => setQuantity(q => q + 1)}>+</button>
            </div>
          </div>

          <div className="action-row">
            <button className="buy-btn" disabled={adding} onClick={async () => {
              setAdding(true);
              try {
                await addItem({
                  id: jersey.id,
                  team: jersey.team,
                  price: Number(jersey.price),
                  size,
                  image: imageUrl,
                  quantity,
                });
                setAdded(true);
                setTimeout(() => setAdded(false), 2500);
              } catch (err) {
                console.error(err);
                alert('Errore durante l\'aggiunta al carrello');
              } finally {
                setAdding(false);
              }
            }}>{adding ? 'Aggiungendo...' : 'Aggiungi al Carrello'}</button>

            {added && <span className="added-message" role="status" aria-live="polite">Aggiunto al carrello ✅</span>}
            <Link to="/cart" className="view-cart-link">Vai al carrello</Link>
          </div>
        </div>
      </div>
    </div>
  );
}