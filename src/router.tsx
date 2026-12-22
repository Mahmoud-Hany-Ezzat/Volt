import { createBrowserRouter } from 'react-router'
import { LocaleRedirect, StoreLayout } from '@/layouts/StoreLayout'
import { Category, CategoryError, CategorySkeleton } from '@/pages/Category'
import { loadCategory } from '@/pages/categoryQuery'
import { Home } from '@/pages/Home'
import { NotFound, Stub } from '@/pages/Stub'

export const router = createBrowserRouter([
  { path: '/', element: <LocaleRedirect /> },
  {
    path: '/:lang',
    element: <StoreLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'search', element: <Stub /> },
      {
        path: 'c/:category',
        loader: loadCategory,
        element: <Category />,
        errorElement: <CategoryError />,
        hydrateFallbackElement: <CategorySkeleton />,
      },
      { path: 'p/:slug', element: <Stub /> },
      { path: 'compare', element: <Stub /> },
      { path: 'cart', element: <Stub /> },
      { path: 'wishlist', element: <Stub /> },
      { path: 'help', element: <Stub /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
