# Zé Backend Challenge

## Rodar

docker-compose up -d
npm install
node app.js

## IMPORTANTE

Rodar no banco:

CREATE EXTENSION postgis;

CREATE TABLE partners (
  id TEXT PRIMARY KEY,
  trading_name TEXT,
  owner_name TEXT,
  document TEXT UNIQUE,
  coverage_area GEOMETRY(MULTIPOLYGON, 4326),
  address GEOMETRY(POINT, 4326)
);