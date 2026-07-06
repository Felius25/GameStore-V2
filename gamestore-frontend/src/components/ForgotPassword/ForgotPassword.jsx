import { useState } from 'react';
import { requestPasswordReset } from '../../api/recovery.api'; // Ajusta la ruta

import "./ForgotPassword.css"

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      // Llamada directa a tu API modular
      const data = await requestPasswordReset(email);
      setMessage({ type: 'success', text: data.message });
    } catch (err) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || "Ocurrió un error al enviar el correo." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='Forgot-container'>
      <h2>Recuperar Contraseña</h2>
      <form onSubmit={handleSubmit}>
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          placeholder="Correo Electrónico"
          required 
          style={{ width: '100%', padding: '8px', marginBottom: '15px' }}
        />
        <button type="submit" disabled={loading} className='Button-enviar'>
          {loading ? 'Enviando...' : 'Enviar Enlace'}
        </button>
      </form>
      {message && <p style={{ color: message.type === 'success' ? 'green' : 'red' }}>{message.text}</p>}
    </div>
  );
}