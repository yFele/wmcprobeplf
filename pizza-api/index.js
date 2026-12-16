'use strict';

import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// jede Anfrage in der Konsole ausgeben, damit man die Aufrufe der App sieht
app.use((req, res, next) => {
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
  next();
});

// ---------- Daten (nur im Speicher: ein Neustart setzt alles zurück) ----------

const pizzas = [
  { name: 'Margherita', price: 8.0 },
  { name: 'Salami', price: 9.5 },
  { name: 'Funghi', price: 9.0 },
  { name: 'Hawaii', price: 10.0 },
  { name: 'Diavola', price: 10.5 },
  { name: 'Tonno', price: 10.8 },
];

const sizes = ['Klein', 'Mittel', 'Groß'];

// Datum in x Tagen im Format YYYY-MM-DD (lokale Zeit)
function inDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('sv-SE');
}

const orders = [
  { id: 1, pizza: 'Salami', size: 'Groß', cheese: true, quantity: 2, date: inDays(2), price: 9.5 },
  { id: 2, pizza: 'Margherita', size: 'Klein', cheese: false, quantity: 1, date: inDays(3), price: 8.0 },
];

let nextId = 3;

// ---------- Hilfsfunktionen ----------

// Preis um maximal +/- 3 % ändern und auf 2 Nachkommastellen runden
function updatePrice(pizza) {
  const factor = 1 + (Math.random() * 0.06 - 0.03);
  pizza.price = Math.round(pizza.price * factor * 100) / 100;
  return pizza;
}

// liefert eine Fehlermeldung oder null, wenn die Bestellung gültig ist
function validateOrder(body) {
  if (!body || typeof body !== 'object') return 'Body fehlt (Header Content-Type: application/json gesetzt?)';
  if (!pizzas.some(p => p.name === body.pizza)) return 'pizza ist unbekannt';
  if (!sizes.includes(body.size)) return `size muss einer dieser Werte sein: ${sizes.join(', ')}`;
  if (typeof body.cheese !== 'boolean') return 'cheese muss true oder false sein';
  if (!Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 10) {
    return 'quantity muss eine ganze Zahl von 1 bis 10 sein';
  }
  if (!/^\d{4}-\d{2}-\d{2}/.test(body.date)) return 'date muss das Format YYYY-MM-DD haben';
  if (typeof body.price !== 'number' || body.price <= 0) return 'price muss eine Zahl größer 0 sein';
  return null;
}

// nur die bekannten Felder übernehmen
function toOrder(id, body) {
  const { pizza, size, cheese, quantity, date, price } = body;
  return { id, pizza, size, cheese, quantity, date: date.substring(0, 10), price };
}

function findOrderIndex(req) {
  return orders.findIndex(o => o.id === Number(req.params.id));
}

// ---------- Pizzen ----------

app.get('/pizzas', (req, res) => {
  res.json(pizzas.map(updatePrice));
});

app.get('/pizzas/:name', (req, res) => {
  const name = req.params.name.toLowerCase();
  const pizza = pizzas.find(p => p.name.toLowerCase() === name);

  if (!pizza) {
    return res.status(404).json({ error: 'Pizza nicht gefunden' });
  }

  res.json(updatePrice(pizza));
});

// ---------- Bestellungen ----------

app.get('/orders', (req, res) => {
  res.json(orders);
});

app.get('/orders/:id', (req, res) => {
  const index = findOrderIndex(req);

  if (index === -1) {
    return res.status(404).json({ error: 'Bestellung nicht gefunden' });
  }

  res.json(orders[index]);
});

app.post('/orders', (req, res) => {
  const error = validateOrder(req.body);

  if (error) {
    console.log(`  Fehler: ${error}`);
    return res.status(400).json({ error });
  }

  const order = toOrder(nextId++, req.body);
  orders.push(order);
  res.status(201).json(order);
});

app.put('/orders/:id', (req, res) => {
  const index = findOrderIndex(req);

  if (index === -1) {
    return res.status(404).json({ error: 'Bestellung nicht gefunden' });
  }

  const error = validateOrder(req.body);

  if (error) {
    console.log(`  Fehler: ${error}`);
    return res.status(400).json({ error });
  }

  orders[index] = toOrder(orders[index].id, req.body);
  res.json(orders[index]);
});

app.delete('/orders/:id', (req, res) => {
  const index = findOrderIndex(req);

  if (index === -1) {
    return res.status(404).json({ error: 'Bestellung nicht gefunden' });
  }

  const [deleted] = orders.splice(index, 1);
  res.json(deleted);
});

app.listen(PORT, error => {
  if (error) {
    console.error(`Server konnte nicht starten: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server is running on http://localhost:${PORT}`);
});
