/**
 * Página informativa de Política de Privacidad (`PrivacyPolicy`).
 * Presenta las condiciones sobre recopilación, uso y eliminación de datos personales,
 * incluyendo el proceso de desvinculación de cuentas de Google requerido por OAuth.
 */
import { 
    IoShieldCheckmarkOutline, 
    IoPersonOutline, 
    IoLockClosedOutline, 
    IoTrashOutline, 
    IoDocumentTextOutline,
    IoMailOutline
} from "react-icons/io5";
import "./PrivacyPolicy.css";

/**
 * Componente estático que renderiza el documento legal de privacidad de GameStore.
 */
const PrivacyPolicy = () => {
    return (
        <div className="privacy-page-container">
            <div className="privacy-content-card">
                {/* Encabezado del documento legal */}
                <header className="privacy-header">
                    <div className="privacy-badge">
                        <IoShieldCheckmarkOutline /> Transparencia & Privacidad
                    </div>
                    <h1 className="privacy-title">Política de Privacidad</h1>
                    <p className="privacy-last-update">Última actualización: Septiembre de 2026</p>
                </header>

                <section className="privacy-section">
                    <h2 className="privacy-section-title">
                        <IoDocumentTextOutline className="privacy-section-icon" /> 1. Información General
                    </h2>
                    <p>
                        En <strong>GameStore</strong> nos tomamos muy en serio la privacidad de nuestros usuarios. Esta política describe qué información personal recopilamos, cómo la utilizamos y cómo la protegemos cuando utilizas nuestros servicios, compras licencias de videojuegos o accedes mediante proveedores de inicio de sesión social.
                    </p>
                </section>

                <section className="privacy-section">
                    <h2 className="privacy-section-title">
                        <IoPersonOutline className="privacy-section-icon" /> 2. Datos que Recopilamos
                    </h2>
                    <p>Recopilamos la información estrictamente necesaria para brindarte acceso seguro a tu cuenta y gestionar tus compras:</p>
                    <ul className="privacy-list">
                        <li>
                            <strong>Registro Local:</strong> Nombre de usuario, dirección de correo electrónico y contraseña encriptada (mediante algoritmos hash seguros).
                        </li>
                        <li>
                            <strong>Inicio de sesión con Google:</strong> Si decides iniciar sesión o registrarte con Google, recibimos tu nombre público, dirección de correo electrónico, identificador único de Google y foto de perfil para configurar tu cuenta. No tenemos acceso a tus contraseñas de Google ni a otros datos privados.
                        </li>
                        <li>
                            <strong>Historial de Compras:</strong> Registro de juegos adquiridos, fechas de transacción y códigos de licencias digitales asignados a tu cuenta.
                        </li>
                    </ul>
                </section>

                <section className="privacy-section">
                    <h2 className="privacy-section-title">
                        <IoLockClosedOutline className="privacy-section-icon" /> 3. Uso de la Información
                    </h2>
                    <p>Utilizamos tus datos exclusivamente para los siguientes propósitos:</p>
                    <ul className="privacy-list">
                        <li>Autenticar tu identidad y mantener segura tu sesión en GameStore.</li>
                        <li>Permitirte comprar, almacenar y canjear tus claves de activación de videojuegos.</li>
                        <li>Enviarte confirmaciones de compra, facturas digitales y notificaciones de restablecimiento de contraseña.</li>
                        <li>Garantizar la prevención de fraudes y la seguridad en la plataforma.</li>
                    </ul>
                    <div className="privacy-highlight-box">
                        <div className="privacy-highlight-title">
                            <IoShieldCheckmarkOutline /> Compromiso de No Venta de Datos
                        </div>
                        <p>
                            GameStore <strong>no vende, no alquila ni comercializa</strong> tu información personal o de contacto con terceros ni agencias de publicidad bajo ninguna circunstancia.
                        </p>
                    </div>
                </section>

                <section className="privacy-section">
                    <h2 className="privacy-section-title">
                        <IoTrashOutline className="privacy-section-icon" /> 4. Instrucciones para la Eliminación de Datos y Desvinculación de Google
                    </h2>
                    <p>
                        De conformidad con las directrices de privacidad de <strong>Google</strong> y normativas vigentes, los usuarios tienen derecho a solicitar en cualquier momento la eliminación completa de su cuenta y de todos los datos asociados.
                    </p>
                    <p>
                        Si deseas desvincular tu cuenta de Google y eliminar tus datos de GameStore, puedes seguir cualquiera de estos métodos:
                    </p>
                    <ul className="privacy-list">
                        <li>
                            <strong>Desde Google:</strong> Ve a tu cuenta de Google &gt; <em>Seguridad</em> &gt; <em>Tus conexiones con apps y servicios de terceros</em> &gt; <strong>GameStore</strong> y haz clic en <em>Quitar acceso</em>.
                        </li>
                        <li>
                            <strong>Solicitud directa por correo:</strong> Puedes enviar un correo a <a href="mailto:soporte@gamestore.com">soporte@gamestore.com</a> solicitando la eliminación definitiva de tu perfil, historial y datos personales, indicando el correo con el que te registraste. Procesaremos la eliminación en un plazo menor a 48 horas hábiles.
                        </li>
                    </ul>
                </section>

                <section className="privacy-section">
                    <h2 className="privacy-section-title">
                        <IoMailOutline className="privacy-section-icon" /> 5. Contacto
                    </h2>
                    <p>
                        Si tienes cualquier duda respecto a nuestras políticas, el tratamiento de tus datos personales o el funcionamiento de la plataforma, puedes ponerte en contacto con nosotros:
                    </p>
                    <div className="privacy-contact-card">
                        <p><strong>Responsable:</strong> Equipo de Desarrollo GameStore</p>
                        <p><strong>Correo electrónico de soporte:</strong> <a href="mailto:soporte@gamestore.com">soporte@gamestore.com</a></p>
                        <p><strong>Plataforma Web:</strong> GameStore Digital Gaming</p>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
