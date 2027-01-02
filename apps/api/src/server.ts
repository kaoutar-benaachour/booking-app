import { app } from "./app.js"; // .js même si le fichier est .ts
import { env } from "./lib/env.js";

const port = env.PORT;

app.listen(port, () => {
  console.log(`API sur http://localhost:${port}`);
});
