FROM node

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY services/product/package*.json ./services/product/

RUN cd services/product && npm install

COPY services/product ./services/product

COPY shared ./shared

WORKDIR /app/services/product

RUN npm run build

EXPOSE 8002

CMD [ "npm" , "start" ]