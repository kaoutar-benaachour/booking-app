import { Router } from "express";

// Swagger UI est chargé depuis un CDN : Vercel ne sert pas les fichiers de node_modules.
// integrity : le navigateur refuse le fichier si son contenu a été modifié sur le CDN.
const CDN = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.36.0";
const CSS_HASH = "sha384-z/AtSaOHGn5MJ5auAHXUypohywlIWLBZo1jeGmhdpVIbCnFhxAH92cwdV41oyINc";
const JS_HASH = "sha384-fUpRgC19yPykTqzdrUbdAg8NTiu16NEKf9U12J+IJWCg8/1mEI8f2+PEIz60Wyd+";

const page = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>Booking API</title>
    <link rel="stylesheet" href="${CDN}/swagger-ui.css" integrity="${CSS_HASH}" crossorigin="anonymous" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="${CDN}/swagger-ui-bundle.js" integrity="${JS_HASH}" crossorigin="anonymous"></script>
    <script src="/docs/init.js"></script>
  </body>
</html>`;

// dans un fichier séparé : la CSP interdit les scripts écrits directement dans la page
const init = `window.ui = SwaggerUIBundle({
  url: "/docs/openapi.json",
  dom_id: "#swagger-ui",
  validatorUrl: null,
});`;

export const swaggerPageRouter = Router();

swaggerPageRouter.get("/", (_req, res) => {
  res.type("html").send(page);
});

swaggerPageRouter.get("/init.js", (_req, res) => {
  res.type("js").send(init);
});
