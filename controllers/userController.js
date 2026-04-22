const User = require("../models/user.js");

module.exports.renderSignupPage = (req,res)=>{
    res.render("./users/signup.ejs");
}

module.exports.signup = async(req,res)=>{
    try{
        let {username,email,password} = req.body;
        const newUser = new User({username,email,password});
        const registeredUser =  await User.register(newUser,password); // (VVVIMP) stores in db (yaad rakhna IMP hai bohot)
    // to Login automatically after Signup (VVV IMP)
        req.login(registeredUser,(err)=>{
            if(err){
               return next(err); // 'return' taaki aage na jaye control (IMP)
            }  
        req.flash("loginSuccess","Loginned Successfully!!!"); 
        res.redirect("/listings");     
        });
    }catch(e){
        console.log("error" , e.message);
        res.redirect("/signup");
    }
}

module.exports.renderLoginPage = (req,res)=>{
    res.render("./users/login.ejs");
}

module.exports.login = async(req,res)=>{ 
    if(res.locals.redirectUrl){
       return res.redirect(res.locals.redirectUrl);
    }
    res.redirect("/listings");
}

module.exports.logout = (req,res,next)=>{
    req.logout((err)=>{
        if(err){
            next(err);
        }
        req.flash("success" , "You are loggedout");
        res.redirect("/listings");
    })
}