import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/reminders";

function App() {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [reminders, setReminders] = useState([]);

  const loadData = async () => {
    const res = await axios.get(API);
    setReminders(res.data);
  };

  const addReminder = async () => {
    if (!title) return;
    await axios.post(API, { title, date });
    setTitle("");
    setDate("");
    loadData();
  };

  const deleteReminder = async (id) => {
    await axios.delete(`${API}/${id}`);
    loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={{ maxWidth: 400, margin: "40px auto", fontFamily: "Arial" }}>
      <h1>Recordatorios</h1>

      <input
        placeholder="Título"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 10 }}
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        style={{ width: "100%", padding: 8, marginBottom: 10 }}
      />

      <button onClick={addReminder} style={{ padding: 10, width: "100%" }}>
        Agregar
      </button>

      <ul>
        {reminders.map((r) => (
          <li key={r._id} style={{ marginTop: 20 }}>
            <b>{r.title}</b> — {r.date}
            <button
              onClick={() => deleteReminder(r._id)}
              style={{
                marginLeft: 10,
                background: "red",
                color: "white",
                padding: 5,
              }}
            >
              X
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
