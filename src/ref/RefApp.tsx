import { createBrowserRouter, Outlet } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Proxy } from '@/ref/proxy';
import { pageRoutes } from '@/ref/routes';
import './fonts.css';
import '@/ref/app/globals.css';

/**
 * The reference app (D:\trifid\trifid_reference\Admin) in the browser. Stands in for its app/layout.tsx (the root
 * layout: <html class="h-full antialiased"> and <body class="min-h-full flex flex-col">, set in index.html) and for
 * Next's router: every page under src/ref/app at its own URL (routes.tsx), behind the reference's middleware (proxy).
 */
function RootLayout() {
  return (
    <Proxy>
      <Outlet />
    </Proxy>
  );
}

/** Next's built-in "not found" page. */
function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center" style={{ minHeight: '100vh' }}>
      <div className="flex items-center">
        <h1 className="mr-5 border-r border-black/30 pr-6 text-2xl font-medium leading-[49px]">404</h1>
        <h2 className="text-sm font-normal leading-[49px]">This page could not be found.</h2>
      </div>
    </div>
  );
}

const router = createBrowserRouter([
  { element: <RootLayout />, children: [...pageRoutes, { path: '*', element: <NotFound /> }] },
]);

export function RefApp() {
  return <RouterProvider router={router} />;
}
