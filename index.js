const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected!"))
  .catch(err => console.log(err));

const Order = mongoose.model('Order', new mongoose.Schema({
  name: String,
  phone: String,
  addr: String,
  type: String,
  pay: String,
  items: String,
  tot: Number,
  status: { type: String, default: "Preparing" }
}, { timestamps: true }));

// Order save pannu
app.post('/api/orders', async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  res.json({ id: order._id, message: "Order Placed!" });
});
// ACCOUNTANT - SALES REPORT
app.get('/api/sales', async (req,res)=>{
  const orders = await Order.find();
  let total = 0;
  orders.forEach(o => total += o.tot || 0);
  res.json({ totalOrders: orders.length, totalSales: total, orders });
});

// STOCK - ELLA ITEMS PAAKA
app.get('/api/menu', async (req,res)=>{
  const items = await Menu.find();
  res.json(items);
});

// STOCK UPDATE - ADMIN MATHALAM
app.put('/api/menu/:id/stock', async (req,res)=>{
  const item = await Menu.findByIdAndUpdate(req.params.id, { stock: req.body.stock }, {new:true});
  res.json(item);
});
// Ella orders - Admin / Delivery
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().sort({ _id: -1 });
  res.json(orders);
});

// Oru customer oda orders
app.get('/api/orders/:phone', async (req, res) => {
  const orders = await Order.find({ phone: req.params.phone }).sort({ _id: -1 });
  res.json(orders);
});

// Status maathu
app.put('/api/orders/:id', async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: req.body.status });
  res.json({ message: "Updated!" });
});
// STOCK MANAGEMENT
const Stock = mongoose.model('Stock', new mongoose.Schema({
  name: String,
  stock: { type: Number, default: 20 },
  price: Number
}));

// STOCK ELLAM PAARKA
app.get('/api/stock', async (req, res) => {
  const items = await Stock.find();
  res.json(items);
});

// STOCK ADD PANNA
app.post('/api/stock', async (req, res) => {
  const item = new Stock(req.body);
  await item.save();
  res.json(item);
});

// STOCK UPDATE PANNA
app.put('/api/stock/:id', async (req, res) => {
  await Stock.findByIdAndUpdate(req.params.id, { stock: req.body.stock });
  res.json({ message: "Stock Updated!" });
});

// ACCOUNTANT - SALES REPORT
app.get('/api/sales', async (req, res) => {
  const orders = await Order.find();
  let totalSales = 0;
  orders.forEach(o => totalSales += o.total || 0);
  res.json({ totalOrders: orders.length, totalSales: totalSales, orders });
});
app.listen(5000, () => console.log("Server running on 5000"));