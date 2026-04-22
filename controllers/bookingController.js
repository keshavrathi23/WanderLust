const Booking = require("../models/booking");
const Listing = require("../models/listing");

// module.exports.createBooking = async (req, res) => {
//     const listing = await Listing.findById(req.params.id);

//     let { persons } = req.body;

//     persons = Number(persons); // convert to number

//     if (persons <= 0) {
//         req.flash("error", "Number of persons must be greater than 0");
//         return res.redirect(`/listings/show/${req.params.id}`);
//     }

//     const totalPrice = listing.price * persons;

//     const booking = new Booking({
//         user: req.user._id,
//         listing: listing._id,
//         persons,
//         totalPrice
//     });

//     await booking.save();

//     req.flash("success", "Booking successful!");
//     res.redirect("/bookings");
// };

module.exports.myBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id })
        .populate("listing")
        .populate("user");

    res.render("bookings/index.ejs", { bookings });
};

module.exports.deleteBooking = async (req, res) => {
    const { id } = req.params;

    await Booking.findByIdAndDelete(id);

    req.flash("success", "Booking cancelled successfully!");

    res.redirect("/bookings");
};


const Razorpay = require("razorpay");

const razorpay = new Razorpay({
    key_id: "rzp_test_Sf1LqmDstVO8AT",   
    key_secret: "RQv7HS0XkYBaO8jUIuLI5Vo4"
});

module.exports.createOrder = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }

        const { persons } = req.body;

        if (!persons || persons <= 0 || persons > 10) {
            return res.status(400).json({ error: "Invalid persons" });
        }

        const amount = listing.price * persons * 100;

        const options = {
            amount,
            currency: "INR",
            receipt: "order_" + Date.now()
        };

        const order = await razorpay.orders.create(options);

        res.json({
            orderId: order.id,
            amount,
            key: razorpay.key_id
        });

    } catch (err) {
        console.log("Error in createOrder:", err);
        res.status(500).json({ error: "Something went wrong" });
    }
};

module.exports.paymentSuccess = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);

        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }

        const persons = Number(req.query.persons);

        if (!persons || persons <= 0) {
            req.flash("error", "Invalid number of persons");
            return res.redirect(`/listings/show/${req.params.id}`);
        }

        const totalPrice = listing.price * persons;

        const booking = new Booking({
            user: req.user._id,
            listing: listing._id,
            persons,
            totalPrice
        });

        await booking.save();

        req.flash("success", "Payment successful & booking confirmed!");

        res.redirect("/bookings");

    } catch (err) {
        console.log("Error in paymentSuccess:", err);
        req.flash("error", "Something went wrong after payment");
        res.redirect("/listings");
    }
};