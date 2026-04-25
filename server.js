// server.js

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

/* ================= MIDDLEWARE ================= */

app.use(cors());
app.use(express.json());

/* ================= DATABASE ================= */

mongoose.connect("mongodb://127.0.0.1:27017/hospitalDB")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

/* ================= MODELS ================= */

/* USERS */
const User = mongoose.model("User", {
  email: String,
  password: String
});

/* APPOINTMENTS */
const Appointment = mongoose.model("Appointment", {
  name: String,
  phone: String,
  doctor: String,
  otp: String,
  query: String,
  date: String,
  time: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/* OTP */
const Otp = mongoose.model("Otp", {
  phone: String,
  otp: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

/* ================= ROUTES ================= */

/* HOME */
app.get("/", (req,res)=>{
  res.send("Hospital Backend Running");
});

/* ================= LOGIN ================= */
/*
1st time login -> create user
next time -> check password
*/

app.post("/login", async(req,res)=>{

  try{

    const { email, password } = req.body;

    if(!email || !password){
      return res.json({
        success:false,
        message:"Fill all fields"
      });
    }

    let user = await User.findOne({ email });

    /* NEW USER */
    if(!user){
      user = await User.create({
        email,
        password
      });

      return res.json({
        success:true,
        message:"New user created and login success"
      });
    }

    /* EXISTING USER */
    if(user.password === password){
      return res.json({
        success:true,
        message:"Login successful"
      });
    }else{
      return res.json({
        success:false,
        message:"Wrong password"
      });
    }

  }catch(err){
    res.json({
      success:false,
      message:"Login failed"
    });
  }

});

/* ================= REGISTER ================= */

app.post("/register", async(req,res)=>{

  try{

    const { email, password } = req.body;

    const oldUser = await User.findOne({ email });

    if(oldUser){
      return res.json({
        success:false,
        message:"User already exists"
      });
    }

    await User.create({
      email,
      password
    });

    res.json({
      success:true,
      message:"Registered successfully"
    });

  }catch(err){
    res.json({
      success:false,
      message:"Register failed"
    });
  }

});

/* ================= SEND OTP ================= */

app.post("/send-otp", async(req,res)=>{

  try{

    const { phone } = req.body;

    if(!phone){
      return res.json({
        success:false,
        message:"Phone required"
      });
    }

    const otp = Math.floor(1000 + Math.random()*9000).toString();

    console.log("OTP:", otp);

    await Otp.create({
      phone,
      otp
    });

    res.json({
      success:true,
      message:"OTP Sent",
      otp:otp
    });

  }catch(err){
    res.json({
      success:false,
      message:"OTP Failed"
    });
  }

});

/* ================= BOOK APPOINTMENT ================= */

app.post("/book", async(req,res)=>{

  try{

    const {
      name,
      phone,
      doctor,
      otp,
      query,
      date,
      time
    } = req.body;

    if(
      !name ||
      !phone ||
      !doctor ||
      !otp ||
      !query ||
      !date ||
      !time
    ){
      return res.json({
        success:false,
        message:"Fill all details"
      });
    }

    await Appointment.create({
      name,
      phone,
      doctor,
      otp,
      query,
      date,
      time
    });

    res.json({
      success:true,
      message:"Appointment booked"
    });

  }catch(err){
    res.json({
      success:false,
      message:"Booking failed"
    });
  }

});

/* ================= VIEW USERS ================= */

app.get("/users", async(req,res)=>{

  const data = await User.find();

  res.json(data);

});

/* ================= VIEW APPOINTMENTS ================= */

app.get("/appointments", async(req,res)=>{

  const data = await Appointment.find();

  res.json(data);

});

/* ================= VIEW OTP ================= */

app.get("/otps", async(req,res)=>{

  const data = await Otp.find();

  res.json(data);

});

/* ================= SERVER ================= */

app.listen(5000, ()=>{
  console.log("Server Running on Port 5000");
});