import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resetPassword } from '../../api/recovery.api'; // Ajusta la ruta

import "./ResetPassword.css"

export default function ResetPassword() {
  const { id, token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setMessage({ type: 'error', text: 'Las contraseñas no coinciden.' });
    }

    setLoading(true);
    setMessage('');

    try {
      const cleanToken = decodeURIComponent(token);
      // Llamada directa pasando los tres parámetros requeridos
      const data = await resetPassword(id, cleanToken, password);
      setMessage({ type: 'success', text: data.message });
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || "El enlace ha expirado o no es válido." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='Reset-Container'>
      <h2>Nueva Contraseña</h2>
      <form onSubmit={handleSubmit}>
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          placeholder="Nueva Contraseña"
          required 
        />
        <input 
          type="password" 
          value={confirmPassword} 
          onChange={(e) => setConfirmPassword(e.target.value)} 
          placeholder="Confirmar Contraseña"
          required 
        />
        <button type="submit" disabled={loading} className='Button-actualizar'>
          {loading ? 'Actualizando...' : 'Cambiar Contraseña'}
        </button>
      </form>
      {message && <p style={{ color: message.type === 'success' ? 'green' : 'red' }}>{message.text}</p>}
    </div>
  );
}