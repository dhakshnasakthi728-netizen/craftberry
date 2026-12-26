import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { Layout } from './components/layout/Layout';
import { CustomerRoute, OwnerRoute } from './components/layout/ProtectedRoute';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Categories from './pages/Categories';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import TrackOrder from './pages/TrackOrder';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import OrderHistory from './pages/OrderHistory';
import OwnerLogin from './pages/OwnerLogin';
import NotFound from './pages/NotFound';
import Dashboard from './admin/Dashboard';
import ManageOrders from './admin/ManageOrders';
import ManageProducts from './admin/ManageProducts';
import ManageCustomers from './admin/ManageCustomers';
import Reports from './admin/Reports';
import Settings from './admin/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/products" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetails />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<CustomerRoute><Checkout /></CustomerRoute>} />
          <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
          <Route path="/track" element={<TrackOrder />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<CustomerRoute><Profile /></CustomerRoute>} />
          <Route path="/orders" element={<CustomerRoute><OrderHistory /></CustomerRoute>} />
          <Route path="/owner/login" element={<OwnerLogin />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Protected owner dashboard sections (each a separate route) */}
        <Route path="/owner" element={<OwnerRoute><Dashboard /></OwnerRoute>} />
        <Route path="/owner/orders" element={<OwnerRoute><ManageOrders /></OwnerRoute>} />
        <Route path="/owner/products" element={<OwnerRoute><ManageProducts /></OwnerRoute>} />
        <Route path="/owner/customers" element={<OwnerRoute><ManageCustomers /></OwnerRoute>} />
        <Route path="/owner/reports" element={<OwnerRoute><Reports /></OwnerRoute>} />
        <Route path="/owner/settings" element={<OwnerRoute><Settings /></OwnerRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
