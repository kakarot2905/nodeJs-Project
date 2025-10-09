const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  const { username, password } = req.body; // get username and password from request body

  // 1. Check if both username and password are provided
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  // 2. Check if username already exists
  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "Username already exists. Please choose another." });
  }

  // 3. If valid, add new user to users array
  users.push({ username, password });

  // 4. Respond with success message
  return res.status(201).json({ message: "User registered successfully." });
});

// Get the book list available in the shop
// public_users.get('/',function (req, res) {
//   // const bookList = JSON.stringify(books, null, 2);
//   // return res.status(100).send(bookList);

//   return res.status(200).json(books); 
// });

public_users.get('/', async function (req, res) {
  try {
    
    const getBooks = () => new Promise((resolve, reject) => {
      if (books) {
        resolve(books);
      } else {
        reject("No books found.");
      }
    });

    const bookList = await getBooks(); 
    return res.status(200).json(bookList);

  } catch (error) {
    return res.status(500).json({ message: error });
  }
});

// Get book details based on ISBN
// public_users.get('/isbn/:isbn',function (req, res) {
//   // 1. Retrieve ISBN from request parameters
//   const isbn = req.params.isbn;

//   // 2. Check if the book exists in the database
//   const book = books[isbn];

//   if (book) {
//     // 3. Send the book details as JSON
//     return res.status(200).json(book);
//   } else {
//     // 4. If ISBN not found
//     return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
//   }
// });

public_users.get('/isbn/:isbn', async (req, res) => {
  const isbn = req.params.isbn;

  try {
    
    const getBookByISBN = (isbn) => new Promise((resolve, reject) => {
      if (books[isbn]) {
        resolve(books[isbn]);
      } else {
        reject(`Book with ISBN ${isbn} not found.`);
      }
    });

    const book = await getBookByISBN(isbn); 
    return res.status(200).json(book);

  } catch (error) {
    return res.status(404).json({ message: error });
  }
});
  
// Get book details based on author
// public_users.get('/author/:author',function (req, res) {
//   //Write your code here
  
//   const authorName = req.params.author;

//   const matchingBooks = [];

//   const bookKeys = Object.keys(books);

//   bookKeys.forEach((isbn) => {
//     if (books[isbn].author.toLowerCase() === authorName.toLowerCase()) {
//       // Add matching book to the array
//       matchingBooks.push({ isbn, ...books[isbn] });
//     }
//   });

//   if (matchingBooks.length > 0) {
//     return res.status(200).json(matchingBooks);
//   } else {
//     return res.status(404).json({ message: `No books found for author '${authorName}'` });
//   }

// });


public_users.get('/author/:author', async (req, res) => {
  const authorName = req.params.author.toLowerCase(); 

  try {
    
    const getBooksByAuthor = (author) => new Promise((resolve, reject) => {
      const matchingBooks = [];
      const bookKeys = Object.keys(books);

      bookKeys.forEach((isbn) => {
        if (books[isbn].author.toLowerCase() === author) {
          matchingBooks.push({ isbn, ...books[isbn] });
        }
      });

      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject(`No books found for author '${authorName}'`);
      }
    });

    const booksByAuthor = await getBooksByAuthor(authorName);
    return res.status(200).json(booksByAuthor);

  } catch (error) {
    return res.status(404).json({ message: error });
  }
});

// Get all books based on title
// public_users.get('/title/:title',function (req, res) {
//   //Write your code here
  
//   const titleName = req.params.title;

//   const matchingBooks = [];

//   const bookKeys = Object.keys(books);

//   bookKeys.forEach((isbn) => {
//     if(books[isbn].title.toLowerCase() === titleName.toLowerCase()){
//       matchingBooks.push({isbn, ...books[isbn]});
      
//     }
//   });

//   if (matchingBooks.length > 0) {
//     return res.status(200).json(matchingBooks);
//   } else {
//     return res.status(404).json({ message: `No books found for title '${titleName}'` });
//   }

// });


public_users.get('/title/:title', async (req, res) => {
  const titleName = req.params.title.toLowerCase(); 

  try {
    const getBooksByTitle = (title) => new Promise((resolve, reject) => {
      const matchingBooks = [];
      const bookKeys = Object.keys(books);

      bookKeys.forEach((isbn) => {
        if (books[isbn].title.toLowerCase() === title) {
          matchingBooks.push({ isbn, ...books[isbn] });
        }
      });

      if (matchingBooks.length > 0) {
        resolve(matchingBooks);
      } else {
        reject(`No books found with title '${title}'`);
      }
    });

    const booksByTitle = await getBooksByTitle(titleName);
    return res.status(200).json(booksByTitle);

  } catch (error) {
    return res.status(404).json({ message: error });
  }
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;

  // 2. Check if the book exists
  const book = books[isbn];

  if (book) {
    // 3. Return only the reviews object
    return res.status(200).json({ reviews: book.reviews });
  } else {
    // 4. If ISBN not found
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found.` });
  }
});

module.exports.general = public_users;
