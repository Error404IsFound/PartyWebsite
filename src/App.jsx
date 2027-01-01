import Header from './components/Header/Header.jsx';
import Footer from './components/Footer/Footer.jsx';
import { Route, Routes } from 'react-router-dom';

const pageModules = import.meta.glob('./pages/**/*.jsx', { eager: true });

const pageRoutes = Object.entries(pageModules)
  .map(([filePath, module]) => {
    const PageComponent = module.default;
    if (!PageComponent) return null;

    const folderPath = filePath
      .replace('./pages/', '')
      .replace(/\/[^/]+\.jsx$/, '')
      .toLowerCase();

    const routePath = folderPath === 'homepage' ? '/' : `/${folderPath}`;

    return { routePath, PageComponent };
  })
  .filter(Boolean)
  .sort((a, b) => (a.routePath === '/' ? -1 : b.routePath === '/' ? 1 : 0));

function App() {
  return (
    <>
      {/* <Header sticky /> */}
      <main className="app-content">
        <Routes>
          {pageRoutes.map(({ routePath, PageComponent }) => (
            <Route
              key={routePath}
              path={routePath}
              element={<PageComponent />}
            />
          ))}
        </Routes>
      </main>
      {/* <Footer /> */}
    </>
  );
}

export default App;
