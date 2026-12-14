import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import About from './pages/About.jsx'
import Account from './pages/Account.jsx'
import Cart from './pages/Cart.jsx'
import Catalog from './pages/Catalog.jsx'
import Category from './pages/Category.jsx'
import Contacts from './pages/Contacts.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Order from './pages/Order.jsx'
import Product from './pages/Product.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="category/family" element={<Category />} />
        <Route path="product/:id" element={<Product />} />
        <Route path="order" element={<Order />} />
        <Route path="cart" element={<Cart />} />
        <Route path="account" element={<Account />} />
        <Route path="about" element={<About />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
