import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import ReactDOM from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import './index.css'

import './utils/monacoSetup.js'
import App from './App.jsx'
import ApiProvider  from './context/ApiContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
  <ApiProvider >
     <App />
  </ApiProvider >
  </BrowserRouter>,
)
