import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { ExploreEventsPage } from './pages/ExploreEventsPage';
import { MyRegistrationsPage } from './pages/MyRegistrationsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
          <Navbar />
          <Routes>
            <Route path="/" element={<ExploreEventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailsPage />} />
            <Route path="/registrations" element={<MyRegistrationsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
