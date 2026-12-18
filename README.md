# Booking App

Application de réservation de rendez-vous (en cours de développement).

## Lancer l'API
    docker compose up -d
    cd apps/api
    npm install
    cp .env.example .env
    npx prisma migrate dev
    npx prisma generate
    npm run dev

`npx prisma generate` est nécessaire, car `src/generated` n'est pas sur GitHub.
