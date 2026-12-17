import express from "express";

export const app = express(); // crée l'application

app.use(express.json()); // lit le JSON reçu

app.get("/health", (req, res) => {
  // quand on demande GET /health
  res.json({ status: "ok" }); // on répond en JSON
});

type Service = {
  id: number;
  name: string;
  durationMinutes: number;
  price: number;
};

const services: Service[] = [
  { id: 1, name: "Consultation", durationMinutes: 30, price: 200 },
  { id: 2, name: "Suivi", durationMinutes: 15, price: 100 },
];

app.get("/services", (req, res) => {
  res.json(services);
});
