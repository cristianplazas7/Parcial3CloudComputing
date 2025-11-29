import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Conectar a MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB conectado"))
  .catch((err) => console.log(err));

// Modelo
const Reminder = mongoose.model(
  "Reminder",
  new mongoose.Schema({
    title: String,
    date: String
  })
);

// Rutas
app.get("/api/reminders", async (req, res) => {
  const reminders = await Reminder.find();
  res.json(reminders);
});

app.post("/api/reminders", async (req, res) => {
  const reminder = new Reminder(req.body);
  await reminder.save();
  res.json(reminder);
});

app.delete("/api/reminders/:id", async (req, res) => {
  await Reminder.findByIdAndDelete(req.params.id);
  res.json({ message: "Eliminado" });
});

// Puerto
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Servidor en puerto " + PORT));
