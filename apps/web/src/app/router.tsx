import { lazy, Suspense } from 'react'
import { createBrowserRouter, Link } from 'react-router-dom'
import { LandingPage } from '@/routes/landing/LandingPage'
import { NotFoundPage } from '@/routes/not-found/NotFoundPage'
import { AppShell } from './AppShell'
import { AuthGuard } from './AuthGuard'

// Routes and the Three engine are separate progressive imports; neither blocks the shell.
const EditorPage = lazy(() =>
  import('@/routes/editor/EditorPage').then((m) => ({ default: m.EditorPage })),
)
const LoginPage = lazy(() =>
  import('@/routes/login/LoginPage').then((m) => ({ default: m.LoginPage })),
)
const LibraryPage = lazy(() =>
  import('@/routes/library/LibraryPage').then((m) => ({ default: m.LibraryPage })),
)
const ProjectsPage = lazy(() =>
  import('@/routes/projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
)
const SharedPage = lazy(() =>
  import('@/routes/shared/SharedPage').then((m) => ({ default: m.SharedPage })),
)

function RouteFallback() {
  return (
    <div className="nx-route-loading" role="status" aria-busy="true">
      Abriendo el espacio…
    </div>
  )
}

function RouteError() {
  return (
    <section className="nx-page nx-not-found" aria-labelledby="route-error-title">
      <h1 id="route-error-title">No pudimos abrir este espacio.</h1>
      <p>
        El archivo de la página no está disponible o se produjo un error. Puedes volver al inicio
        sin recargar.
      </p>
      <Link className="nx-button" to="/">
        Volver al inicio
      </Link>
      <p className="nx-muted">
        Recargar puede resolver una actualización pendiente. Los cambios guardados en el navegador
        se restaurarán automáticamente al volver al laboratorio.
      </p>
      <button type="button" className="nx-button" onClick={() => window.location.reload()}>
        Recargar la aplicación
      </button>
    </section>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: (
      <div className="nexo-app">
        <RouteError />
      </div>
    ),
    children: [
      { index: true, element: <LandingPage />, errorElement: <RouteError /> },
      {
        path: 'login',
        errorElement: <RouteError />,
        element: (
          <Suspense fallback={<RouteFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'registro',
        errorElement: <RouteError />,
        element: (
          <Suspense fallback={<RouteFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'editor',
        errorElement: <RouteError />,
        element: (
          <AuthGuard>
            <Suspense fallback={<RouteFallback />}>
              <EditorPage />
            </Suspense>
          </AuthGuard>
        ),
      },
      {
        path: 'lab/*',
        errorElement: <RouteError />,
        element: (
          <AuthGuard>
            <Suspense fallback={<RouteFallback />}>
              <EditorPage />
            </Suspense>
          </AuthGuard>
        ),
      },
      {
        path: 'biblioteca',
        errorElement: <RouteError />,
        element: (
          <Suspense fallback={<RouteFallback />}>
            <LibraryPage />
          </Suspense>
        ),
      },
      {
        path: 'proyectos',
        errorElement: <RouteError />,
        element: (
          <AuthGuard>
            <Suspense fallback={<RouteFallback />}>
              <ProjectsPage />
            </Suspense>
          </AuthGuard>
        ),
      },
      {
        path: 'compartido/:id',
        errorElement: <RouteError />,
        element: (
          <Suspense fallback={<RouteFallback />}>
            <SharedPage />
          </Suspense>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
