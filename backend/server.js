import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado"))
  .catch((err) => console.log(err));


const Reminder = mongoose.model(
  "Reminder",
  new mongoose.Schema({
    title: String,
    date: String,
    completed: { type: Boolean, default: false } 
  })
);

// Rutas
app.get("/api/reminders", async (req, res) => {
  const reminders = await Reminder.find();
  res.json(reminders);
});


app.post("/api/reminders", async (req, res) => {

  const reminder = new Reminder({
    title: req.body.title,
    date: req.body.date,
    completed: req.body.completed || false 
  });
  await reminder.save();
  res.json(reminder);
});



app.put("/api/reminders/:id", async (req, res) => {
  const { id } = req.params;
  
  
  const updatedReminder = await Reminder.findByIdAndUpdate(
    id,
    req.body,
    { new: true } 
  );
  
  if (!updatedReminder) {
    return res.status(404).json({ message: "Recordatorio no encontrado" });
  }
  
  res.json(updatedReminder);
});


app.delete("/api/reminders/:id", async (req, res) => {
  await Reminder.findByIdAndDelete(req.params.id);
  res.json({ message: "Eliminado" });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Servidor en puerto " + PORT));