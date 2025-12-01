import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/login'

function App() {

  return (
    <div className="ems-app">
    
      <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  )
}

export default App
