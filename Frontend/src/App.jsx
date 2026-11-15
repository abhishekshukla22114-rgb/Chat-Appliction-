
import ProtectedRoute from './components/protectedRoute.jsx';
import Register from './components/Register.jsx'
import Login from './components/Login.jsx';
import ChatPage from './components/ChatDashboard.jsx';
import { BrowserRouter, Route , Routes, Navigate} from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register/>}/>
        <Route path="/login" element={<Login/>}/>

        <Route element={<ProtectedRoute/>}>
          <Route path="/chat" element={<ChatPage/>}/>
        </Route>
        <Route path="*" element={<Navigate to="/chat" replace />}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
