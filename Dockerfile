FROM node:20-alpine
WORKDIR /app

COPY backend/package*.json ./backend/
RUN npm install --prefix backend

COPY frontend/package*.json ./frontend/
RUN npm install --prefix frontend

COPY backend ./backend
COPY frontend ./frontend

RUN npm run build --prefix frontend

EXPOSE 3001
ENV PORT=3001
CMD ["node", "backend/server.js"]

