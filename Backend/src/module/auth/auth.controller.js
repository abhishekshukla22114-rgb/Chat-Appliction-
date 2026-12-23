import * as authService from "./auth.service.js"
import ApiResponse from "../../comman/utiles/Api-response.js"
import User from "../auth/auth.module.js"

export const registerDto = async(req, res)=>{
    const user = await authService.register(req.body);
    ApiResponse.created(res, "Registration sucess", user)
}
export const loginDto = async(req, res)=>{
    const {User_data, accessToken, refreshToken} = await authService.login(req.body);

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    ApiResponse.created(res, "Login sucess", {User_data, accessToken, refreshToken})
}
export const logout = async(req, res)=>{
    await authService.logout(req.user.id)
    res.clearCookie("refreshToken");
    ApiResponse.ok(res, "Logout sucess", null)
}
export const takeUser = async(req, res)=>{
    const user = await authService.usersData(req.user.id);
    ApiResponse.ok(res, "User data fetched sucess", user)
}
export const refreshDto = async(req, res)=>{
    const token = req.cookies?.refreshToken;

    const { accessToken, refreshToken} = await authService.refresh(token);
    res.cookie("refreshToken", refreshToken,{
        httpOnly:true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7*24*60*60*1000,
    });
    ApiResponse.created(res, "Refresh sucess", { accessToken})
}

export const savePushSubscription = async(req, res) =>{
    console.log("..........13 backend ka check point ");
    try{
        const userId = req.user.id;
        const { subscription } = req.body;

        await User.findByIdAndUpdate(userId, {PushSubscription: subscription});
        return res.status(200).json({
            success: true,
            message:"push subscription saved",
        });

    }catch(err){
        console.error("Save subscription error:", err);
        return res.status(500).json({success: false, message:"Server error"})
    }
}

export const removePushSubscription = async(req, res) =>{
    try{
        const userId = req.user.id;
        await User.findByIdAndUpdate(userId,{PushSubscription:null});

        return res.status(200).json({
            success:true,
            message:"Push subscription removed",
        });
    }catch(err){
        console.error("Remove subscription error:",err);
        return res.status(500).json({success:false, message:"Server error"});
    }
};

export default {registerDto, loginDto, logout, takeUser, refreshDto, savePushSubscription,removePushSubscription};