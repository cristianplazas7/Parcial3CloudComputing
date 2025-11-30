import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "http://3.15.205.79:5000/api/reminders";

function App() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [reminders, setReminders] = useState([]);
  const [filter, setFilter] = useState('pending');

  // *** ESTADOS PARA LA EDICIÓN EN LÍNEA ***
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  // ***************************************

  const loadData = async () => {
    const res = await axios.get(API);
    setReminders(res.data);
  };

  const addReminder = async () => {
    if (!title) {
      alert("¡El título es obligatorio!");
      return;
    }
    await axios.post(API, { title, date });
    setTitle("");
    setDate("");
    loadData();
  };

  const deleteReminder = async (id) => {
    await axios.delete(`${API}/${id}`);
    loadData();
  };
  
  const toggleCompleted = async (reminder) => {
    const updatedStatus = !reminder.completed;
    
    await axios.put(`${API}/${reminder._id}`, {
      completed: updatedStatus,
    });
    
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);
  
  // ==========================================================
  // *** NUEVAS FUNCIONES DE EDICIÓN Y URGENCIA ***
  // ==========================================================

  // FUNCIÓN PARA INICIAR EDICIÓN (con doble click)
  const startEdit = (id, currentValue) => {
    setEditingId(id);
    setEditingValue(currentValue);
  };
  
  // FUNCIÓN PARA GUARDAR EDICIÓN (al perder el foco o con Enter)
  const saveEdit = async (id, field) => {
    // Solo guarda si hay un valor válido y si estamos editando ese ID
    if (editingId === id && editingValue.trim() !== '') {
      await axios.put(`${API}/${id}`, { [field]: editingValue });
      loadData();
    }
    setEditingId(null);
    setEditingValue('');
  };
  
  // FUNCIÓN PARA DETERMINAR URGENCIA (hoy o mañana)
  const isUrgent = (dateStr) => {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0); 

    const reminderDate = new Date(dateStr + 'T00:00:00');

    const tomorrow = new Date(today.getTime() + 1000 * 60 * 60 * 24 * 1);
    
    // Es urgente si la fecha está entre hoy (>=) y mañana (<=)
    return reminderDate.getTime() >= today.getTime() && reminderDate.getTime() <= tomorrow.getTime();
  };
  
  // ==========================================================
  // LÓGICA DE ORDENACIÓN Y FILTRO
  // ==========================================================

  const filteredAndSortedReminders = reminders
    // 1. ORDENACIÓN: Ordenar por fecha (más próxima primero)
    .sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return dateA - dateB;
    })
    // 2. FILTRO: Aplicar el filtro seleccionado
    .filter(r => {
      if (filter === 'all') {
        return true;
      }
      if (filter === 'pending') {
        return !r.completed;
      }
      if (filter === 'completed') {
        return r.completed;
      }
      return true;
    });


  // Estilos
  const inputStyle = {
    width: "100%", 
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#2e2e2e", 
    border: "none",           
    borderRadius: 5,          
    color: "white",           
    boxSizing: "border-box"   
  };
  
  const selectStyle = {
    ...inputStyle, 
    width: '150px', 
    marginBottom: '0',
    marginTop: '5px',
    marginRight: '15px',
    cursor: 'pointer',
  };

  const editingInputStyle = {
      backgroundColor: '#444',
      border: '1px solid #777',
      borderRadius: '3px',
      padding: '2px 5px',
      color: 'white',
      marginRight: '5px',
  };

  return (
    <div className="main-container">
      <div className="content-box">
        <h1>Recordatorios</h1>

        <input
          placeholder="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={inputStyle}
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={inputStyle}
        />

        <button onClick={addReminder} style={{ padding: 10, width: "100%", marginTop: 10 }}>
          Agregar
        </button>

        {/* SECCIÓN DE FILTRO Y CONTADOR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 30 }}>
          
          {/* Contador de Pendientes */}
          <p style={{ color: '#aaa', fontSize: '0.9em', margin: 0 }}>
              Tareas Pendientes: {reminders.filter(r => !r.completed).length}
          </p>

          {/* Menú Desplegable de Filtro */}
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)} 
            style={selectStyle}
          >
            <option value="pending">Pendientes</option>
            <option value="completed">Completados</option>
            <option value="all">Todos</option>
          </select>
        </div>
        
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            marginTop: 10, 
          }}
        >
          {filteredAndSortedReminders.map((r) => {
            const isEditingTitle = editingId === r._id && editingValue === r.title;
            const isEditingDate = editingId === r._id && editingValue === r.date;
            
            // Determinar el color: Naranja si es urgente, gris si está completado, normal si no.
            const color = r.completed ? '#aaa' : (isUrgent(r.date) ? 'orange' : '#ccc');

            return (
              <li
                key={r._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #3a3a3a",
                }}
              >
                
                {/* CHECKBOX Y TEXTO */}
                <div style={{ display: 'flex', alignItems: 'center', flexGrow: 1, textAlign: 'left' }}>
                  <input
                      type="checkbox"
                      checked={r.completed || false} 
                      onChange={() => toggleCompleted(r)}
                      style={{ marginRight: 15, minWidth: 18, minHeight: 18, cursor: 'pointer' }}
                  />
                  
                  {/* Contenido (Título y Fecha) */}
                  <span style={{ color, textDecoration: r.completed ? 'line-through' : 'none', opacity: r.completed ? 0.6 : 1, flexGrow: 1 }}>
                      
                      {/* Edición de Título */}
                      {isEditingTitle ? (
                          <input
                              type="text"
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              onBlur={() => saveEdit(r._id, 'title')}
                              onKeyDown={(e) => e.key === 'Enter' && saveEdit(r._id, 'title')}
                              style={editingInputStyle}
                              autoFocus
                          />
                      ) : (
                          <b onDoubleClick={() => startEdit(r._id, r.title)} style={{ cursor: 'pointer' }}>
                              {r.title}
                          </b>
                      )}
                      
                      {' — '} 
                      
                      {/* Edición de Fecha */}
                      {isEditingDate ? (
                          <input
                              type="date"
                              value={editingValue}
                              onChange={(e) => setEditingValue(e.target.value)}
                              onBlur={() => saveEdit(r._id, 'date')}
                              onKeyDown={(e) => e.key === 'Enter' && saveEdit(r._id, 'date')}
                              style={editingInputStyle}
                              autoFocus
                          />
                      ) : (
                          <span onDoubleClick={() => startEdit(r._id, r.date)} style={{ cursor: 'pointer' }}>
                              {r.date}
                          </span>
                      )}
                  </span>
                </div>


                {/* Botón de Eliminar (X) */}
                <button
                  onClick={() => deleteReminder(r._id)}
                  style={{
                    background: "transparent",
                    color: "red",
                    border: "1px solid red",
                    borderRadius: "50%",
                    width: 25, 
                    height: 25,
                    padding: 0,
                    fontSize: '0.8em',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  X
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default App;