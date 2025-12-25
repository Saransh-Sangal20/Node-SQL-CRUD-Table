const { faker } = require('@faker-js/faker');  // package to generate fake user data;
const mysql = require('mysql2');  // package to connect to MySQL database
const express = require("express");
const path = require("path");
const methodOverride = require("method-override");

const app = express();
const port = 8080;

app.listen(port, () => {
  console.log("Server listening on port", port);
})  // starting server on port 8080

app.set("view engine", "ejs");  // setting view engine to ejs
app.set("views", path.join(__dirname, "views"));  // setting path for views directory
app.use(express.static(path.join(__dirname, "public")));  // setting path for static files like "/style.css"

app.use(express.urlencoded({ extended: true }));  // middleware to parse urlencoded data
app.use(express.json());  // middleware to parse json data
app.use(methodOverride("_method"));  // middleware to override methods using query parameter '_method'

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "xandar",
  database: "delta_app"
});  // connection object to connect to MySQL database

// index route to display user count
app.get("/", (req, res) => {
  let q = "SELECT count(*) AS count FROM user";
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      let value = result[0];
      let count = value.count;
      res.render("home.ejs", { count });
    }
  })
})

// show route to display all user data
app.get("/users", (req, res) => {
  let q = "SELECT * FROM user";
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      res.render("users.ejs", { result });
    }
  })
})

// add route to add new user data
app.get("/users/new", (req, res) => {
  res.render("new.ejs");
})

app.post("/users", (req, res) => {
  let {username, email, password} = req.body;
  let id = faker.string.uuid();
  let q = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";
  let values = [id, username, email, password];
  connection.query(q, values, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      res.redirect("/users");
    }
  })
})

// delete route to delete a user data
app.delete("/users/:id", (req, res) => {
  let {id} = req.params;
  let q = `DELETE FROM user WHERE id = "${id}"`;
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      res.redirect("/users");
    }
  })
})  // method-override only overrides POST request


// show route to display single user data
app.get("/users/:id", (req, res) => {
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id = "${id}"`;
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      let user = result[0];
      res.render("user.ejs", {user});
    }
  })
})

// edit route to edit a user data
app.get("/users/:id/edit", (req, res) => {
  let {id} = req.params;
  let q = `SELECT * FROM user WHERE id = "${id}"`;
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      let user = result[0];
      res.render("edit.ejs", {user});
    }
  })
})

// update route to update a user data
app.patch("/users/:id", (req, res) => {
  let {id} = req.params;
  let {username, password} = req.body;
  let q = `SELECT * FROM user WHERE id = "${id}"`;
  connection.query(q, (error, result) => {
    if (error) {
      console.log(error);
      res.send("Some error in database");
    }
    else {
      console.log(result);
      let user = result[0];
      if (password === user.password) {
        let q = `UPDATE user SET username = "${username}" WHERE id = "${id}"`;
        connection.query(q, (error, result) => {
          if (error) {
            console.log(error);
            res.send("Some error in database");
          }
          else {
            console.log(result);
            res.redirect("/users");
          }
        })
      }
      else {
        res.send("Password is incorrect");
      }
    }
  })
})

// function getRandomUser() {
//   return [
//     faker.string.uuid(),
//     faker.internet.username(),
//     faker.internet.email(),
//     faker.internet.password()
//   ];
// }  // function to generate fake user data

// connection.query("SHOW TABLES", (error, result) => {
//   if (error) {
//     console.log(error);
//   }
//   else {
//     console.log(result);
//   }
// })  // connection.query() to execute SQL query
// connection.query() is asynchronous function so try-catch won't work here

// inserting single user data
// let q = "INSERT INTO user (id, username, email, password) VALUES (?, ?, ?, ?)";  // placeholder query to insert user data
// let values = ["101", "tony", "tony@gmaul.com", "tony123"];  // values to be inserted

// connection.query(q, values, (error, result) => {
//   if (error) {
//     console.log(error);
//   }
//   else {
//     console.log(result);
//   }
// })

// inserting multiple user data
// let q = "INSERT INTO user (id, username, email, password) VALUES ?";  // placeholder query to insert multiple user data
// let values = [["102", "peter", "peter@gmail.com", "peter123"], ["103", "steve", "steve@gmail.com", "steve123"]];  // values to be inserted

// connection.query(q, [values], (error, result) => {
//   if (error) {
//     console.log(error);
//   }
//   else {
//     console.log(result);
//   }
// })  // we write [values] so that 'values' 2D array again become a single array to be inserted as a whole inside the placeholder '?'

// inserting bulk user data using faker
// let q = "INSERT INTO user (id, username, email, password) VALUES ?";
// let values = [];  // empty array to hold multiple fake users

// for (let i=1; i<=100; i++) {
//   values.push(getRandomUser());
// }  // pushing 100 fake users inside 'values' array

// connection.query(q, [values], (error, result) => {
//   if (error) {
//     console.log(error);
//   }
//   else {
//     console.log(result);
//   }
// })

// connection.end();  // close the connection