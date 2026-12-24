import { Link, Route, Routes } from 'react-router-dom';
import PageTurn from './components/PageTurn.jsx';
import PaperGrain from './components/PaperGrain.jsx';
import GroupPage from './pages/GroupPage.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <>
      <header className="cover">
        <Link to="/" className="brand">
          FlatKhata
        </Link>
      </header>
      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/groups/:groupId" element={<GroupPage />} />
          <Route
            path="*"
            element={
              <p>
                This page does not exist. <Link to="/">Go to your groups</Link>
              </p>
            }
          />
        </Routes>
      </main>
      <PageTurn />
      <PaperGrain />
    </>
  );
}
