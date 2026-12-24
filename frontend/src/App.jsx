import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import { Loader } from './components/Feedback';

// Each page is its own chunk, so visitors only download what they open
const LandingPage = lazy(() => import('./pages/Landing'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const Marketplace = lazy(() => import('./pages/MarketPlace'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const BuyerOrders = lazy(() => import('./pages/BuyerOrders'));
const Stories = lazy(() => import('./pages/Stories'));
const ArtisanProfile = lazy(() => import('./pages/ArtisanProfile'));
const Profile = lazy(() => import('./pages/Profile'));
const ArtisanDashboard = lazy(() => import('./pages/ArtisanDashboard'));
const AddProduct = lazy(() => import('./pages/AddProduct'));
const EditProduct = lazy(() => import('./pages/EditProduct'));
const ArtisanOrders = lazy(() => import('./pages/ArtisanOrders'));
const NotFound = lazy(() => import('./pages/NotFound'));

const App = () => (
  <ErrorBoundary>
    <ScrollToTop />
    <Suspense fallback={<div className="min-h-screen bg-ink"><Loader tone="dark" /></div>}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route element={<Layout />}>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/artisans/:id" element={<ArtisanProfile />} />
          <Route path="/cart" element={<Cart />} />

          {/* Any signed-in user */}
          <Route element={<ProtectedRoute />}>
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/orders" element={<BuyerOrders />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Artisans only */}
          <Route element={<ProtectedRoute allowedRoles={['artisan']} />}>
            <Route path="/artisan/dashboard" element={<ArtisanDashboard />} />
            <Route path="/artisan/orders" element={<ArtisanOrders />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/products/:id/edit" element={<EditProduct />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  </ErrorBoundary>
);

export default App;
