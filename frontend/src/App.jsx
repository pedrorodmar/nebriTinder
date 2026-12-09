import Header from "./components/layout/Header.jsx";
import Inicio from "./pages/Inicio.jsx";

function App() {
  return (
    <div className="app-layout">
      <div className="app-area">
        <Header />
        <main className="app-contenido">
          <Inicio />
        </main>
      </div>
    </div>
  );
}

export default App;