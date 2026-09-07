import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { resetPassword } from '../../api/recovery.api';
import { useAlert } from '../../context/AlertContext';
import AlertBanner from '../../components/Alert/AlertBanner';
import "./ResetPassword.css";

export default function ResetPassword() {
  const { id, token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { success: notifySuccess, error: notifyError } = useAlert();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      const mismatchMsg = 'Las contraseñas no coinciden.';
      setMessage({ type: 'error', text: mismatchMsg });
      return notifyError(mismatchMsg, "Contraseñas no coinciden");
    }

    if (password.length < 6) {
      const lengthMsg = 'La contraseña debe tener al menos 6 caracteres.';
      setMessage({ type: 'error', text: lengthMsg });
      return notifyError(lengthMsg, "Contraseña muy corta");
    }

    setLoading(true);
    setMessage(null);

    try {
      const cleanToken = decodeURIComponent(token);
      const data = await resetPassword(id, cleanToken, password);
      const successMsg = data.message || "Tu contraseña ha sido actualizada con éxito.";
      setMessage({ type: 'success', text: successMsg });
      notifySuccess(successMsg, "¡Contraseña Actualizada!");
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      const errorMsg = err.response?.data?.message || "El enlace ha expirado o no es válido.";
      setMessage({ type: 'error', text: errorMsg });
      notifyError(errorMsg, "Error de Restablecimiento");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='auth-page-container'>
      <div className='auth-card glass-panel'>
        <h2 className='auth-title'>Nueva Contraseña</h2>
        <p className='auth-subtitle'>Ingresa tu nueva contraseña para acceder a tu cuenta</p>

        {message && (
          <AlertBanner
            type={message.type}
            title={message.type === 'success' ? 'Éxito' : 'Atención'}
            message={message.text}
            onClose={() => setMessage(null)}
          />
        )}

        <form onSubmit={handleSubmit} className='auth-form'>
          <div className='form-group'>
            <label className='form-label'>Nueva Contraseña</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
              minLength={6}
              required 
            />
          </div>

          <div className='form-group'>
            <label className='form-label'>Confirmar Nueva Contraseña</label>
            <input 
              type="password" 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              placeholder="••••••••"
              minLength={6}
              required 
            />
          </div>

          <button type="submit" disabled={loading} className='auth-btn'>
            {loading ? 'Actualizando...' : 'Cambiar Contraseña'}
          </button>
        </form>

        <div className='auth-footer'>
          <Link to="/login">Volver al inicio de sesión</Link>
        </div>
      </div>
    </div>
  );
}