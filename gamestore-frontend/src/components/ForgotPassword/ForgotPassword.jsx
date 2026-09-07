import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../../api/recovery.api';
import { useAlert } from '../../context/AlertContext';
import AlertBanner from '../Alert/AlertBanner';
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const { success: notifySuccess, error: notifyError } = useAlert();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const data = await requestPasswordReset(email);
      const successMsg = data.message || "Se ha enviado un enlace de recuperación a tu correo.";
      setMessage({ type: 'success', text: successMsg });
      notifySuccess(successMsg, "Correo Enviado");
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Ocurrió un error al enviar el correo.";
      setMessage({ type: 'error', text: errorMsg });
      notifyError(errorMsg, "Error de Recuperación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-page-container'>
      <div className='auth-card glass-panel'>
        <h2 className='auth-title'>Recuperar Contraseña</h2>
        <p className='auth-subtitle'>Ingresa tu correo para recibir instrucciones de restablecimiento</p>

        {message && (
          <AlertBanner
            type={message.type}
            title={message.type === 'success' ? 'Enlace Enviado' : 'Error'}
            message={message.text}
            onClose={() => setMessage(null)}
          />
        )}

        <form onSubmit={handleSubmit} className='auth-form'>
          <div className='form-group'>
            <label className='form-label'>Correo Electrónico</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="tu@email.com"
              required 
            />
          </div>

          <button type="submit" disabled={loading} className='auth-btn'>
            {loading ? 'Enviando enlace...' : 'Enviar Enlace de Recuperación'}
          </button>
        </form>

        <div className='auth-footer'>
          <Link to="/login">Volver a Iniciar Sesión</Link>
        </div>
      </div>
    </div>
  );
}