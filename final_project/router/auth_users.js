const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  return users.some(user => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  return users.some(user => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  
  const { username, password } = req.body;

  // 1. Check if username and password are provided
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  // 2. Validate user credentials
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }

  // 3. Generate JWT token
  const token = jwt.sign(
    { username: username },     // Payload
    "access",                   // Secret key (same as used in auth middleware)
    { expiresIn: "1h" }         // Token expires in 1 hour
    
  );

  // 4. Save the token in session
  req.session.authorization = {
    accessToken: jwt.sign({ username }, "access", { expiresIn: "1h" }),
    username: username   // <-- This is required for session-based routes
  };

  // 5. Send success response
  return res.status(200).json({ message: "User successfully logged in", token });

});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;

  if (!review) return res.status(400).json({ message: "Review is required." });

  // Get username from session OR JWT
  const username = req.session?.authorization?.username || req.user?.username;
  if (!username) return res.status(401).json({ message: "User not logged in." });

  const book = books[isbn];
  if (!book) return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });

  if (!book.reviews) book.reviews = {};
  book.reviews[username] = review;

  return res.status(200).json({
    message: `Review added updated successfully for ISBN ${isbn}.`,
    reviews: book.reviews
  });


});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  // 1. Get ISBN from request parameters
  const isbn = req.params.isbn;

  // 2. Get username from session
  const username = req.session?.authorization?.username;
  if (!username) {
    return res.status(401).json({ message: "User not logged in." });
  }

  // 3. Check if the book exists
  const book = books[isbn];
  if (!book) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }

  // 4. Check if the user has a review to delete
  if (!book.reviews || !book.reviews[username]) {
    return res.status(404).json({ message: "No review found for this user on this book." });
  }

  // 5. Delete the review for this user
  delete book.reviews[username];

  // 6. Return success message with updated reviews
  return res.status(200).json({
    message: `Review deleted successfully for ISBN ${isbn}.`,
    reviews: book.reviews
  });
});



module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
