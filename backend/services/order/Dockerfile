FROM node

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY services/order/package*.json ./services/order/

RUN cd services/order && npm install

COPY services/order ./services/order

COPY shared ./shared

WORKDIR /app/services/order

RUN npm run build

EXPOSE 8003

CMD [ "npm" , "start" ]