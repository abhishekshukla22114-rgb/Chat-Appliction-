import crypto from 'crypto'
import jwt from 'jsonwebtoken';
import connectDB from "../../comman/config/db.js";
import validate from "../../comman/middlewere/validation-middlewere.js";
import APi_error from "../../comman/utiles/APi-Error.js ";
import { genrateAccessToken, 
    genrateRefreshToken,
    genrateResetToken, 
    verifyAccessToken, 
    verifyRefreshToken } from "../../comman/utiles/jwt.js";
import User from "./auth.module.js"
import bcrypt from 'bcryptjs';


const hashedToken = (token)=>
    crypto.createHash("sha256").update(token).digest("hex")


const register = async({name, email, password, phone_number})=>{

    const existing = await User.findOne({email})
    if(existing) throw APi_error.conflict("User is this email already existed")
    const {rawToken, hashToken} = genrateResetToken()
    
    const hashPassword = await bcrypt.hash(password,10);
    const user = await User.create({
        name: name,
        email,
        password:hashPassword,
        phone_number,
        verificationToken: hashedToken
    })
    // TODO: Send an email to user with token : rawToken
    
    const userObj = user.toObject()
    delete userObj.password

    delete userObj.verificationToken

    return userObj;
}
const login = async({email, password}) =>{
    
    const User_data = await User.findOne({email}).select("+password");
    
    if(!User_data){
        throw APi_error.notFound("User not found");
    }
    if(!User_data.isVerified){
        throw APi_error.unauthorized("User is not verified");
    }
    if(!(await User_data.comparePassword(password))){
    
        throw APi_error.unauthorized("Invalid password");
    }

    const accessToken = genrateAccessToken({id: User_data._id, email: User_data.email});
    const refreshToken = genrateRefreshToken({id: User_data._id})
    
    User_data.refreshtoken = hashedToken(refreshToken);
    await User_data.save({validateBeforeSave:false});

    const userObj = User_data.toObject();
    // delete userObj.password;
    // delete userObj.refreshtoken;
    return {User_data: userObj, accessToken, refreshToken};
}
const refresh = async(token)=>{
    if(!token){
        throw APi_error.unauthorized("Invalid token")
    }
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id).select("+refreshtoken")

    if(!user ){
        throw APi_error.unauthorized("User is not found")
    }

    if(user.refreshtoken !== hashedToken(token)){
        throw APi_error.unauthorized("Invalid refresh token");
    }

    const accessToken = genrateAccessToken({id: user._id, email: user.email})
    const refreshToken =  genrateRefreshToken({id: user._id});

    user.refreshtoken = hashedToken(refreshToken);
    await user.save();


    return {accessToken , refreshToken};
}
const logout = async(userId) =>{
    const user = await User.findById(userId);
    if(!user) throw APi_error.unauthorized("User is not found")

    user.refreshtoken = undefined;
    await user.save({validateBeforeSave: false});
}
const forgetPasswrod = async(email)=>{
    const user = await User.findOne({email});
    if(!user) throw APi_error.notFound("User is not found") 
    
    const restToken = crypto.randomBytes(32).toString("hex");
    const haseRap = hashedToken(restToken);

    user.passwordResetToken = haseRap;
    user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
    
    await user.save({validateBeforeSave: false});

}
const usersData = async(loggedInUser)=>{
    const users = await User.find({_id: {$ne: loggedInUser}})
    .select("-password -refreshtoken")
    .sort({createdAt: -1});

    return users;
}

export {register, login, refresh, logout, forgetPasswrod,usersData};