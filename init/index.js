//iss file mai import i.e require hua sara
//data db mei store kiya jaayega

//VVVIMP Steps to do that are:

// 1.require mongoose
// 2.require 'model'i.e.listing(here)
// 3.create connection with database , since connection is created here so we do not
// need to export this file to server like we did to files in model folder 
// since connection was not created there

// 4.add data for testing

const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

//VVV IMP
//here we need to require data.js file jo export ho ke
//yaha pe aayege data le ke
const initData = require("./data.js");

//connection with db
main()
.then(()=>{
    console.log("Connected to db");
})
.catch((err)=>{
    console.log(err);
});
async function main(){
await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDB = async () => {
    await Listing.deleteMany({});//delete existing data

// VVV IMP -->
    // .map() se har ek 'obj' mai '...obj'=obj toh same rahega par owner bhi add hoga
    // .map() new array banata hai toh usko fir se original array
    // mai dal rhe hai i.e initData.data = ...
    initData.data = initData.data.map((obj)=>({...obj,
        owner : "67b1d78b0d488da91b5ad2ea", // assigning id of any user from User model
    }));
    await Listing.insertMany(initData.data);//then add new data
    console.log("data was initialized");
  };
  
  initDB(); //function call
