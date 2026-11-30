import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { DiscoverPage } from '../features/discover/pages/DiscoverPage';
import { HomePage } from '../features/home/HomePage';

export function AppRouter() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="*" element={<Navigate to="/discover" replace />} />
      </Routes>
    </AppLayout>
  );
}

