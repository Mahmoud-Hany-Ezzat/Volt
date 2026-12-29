import { createBrowserRouter } from 'react-router'
import { LocaleRedirect, StoreLayout } from '@/layouts/StoreLayout'
import { Cart } from '@/pages/Cart'
import { loadCart } from '@/pages/cartQuery'
import { Category } from '@/pages/Category'
import { loadCategory } from '@/pages/categoryQuery'
import { Checkout } from '@/pages/Checkout'
import { Compare } from '@/pages/Compare'
import { loadCompare } from '@/pages/compareQuery'
import { Help } from '@/pages/Help'
import { Home } from '@/pages/Home'
import { LoadError, PageSkeleton } from '@/pages/PageStates'
import { Product } from '@/pages/Product'
import { loadProduct } from '@/pages/productQuery'
import { Search } from '@/pages/Search'
import { loadSearch } from '@/pages/searchQuery'
import { NotFound } from '@/pages/NotFound'
import { Wishlist } from '@/pages/Wishlist'
import { loadWishlist } from '@/pages/wishlistQuery'

export const router = createBrowserRouter([
  { path: '/', element: <LocaleRedirect /> },
  {
    path: '/:lang',
    element: <StoreLayout />,
    children: [
      { index: true, element: <Home /> },
      {
        path: 'search',
        loader: loadSearch,
        element: <Search />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'c/:category',
        loader: loadCategory,
        element: <Category />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'p/:slug',
        loader: loadProduct,
        element: <Product />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'compare',
        loader: loadCompare,
        element: <Compare />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'cart',
        loader: loadCart,
        element: <Cart />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'checkout',
        loader: loadCart,
        element: <Checkout />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      {
        path: 'wishlist',
        loader: loadWishlist,
        element: <Wishlist />,
        errorElement: <LoadError />,
        hydrateFallbackElement: <PageSkeleton />,
      },
      { path: 'help', element: <Help /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
