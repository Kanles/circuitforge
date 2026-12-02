import { Link, NavLink } from 'react-router-dom'

export function NexoHeader() {
  return (
    <header className="nx-header">
      <div className="nx-header-inner">
        <Link className="nx-brand" to="/" aria-label="CircuitForge, inicio">
          CircuitForge
          <svg
            className="nx-brand-mark"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M4 20 20 4M4 4h16v16" />
          </svg>
        </Link>
        <nav className="nx-nav" aria-label="Navegación principal">
          <NavLink className="nx-nav-link" to="/" end>
            Inicio
          </NavLink>
          <NavLink className="nx-nav-link" to="/biblioteca">
            Biblioteca
          </NavLink>
          <NavLink className="nx-nav-link" to="/lecciones">
            Lecciones
          </NavLink>
          <Link className="nx-nav-link" to="/#planes">
            Planes
          </Link>
          <NavLink className="nx-nav-link" to="/proyectos">
            Proyectos
          </NavLink>
          <details className="nx-glossary">
            <summary>Glosario</summary>
            <dl>
              <div>
                <dt>ERC</dt>
                <dd>Revisión automática de conexiones y límites eléctricos.</dd>
              </div>
              <div>
                <dt>SPICE</dt>
                <dd>Formato para describir y analizar circuitos electrónicos.</dd>
              </div>
              <div>
                <dt>GPIO</dt>
                <dd>Pin digital de entrada o salida de una placa.</dd>
              </div>
              <div>
                <dt>PWM</dt>
                <dd>Control de potencia por pulsos rápidos de encendido y apagado.</dd>
              </div>
              <div>
                <dt>SPDT</dt>
                <dd>Interruptor de un común que selecciona entre dos contactos.</dd>
              </div>
              <div>
                <dt>PBR</dt>
                <dd>Material 3D que representa cómo responde una superficie a la luz.</dd>
              </div>
              <div>
                <dt>MNA</dt>
                <dd>Método numérico que calcula tensiones y corrientes del circuito.</dd>
              </div>
            </dl>
          </details>
        </nav>
        <Link className="nx-button nx-button-primary nx-header-action" to="/editor">
          Abrir laboratorio
        </Link>
      </div>
    </header>
  )
}
