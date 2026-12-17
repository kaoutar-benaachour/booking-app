import express from "express";

export const app = express();       // crée l'application

app.use(express.json());            // lit le JSON reçu

app.get("/health", (req, res) => {  // quand on demande GET /health
  res.json({ status: "ok" });       // on répond en JSON
});