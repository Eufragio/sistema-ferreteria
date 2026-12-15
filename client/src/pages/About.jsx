import { Link } from 'react-router-dom';
import { ArrowLeft, Linkedin, Globe, Mail, MessageCircle } from 'lucide-react';

const APP = 'Sistema Ferretería';
const enlaces = {
    linkedin: 'https://www.linkedin.com/in/marco-eufragio',
    portfolio: 'https://eufragio.github.io',
    email: `mailto:eufragio.marco@gmail.com?subject=${encodeURIComponent(`${APP} — Soporte`)}&body=${encodeURIComponent(`Hola Marco,\n\nTe escribo por el ${APP}:\n\n`)}`,
    whatsapp: `https://wa.me/50432456344?text=${encodeURIComponent(`Hola Marco, te escribo por el ${APP}: `)}`,
};

const boton = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, textDecoration: 'none' };

export default function About() {
    return (
        <div className="login-wrapper">
            <div className="login-card">
                <Link to="/login" className="btn btn-secondary" style={{ ...boton, width: 'fit-content', marginBottom: 16 }}>
                    <ArrowLeft size={15} /> Volver
                </Link>

                <div className="login-logo">
                    <h1>Acerca de</h1>
                    <p>Quién creó esta app y cómo pedir ayuda</p>
                </div>

                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <div style={{ fontSize: 12, letterSpacing: 1, color: 'var(--text-muted)' }}>HECHO POR</div>
                    <div style={{ fontSize: 20, fontWeight: 800 }}>Marco Eufragio</div>
                    <div style={{ color: 'var(--text-secondary)' }}>Desarrollador</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
                    <a className="btn btn-secondary" style={boton} href={enlaces.linkedin} target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a>
                    <a className="btn btn-secondary" style={boton} href={enlaces.portfolio} target="_blank" rel="noreferrer"><Globe size={15} /> Portafolio</a>
                </div>

                <div style={{ fontWeight: 700, marginBottom: 6 }}>Soporte</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 12 }}>
                    ¿Encontraste un error, algo no funciona o tenés una idea para mejorar la app? Escribime directo.
                    Toda sugerencia es bienvenida.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <a className="btn btn-primary" style={boton} href={enlaces.email}><Mail size={15} /> Email</a>
                    <a className="btn btn-primary" style={boton} href={enlaces.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
                </div>
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, marginTop: 14 }}>Respondo lo más rápido que puedo.</p>
            </div>
        </div>
    );
}
