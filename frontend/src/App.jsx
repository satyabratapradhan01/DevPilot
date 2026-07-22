import React from 'react'

import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './components/Login'
import SignUp from './components/SignUp'
import ForgotPassword from "./components/ForgotPassword";
import Dashboard from "./components/Dashboard";
import Editor from "./components/Editor";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<SignUp />} />

      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/dashboard" element={<Dashboard />} />

      <Route path="/editor" element={<Editor />} />
    </Routes>
  )
}

export default App