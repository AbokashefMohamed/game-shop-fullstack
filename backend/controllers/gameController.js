const Game = require("../models/Game");
const { admin } = require("../middlewares/auth");

// Get all active games
exports.getGames = async (req, res) => {
  try {
    const isAdmin = req.user && req.user.role === "admin";

    const filter = isAdmin ? {} : { isActive: true };
    // Get all games that are active
    const games = await Game.find(filter);
    res.json(games);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Get a game by id
exports.getGameById = async (req, res) => {
  try {
    // Get the game with the id from the url
    const game = await Game.findById(req.params.id);

    if (!game) {
      // If the game is not found, send an error message
      return res.status(404).json({ message: "Game not found" });
    }

    res.json(game);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Add or update a game
exports.addGame = async (req, res) => {
  try {
    // Only admin can do this
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({
          message: "Inte auktoriserad att lägga till eller uppdatera spel",
        });
    }

    // Get the fields from the request body
    const { rawgId, price, rentalPrice, stock, availableForRent, isActive } =
      req.body;

    // Check if the game exists
    if (!rawgId) {
      return res.status(400).json({ message: "game not exist" });
    }

    // Check if a game with the same rawgId already exists
    const existing = await Game.findOne({ rawgId });
    if (existing) {
      return res.status(400).json({ message: "Game already exists" });
    }
    const newGame = new Game({
      rawgId,
      price,
      rentalPrice,
      stock,
      availableForRent,
      isActive,
    });

    // Save the game in the database
    const savedGame = await newGame.save();
    res.status(201).json({
      message: "Game saved successfully",
      data: savedGame,
    });
  } catch (error) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ errors: messages });
    }
    return res.status(500).json({ message: error.message });
  }
};

exports.updateGame = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const game = await Game.findById(req.params.id);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    const { price, rentalPrice, stock, availableForRent, isActive } = req.body;

    game.price = price ?? game.price;
    game.rentalPrice = rentalPrice ?? game.rentalPrice;
    game.stock = stock ?? game.stock;
    game.availableForRent = availableForRent ?? game.availableForRent;
    game.isActive = isActive ?? game.isActive;

    const updated = await game.save();
    res.status(200).json({
      message: "Game updated successfully",
      data: updated,
    });
  } catch (err) {
    console.error(error);
    return res.status(500).json({ message: err.message });
  }
};

// Switch the game status
exports.toggleGameStatus = async (req, res) => {
  try {
    // Only admin can do this
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not authorized to change game status" });
    }

    // Get the game with the id from the url
    const game = await Game.findById(req.params.id);

    if (!game) {
      // If the game is not found, send an error message
      return res.status(404).json({ message: "Game not found..." });
    }

    // Switch isActive, active becomes inactive and the other way around
    game.isActive = !game.isActive;
    await game.save();

    res.json(game);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};

// Delete game
exports.deleteGame = async (req, res) => {
  try {
    // Only admin can delete games
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Not authorized to remove games" });
    }

    const game = await Game.findById(req.params.id);

    if (!game) {
      return res.status(404).json({ message: "Game not found..." });
    }

    await game.deleteOne();

    res.json({ message: "Game removed" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message });
  }
};
