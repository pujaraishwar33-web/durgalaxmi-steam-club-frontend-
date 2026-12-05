/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import AdminApp from './admin/AdminApp';
import About from './pages/About';
import Contact from './pages/Contact';
import EventDetails from './pages/EventDetails';
import Events from './pages/Events';
import Gallery from './pages/Gallery';
import Home from './pages/Home';
import News from './pages/News';
import NewsDetails from './pages/NewsDetails';
import NotFound from './pages/NotFound';
import Projects from './pages/Projects';
import Team from './pages/Team';

function ApplicationRoutes() {
  const location = useLocation();

  // The admin workspace intentionally bypasses the public Navbar and Footer.
  if (location.pathname.startsWith('/admin')) {
    return <AdminApp />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsDetails />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/team" element={<Team />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/durgalaxmi-steam-club-frontend-">
      <ApplicationRoutes />
    </BrowserRouter>
  );
}
