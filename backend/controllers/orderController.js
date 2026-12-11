const Order = require("../models/Order");
const Game = require("../models/Game");

// Make a new order
exports.createOrder = async (req, res) => {
  try {
    const { items, paymentMethod, name, email, address, telefon } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No order items provided" });
    }

    if (!name || !email || !address) {
      return res
        .status(400)
        .json({ message: "All user details must be filled in" });
    }

    let totalPrice = 0;
    const orderItems = [];

    // Go through each item in the order
    for (const item of items) {
      const game = await Game.findById(item.game); // Get the game by its id

      if (!game) {
        return res.status(404).json({ message: `Game could not be found` });
      }

      // If it is a rental, check that the game can be rented
      if (item.isRental && !game.availableForRent) {
        return res.status(400).json({ message: "Game is not available for rent" });
      }

      // Check that there is enough stock
      if (game.stock < item.quantity) {
        return res.status(400).json({
          message: `Game ${game.name} Not enough stock, please contact customer service`,
        });
      }

      const price = item.isRental
        ? game.rentalPrice * item.quantity // If it is a rental, work out the rental price
        : game.price * item.quantity; // Otherwise work out the buy price

      totalPrice += price;

      // Add the order item to the list
      orderItems.push({
        game: game._id,
        quantity: item.quantity,
        isRental: item.isRental,
        priceAtPurchase: item.isRental ? game.rentalPrice : game.price,
      });

      // Update the stock of the game
      game.stock -= item.quantity;
      await game.save();
    }

    // Work out the due date for a rental if needed
    const hasRentals = orderItems.some((item) => item.isRental);
    const rentalReturnDate = hasRentals
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      : undefined;

    // Make the order in the database
    const order = new Order({
      user: req.user.id,
      name,
      email,
      address,
      telefon,
      items: orderItems,
      totalPrice,
      paymentMethod,
      rentalReturnDate,
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Get an order by id
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email") // Get the name and email of the user
      .populate("items.game"); // Get the title and image of the game

    if (!order) {
      return res.status(404).json({ message: "Order not found..." });
    }

    // Check that the user owns the order or is admin
    if (
      order.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.json(order); // Send back the order
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Get the orders of the user
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("items.game", "title coverImage")
      .sort({ createdAt: -1 }); // Newest order first

    res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Get all orders, admin only
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .populate("items.game", "title")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Mark an order as delivered, admin only
exports.updateOrderToDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.isDelivered = true; // Mark the order as delivered
    order.deliveredAt = Date.now(); // Set the delivery date to now

    const updatedOrder = await order.save(); // Save the updated order
    res.json(updatedOrder); // Send back the updated order
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Delete an order
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if the logged in user is admin
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "You do not have permission to delete this order." });
    }

    await order.deleteOne();

    // Send a message that the order was deleted
    res.json({ message: "The order has been removed." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};
