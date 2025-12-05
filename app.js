const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const mysql = require('mysql');
const path = require("path");
const app = express();
const port = 5000;

app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

const mySecretKey = 'ThisIsMySecretKey#$856*7895gtD';

app.use(session({
    secret: mySecretKey,
    resave: false,
    saveUninitialized: true
}));

// enter Your DB details 
const connection = mysql.createConnection({
    user: "user",
    host: "host",
    password: "password",
    database: "database"
})

connection.connect((err, result) => {
    if (err) throw err;
    console.log("mysql is connected successfully!");
})

app.get("/", (req, res) => {
    res.render('index')
})

app.get("/userLogin", (req, res) => {
    res.render('userLogin')
})

app.post("/userSignup", (req, res) => {
    const fullName = req.body.full_name;
    const email = req.body.email;
    const password = req.body.password;
    const confirmPassword = req.body.cpassword;
    if (password !== confirmPassword) {
        res.send("password and confirm password are not matched");
        return;
    }
    let sql = `insert into userdetails (fullName, email, password) values(?,?,?)`;
    const values = [fullName, email, password];
    connection.query(sql, values, (err, result) => {
        if (err) throw err;
        console.log('Data inserted successfully');
        res.redirect("/userLogin");
    })
})

app.post("/userLogin", (req, res) => {
    const email = req.body.email;
    const password = req.body.password;

    let checkEmailFromDb = `SELECT * FROM userdetails WHERE email = ?`;
    let checkPasswordFromDb = `SELECT password FROM userdetails WHERE email = ?`;

    connection.query("select id from userdetails where email = ?", email, (err, result) => {
        if (err) throw err;
        let userId = result[0].id;
        console.log(userId)
        req.session.userId = userId;
    })

    connection.query(checkEmailFromDb, email, (err, result) => {
        if (err) throw err;

        if (result.length === 0) {
            res.send("Your email is not registered in our database!");
        } else {
            connection.query(checkPasswordFromDb, email, (err, result) => {
                if (err) throw err;

                if (result.length === 0 || result[0].password !== password) {
                    res.send("Your password and email do not match!");
                } else {
                    res.redirect("/usersHomePage");
                }
            });
        }
    });
});


app.get("/connectUs", (req, res) => {
    res.render("connectUs")
})

app.get("/hospitalsSignup", (req, res) => {
    res.render("hospitalsSignup")
})

app.post("/hospitalsSignup", (req, res) => {
    const hospitalName = req.body.name;
    const city = req.body.city;
    const email = req.body.Email;
    const password = req.body.password;
    const state = req.body.State;
    const rating = req.body.Rating;
    const imageUrl = req.body.ImageUrl;
    const confirmPassword = req.body.c_password;
    const address = req.body.Address;
    let hospitalEmail = email;
    req.session.hospitalEmail = hospitalEmail;
    req.session.hospitalName = hospitalName;

    // connection.query("select id from hospital_information WHERE email = ?",email,(err,result)=>{
    //     let hospitalId = result[0].id;
    //     req.session.hospitalId = hospitalId;
    // })

    let checkEmailExitInDb = 'SELECT * FROM hospital_information WHERE email = ?';
    connection.query(checkEmailExitInDb, [email], (err, results) => {
        if (err) throw err;
        if (results.length > 0) {
            let isEmailExitInDb = (checkEmailExitInDb !== '') ? true : false;
            if (isEmailExitInDb) {
                res.send(`The email "${email}" already exists! Please sign up again.`);
            }
        }
    });

    if (password !== confirmPassword) {
        res.send("password and confirm password are not matched");
        return;
    }
    let sql = `insert into hospital_information 
    (hospitalName, state, city, rating, email, image_url, password, address)
    values(?,?,?,?,?,?,?,?) `;

    const values = [hospitalName, state, city, rating, email, imageUrl, password, address];

    connection.query(sql, values, (err, result) => {
        if (err) throw err;
        console.log('Data inserted successfully');
        res.redirect("/hospitalsLogin")
    })
})

app.get("/otherHospitalInformation", (req, res) => {
    res.render("otherHospitalInformation")
})

app.post("/otherHospitalInformation", (req, res) => {
    const hospitalEmail = req.session.hospitalEmail;
    let sql = `select id from hospital_information where email = ?`;
    connection.query(sql, hospitalEmail, (err, result) => {
        if (err) throw err;
        const id = result[0].id;
        const image_url = req.body.image_url;
        const image_url_2 = req.body.image_url_2;
        const blog_content_1 = req.body.blog_content;
        const blog_title = req.body.blog_title;
        const image_url_3 = req.body.image_url_3;
        const blog_content_2 = req.body.blog_contnet_2;

        let sql2 = `insert into hospital_other_information 
        (id,image_url,image_url_2,blog_content_1,title,image_url_3,blog_content_2)
        values(?,?,?,?,?,?,?)`;

        let values = [id, image_url, image_url_2, blog_content_1, blog_title, image_url_3, blog_content_2];

        connection.query(sql2, values, (err, result) => {
            if (err) throw err;
            console.log('Data inserted successfully');
            res.redirect("/hospitalsLogin")
        })
    })
})

