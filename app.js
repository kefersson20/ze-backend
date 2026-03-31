const express = require('express')
const { Pool } = require('pg')

const app = express()
app.use(express.json())

// 🔥 ROTA PRINCIPAL (resolve o erro Cannot GET /)
app.get('/', (req, res) => {
  res.send('API rodando 🚀')
})

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'ze',
  password: '2001',
  port: 5432,
})

// criar parceiro
app.post('/partners', async (req, res) => {
  const { id, tradingName, ownerName, document, coverageArea, address } = req.body

  await pool.query(`
    INSERT INTO partners (id, trading_name, owner_name, document, coverage_area, address)
    VALUES ($1, $2, $3, $4,
      ST_GeomFromGeoJSON($5),
      ST_SetSRID(ST_GeomFromGeoJSON($6), 4326)
    )
  `, [id, tradingName, ownerName, document, JSON.stringify(coverageArea), JSON.stringify(address)])

  res.json({ ok: true })
})

// buscar por id
app.get('/partners/:id', async (req, res) => {
  const result = await pool.query(`
    SELECT *,
    ST_AsGeoJSON(coverage_area) as "coverageArea",
    ST_AsGeoJSON(address) as "address"
    FROM partners WHERE id = $1
  `, [req.params.id])

  res.json(result.rows[0] || null)
})

// buscar parceiro mais próximo
app.get('/partners/search', async (req, res) => {
  const { lat, lng } = req.query

  const result = await pool.query(`
    SELECT *,
    ST_Distance(address, ST_SetSRID(ST_MakePoint($1, $2), 4326)) as distance
    FROM partners
    WHERE ST_Contains(
      coverage_area,
      ST_SetSRID(ST_MakePoint($1, $2), 4326)
    )
    ORDER BY distance
    LIMIT 1
  `, [lng, lat])

  res.json(result.rows[0] || null)
})

app.listen(3000, () => console.log('rodando na porta 3000'))