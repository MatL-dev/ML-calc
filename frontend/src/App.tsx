import { Calculator } from "./components/Calculator";

export default function App() {
  return (
    <div className="page">
      <header className="header">
        <h1>Calculator</h1>
        <p>Enter any arithmetic formula — or use the keypad.</p>
      </header>
      <main>
        <Calculator />
      </main>
    </div>
  );
}
