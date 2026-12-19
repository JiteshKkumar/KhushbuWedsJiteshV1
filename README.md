# Khushbu & Jitesh: wedding invitation

Vite + React + Tailwind. Served at `/` and `/to-khushbu-jitesh-wedding` (see `vercel.json`).

```bash
npm install
npm run dev
npm run build
npm start
vercel --prod   # deploy
```

- Text, dates, venues: `src/App.tsx`.
- Artwork: originals in `src/Images/art/src/` (prompts in `IMAGE-PROMPTS.md`); run `python3 tools/process-art.py src/Images/art/src src/Images/art` after replacing one.
- Share preview URL in `index.html` must match the live domain.
