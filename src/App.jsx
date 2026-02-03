import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Controller from './Controller';
import Display from './Display';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Controller />} />
        <Route path="/display" element={<Display />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
