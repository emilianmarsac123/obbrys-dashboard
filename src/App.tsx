import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import Overview from './pages/Overview';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import Productions from './pages/Productions';
import Souls from './pages/Souls';
import NewDemo from './pages/NewDemo';
import Login from './pages/Login';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/:brandName" element={<ClientDetail />} />
          <Route path="/productions" element={<Productions />} />
          <Route path="/souls" element={<Souls />} />
          <Route path="/nouvelle-demo" element={<NewDemo />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
