const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

module.exports.postReview = async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    const newReview = new Review(req.body.review);

    newReview.author = res.locals.currUser._id;
    listing.reviews.push(newReview);
    //add in both models
   await newReview.save();
   await listing.save();
    req.flash("addReview","New Review Added!");
   res.redirect(`/listings/show/${id}`);
}

module.exports.deleteReview = async(req,res)=>{
    let {id,reviewId} = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews : reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("deleteReview","Review Deleted!!"); 
    res.redirect(`/listings/show/${id}`);
}