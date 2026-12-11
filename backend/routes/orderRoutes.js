const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middlewares/auth');
const {
  createOrder,
  getOrderById,
  getMyOrders,
  getOrders,
  updateOrderToDelivered,
  deleteOrder
} = require('../controllers/orderController');
// Make a new order
router.post('/', protect, createOrder);

// Get the orders of the user
router.get('/myorders', protect, getMyOrders);

// Get one order by id
router.get('/:id', protect, getOrderById);

// Get all orders
router.get('/', protect, admin, getOrders);

// Mark the order as delivered
router.put('/:id/deliver', protect, admin, updateOrderToDelivered);

// Route to delete an order
router.delete('/:id', protect, admin, deleteOrder); 

module.exports = router;