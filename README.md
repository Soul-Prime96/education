# ShikshaVaani AI Studio

Create a responsive React + TypeScript + Tailwind CSS frontend for ShikshaVaani AI.

This is only an MVP for testing backend APIs.

Keep the UI clean, modern and lightweight.

Pages:

1. Home

- Navbar

- Hero

- Feature cards

- Get Started button

2. AI Chat

- Chat interface like ChatGPT

- Text input

- Send button

- Display streaming responses

- Connect to POST /api/v1/chat

3. PDF Summarizer

- PDF upload

- Upload button

- Show summary

- Show key points

- Connect to POST /api/v1/summarize

4. Diagram Explainer

- Image upload

- Preview image

- Explain button

- Show explanation

- Connect to POST /api/v1/diagram

5. Flashcards

- Text area

- Generate button

- Display generated flashcards

- Connect to POST /api/v1/flashcards

6. Chat History

- Fetch GET /api/v1/history

- Display previous conversations

Requirements:

- React Query for API calls

- Axios

- Tailwind CSS

- Loading indicators

- Toast notifications

- Error handling

- Responsive design

- Environment variable for backend URL

- Dummy data when backend is unavailable

Generate complete React project.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://shikshavaani-frontend.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2f35fb79-f48d-4a3d-b9f8-72865fcedfa6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
