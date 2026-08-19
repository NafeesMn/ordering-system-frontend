FROM node:24-alpine AS build
WORKDIR /workspace
ARG VITE_DEMO_MODE=false
ARG VITE_PAYMENT_ENVIRONMENT=sandbox
ENV VITE_DEMO_MODE=$VITE_DEMO_MODE
ENV VITE_PAYMENT_ENVIRONMENT=$VITE_PAYMENT_ENVIRONMENT
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.29-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/dist /usr/share/nginx/html
EXPOSE 80
