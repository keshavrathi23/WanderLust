const express = require("express");
const ejs = require("ejs");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const Listing = require("./models/listing.js"); //ye model hai humara stored in a variable "Listing"
//importing 'Listing' model from models folder and save it to variable Listing
const method = require("method-override");
const ejsMate = require("ejs-mate");
const asyncWrap = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingSchema , reviewSchema } = require("./schema.js"); //for server validation schema i.e. server side se error
const { findById } = require("./models/review.js");
//handle karne ke liye kya kya constraints hona woh define hai ye model mei
const Review = require("./models/review.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const {isLoggedIn , isOwner , isAuthor} = require("./middleware.js");
const {saveRedirectUrl} = require("./middleware.js");
const listingController = require("./controllers/listingsController.js")
const reviewController = require("./controllers/reviewController.js")
const userController = require("./controllers/userController.js")
const multer = require("multer");
const upload = multer({dest : 'uploads/'});
const bookingController = require("./controllers/bookingController");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(method("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "public")));

const sessionOptions = {
    secret:"mysupersecretcode",
    resave:false,
    saveUninitialized:true,
    cookies:{
        expires:Date.now() + 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    }
};
app.use(session(sessionOptions));

// app.use(session(sessionOptions));
app.use(flash());
//middleware for "flash messages" (VVV-IMP)-->
// app.use((req,res,next)=>{
//     res.locals.currUser = req.user;
//     next();
// });

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser((user, done) => {
    done(null, user.id); // Store only the user ID in the session
});
passport.deserializeUser(async(id, done) => {
    try{
        const user = await User.findById(id); 
        done(null,user);
    }catch(err){
    done(err,null);
    }
});// get user's info using id from db and store it in req.user that is accessible everywhere

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");

 // VVV IMP -->   
    res.locals.currUser = req.user; 
// will store current user from req.user into local variable "currUser" jo kahi bhi accessible hai even templates mai bhi
    
   next();
})

main()
    .then(() => {
        console.log("connected to DataBase");
    })
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}


app.get("/", (req, res) => {
    res.send("I am root");
});

//just for adding data in User model to make it permanent
// app.get("/demouser",asyncWrap(async(req,res)=>{
//     const fakeUser = new User({
//         email:"abc@mail.com",
//         username:"abc",
//     });

//    let registeredUser = await User.register(fakeUser,"helloworld");
   
//    // VVVV IMPPPP -->
//    // model.register(data,"password") takes data for the model and password to save that model in the database
//    // and it automatically checks if username is unique or not
//    res.send(registeredUser);
// }));


// SignUp
app.get("/signup",userController.renderSignupPage);

app.post("/signup",asyncWrap(userController.signup));

// Login
app.get("/login",userController.renderLoginPage);

// VVVVV IMPPP --> passport.authenticate() acts as a middleware and authenticates if user's details
// already present in db or not ,if yes , it will go to next i.e. callback ,else it will be on same page
app.post("/login",saveRedirectUrl,
    passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),
    userController.login);

app.get("/logout",userController.logout);

//just for testing db and adding something to db 
//to create it permanently

// app.get("/listings",async(req,res)=>{

// const sampleListing = new Listing({  //model store in variable->'Listing'
// title:"My Villa",
// description:"My Dream Place",
// price:1200,
// location:"Goa",
// country:"INDIA"
// });

// await sampleListing.save()
// .then(()=>{
//     console.log("new data Saved in db");
// })
// .catch((err)=>{
// console.log(err);
// });

// res.send("Saved");
// });

//for server side validations of listing
const validateListing = (req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        throw new ExpressError(400,error.message);
    }else{
        next();
    }
};

//for server side validation of reviews
const validateReview = (req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        throw new ExpressError(400,error.message);
    }else{
        next();
    }
};

//index route to print all listings
app.get("/listings", asyncWrap(listingController.printAllListings));

// //show route that shows complete data of an indivisual list when clicked on it
app.get("/listings/show/:id", asyncWrap(listingController.showEachListing));


// //create new route
app.get("/listings/new",isLoggedIn, listingController.renderPageToCreateListing);

// //Create route
app.post("/listings",isLoggedIn,upload.single("image"),
    asyncWrap(listingController.createListing));


// //edit route
app.get("/listings/:id/edit",isLoggedIn,isOwner, asyncWrap(listingController.editListing));

// //update route
app.put("/listing/:id/update", asyncWrap(listingController.updateListing));

// //delete route
app.delete("/listings/:id/delete",isLoggedIn,isOwner, asyncWrap(listingController.deleteListing));

// create booking
app.post("/listings/:id/book", isLoggedIn, asyncWrap(bookingController.createBooking));

// show user's bookings
app.get("/bookings", isLoggedIn, asyncWrap(bookingController.myBookings));

// delete booking
app.delete("/bookings/:id", isLoggedIn, asyncWrap(bookingController.deleteBooking));

//create order
app.post("/create-order/:id", isLoggedIn, bookingController.createOrder);

app.get("/payment-success/:id", isLoggedIn, bookingController.paymentSuccess);

// // Review Route to add review in db so "POST" request for adding something
app.post("/listings/:id/reviews",isLoggedIn,asyncWrap(reviewController.postReview));

// // Delete a Review from review model and reviews array of listing model both
app.delete("/listings/:id/review/:reviewId",isLoggedIn,isAuthor,asyncWrap(reviewController.deleteReview));

// jaha req aai hai agar woh route exits hi nhi karte toh woh sabhi iss pe aayege and yaha se error
// throw hoga error handeling middleware pe with status and msg
// "*" matlab all i.e. woh sabhi jo exist nhi karte yaha aayege
app.all("*", (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
})

//error handeling middleware
app.use((err, req, res, next) => {
    let { status = 500, message = "Something went wrong" } = err; //err se status and msg nikal rhe hai
    //and kuch nhi nikalega toh default value rakh di 500,"Something went wrong"
    res.render("./listings/errors.ejs", { message });
});

app.listen(8080, () => {
    console.log("Server is running at port 8080");
});