const jwt = require('jsonwebtoken');

// Make a JWT token
const generateToken = (id, role) => {
  // Make and return a jwt token with the user id and role
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '2h', 
  });
};


module.exports = generateToken;