app.get("/hospitalsLogin", (req, res) => {
    res.render("hospitalsLogin");
})


app.post("/hospitalsLogin", (req, res) => {
    const email = req.body.email;
    const password = req.body.pswd;

    console.log(`email = ${email}`)

    req.session.hospital__email = email;

    connection.query("select id from hospital_information where email = ?", email, (err, result) => {
        if (err) throw err;
        let userId = result[0].id;
        req.session.userId = userId;
    })



    let checkEmailFromDb = `SELECT * FROM hospital_information WHERE email = ?`;
    let checkPasswordFromDb = `SELECT password FROM hospital_information WHERE email = ?`;

    connection.query(checkEmailFromDb, email, (err, result) => {
        if (err) throw err;

        if (result.length === 0) {
            res.send("Your email is not registered in our database!");
        } else {
            connection.query(checkPasswordFromDb, email, (err, result) => {
                if (err) throw err;

                if (result.length === 0 || result[0].password !== password) {
                    res.send("Your password and email do not match!");
                } else {
                    res.redirect("/hospitalsAppointments");
                }
            });
        }
    });



});



app.get("/usersHomePage", (req, res) => {
    connection.query("select * from hospital_information", (err, result) => {
        if (err) throw err;
        console.log(`result = ${result}`)
        res.render('usersHomePage', { data: result });
    })
})

app.post("/usersHomePage", (req, res) => {
    let hospital_ids = req.body.clicked_hospital_id;
    let selectedIndex = req.body.selected_index;
    let selectedHospitalId = hospital_ids[selectedIndex];
    console.log(`hospital_ids = ${hospital_ids}`)
    console.log(`selectedIndex = ${selectedIndex}`)
    console.log(`selectedHospital = ${selectedHospitalId}`);
    req.session.selectedHospitalId = selectedHospitalId;
    res.redirect("/appointmentForm");
})


app.get("/bookAppointment", (req, res) => {

})

app.get("/appointmentForm", (req, res) => {
    res.render("appointmentForm");
})


app.post("/appointmentForm", (req, res) => {
    let userId = req.session.userId;
    let selectedHospitalId = req.session.selectedHospitalId;
    const specialty = req.body.specialty;
    const date = req.body.date;
    const slot = req.body.slot;
    const name = req.body.name;
    const gender = req.body.gender;
    const age = req.body.age;
    const phone = req.body.phone;
    const email = req.body.email;
    let hospitalName = req.body.hospital_name;

    connection.query(`SELECT hospitalName FROM hospital_information WHERE id = ?`, selectedHospitalId, (err, result) => {
        if (err) throw err;

        // Assuming result is not empty, assign the value to hospitalName
        if (result.length > 0) {
            hospitalName = result[0].hospitalName;

            // Your database insertion query
            let sql = `INSERT INTO patientappointment 
                (Patient_id, hospital_id, hospital_name, specialty, appointment_date, appointment_slot, patient_name, gender, age, phone_number, email)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            let values = [userId, selectedHospitalId, hospitalName, specialty, date, slot, name, gender, age, phone, email];

            connection.query(sql, values, (err, result) => {
                if (err) throw err;
                console.log("Data inserted successfully");
                res.redirect("/appointmentCompleted");
            });
        } else {
            // Handle the case where no hospital information is found
            console.log("Hospital information not found");
            res.status(404).send("Hospital information not found");
        }
    });
  
})




app.get("/appointmentCompleted", (req, res) => {
    res.render("appointmentCompleted");
})


app.get("/userAppointments", (req, res) => {
    let userId = req.session.userId;
    console.log(`userId = ${userId}`)
    connection.query("select * from patientappointment where Patient_id = ?", userId, (err, result) => {
        if (err) throw err;
        res.render("userAppointments", { data: result })
    })
})


app.get("/hospitalsAppointments", (req, res) => {
    let selectedHospitalId = req.session.selectedHospitalId;
    // req.session.hospital__email = email;
    let email = req.session.hospital__email;
    console.log(`email = ${email}`)
    connection.query("select id from hospital_information where email = ?", email, (err, result) => {
        if (err) throw err;
        let hospital_id = result[0].id;
        connection.query("select * from patientappointment where hospital_id = ?", hospital_id, (err, result) => {
            if (err) throw err;
            res.render("hospitalsAppointments", { data: result })
        })
    })
})


app.listen(port, () => {
    console.log(`the app is listing at port http://localhost:${port}`)
})