import { app } from "./app.js";   // .js même si le fichier est .ts

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`API sur http://localhost:${port}`);
});