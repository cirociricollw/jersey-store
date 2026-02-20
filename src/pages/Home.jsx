import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import pb, { getFileUrl } from '../lib/pocketbase';

export default function Home() {
  const [jerseys, setJerseys] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeague, setSelectedLeague] = useState('');

  // Funzione per caricare le maglie
  const fetchJerseys = async () => {
    try {
      // Costruiamo il filtro per PocketBase
      // Sintassi filtro: team ~ 'milan' && league = 'Serie A'
      let filter = '';
      const filters = [];
      
      if (searchTerm) filters.push(`team ~ "${searchTerm}"`);
      if (selectedLeague) filters.push(`league = "${selectedLeague}"`);
      
      if (filters.length > 0) filter = filters.join(' && ');

      const records = await pb.collection('jerseys').getList(1, 50, {
        filter: filter,
        sort: '-created', // Le più recenti prima
      });
      setJerseys(records.items);
    } catch (error) {
      console.error("Errore nel caricamento:", error);
    }
  };

  // Ricarica quando cambiano i filtri
  useEffect(() => {
    fetchJerseys();
  }, [searchTerm, selectedLeague]);

  // Helper per ottenere l'URL dell'immagine da PocketBase (usa getFileUrl)
  const getImageUrl = (item) => getFileUrl(item, 'photo');

  return (
    <div className="home-page">
      {/* Sezione Filtri */}
      <div className="filters">
        <input 
          type="text" 
          placeholder="Cerca squadra (es. Milan)..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        
        <select 
          value={selectedLeague} 
          onChange={(e) => setSelectedLeague(e.target.value)}
          className="league-select"
        >
          <option value="">Tutti i campionati</option>
          <option value="Serie A">Serie A</option>
          <option value="Premier League">Premier League</option>
          <option value="La Liga">La Liga</option>
          {/* Aggiungi qui altri campionati presenti nel tuo DB */}
        </select>
      </div>

      {/* Griglia Prodotti */}
      <div className="grid">
        {jerseys.map((jersey) => (
          <Link to={`/jersey/${jersey.id}`} key={jersey.id} className="card">
            <div className="card-image">
              <img src={getImageUrl(jersey)} alt={jersey.team} />
            </div>
            <div className="card-info">
              <h3>{jersey.team}</h3>
              <p className="league-tag">{jersey.league}</p>
              <p className="price">€{jersey.price}</p>
            </div>
          </Link>
        ))}
      </div>
      
      {jerseys.length === 0 && <p>Nessuna maglia trovata.</p>}
    </div>
  );
}