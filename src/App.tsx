import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./components/Toast";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import PositionDetail from "./pages/PositionDetail";
import TradeHistory from "./pages/TradeHistory";
import WatchList from "./pages/WatchList";
import WatchDetail from "./pages/WatchDetail";
import ClosedPositions from "./pages/ClosedPositions";
import "./App.css";

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="position/:id" element={<PositionDetail />} />
            <Route path="trades" element={<TradeHistory />} />
            <Route path="watch" element={<WatchList />} />
            <Route path="watch/:id" element={<WatchDetail />} />
            <Route path="closed" element={<ClosedPositions />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
