const Listing = require("./models/listing.js");
const Review = require("./models/review.js");

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        //redirect url after login i.e.post login
        req.session.redirectUrl = req.originalUrl;
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner = async(req,res,next)=>{
    let {id} = req.params;   
    const listing = await Listing.findById(id);
if(!listing.owner._id.equals(res.locals.currUser._id)){
    return res.redirect(`/listings/show/${id}`);
}
next();
}

module.exports.isAuthor = async(req,res,next)=>{
    let {id,reviewId} = req.params;   
    const review = await Review.findById(reviewId);
if(!review.author._id.equals(res.locals.currUser._id)){
    req.flash("error","You are not the author of this review");
    return res.redirect(`/listings/show/${id}`);
}
next();
}