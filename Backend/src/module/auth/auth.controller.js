import * as authService from "./auth.service.js"
import ApiResponse from "../../comman/utiles/Api-response.js"

export const registerDto = async(req, res)=>{
    const user = await authService.register(req.body);
    ApiResponse.create(res, "Registration sucess", user)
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
    ApiResponse.create(res, "Refresh sucess", { accessToken})
}

export default {registerDto, loginDto, logout, takeUser, refreshDto};