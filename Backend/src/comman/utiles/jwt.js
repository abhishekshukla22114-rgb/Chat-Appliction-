import crypto from "crypto"
import jwt from "jsonwebtoken"
import APi_error from './APi-Error.js';

const genrateAccessToken = (payload)=>{
    const Acetoken =  jwt.sign(payload, process.env.jwt_access_secret,{
        expiresIn: process.env.jwt_access_expire || '15m'
    })
    return Acetoken;
}

const verifyAccessToken = (Acetoken)=>{
    try{
        const decoded = jwt.verify(Acetoken, process.env.jwt_access_secret)
        return decoded;
    } catch (error) {
        throw new APi_error.unauthorized("Invalid access token");
    }
}

const genrateRefreshToken = (payload)=>{
    const token = jwt.sign(payload, process.env.jwt_refresh_secret,{
        expiresIn: process.env.jwt_refresh_expiration?.trim() || '7d'
    })
    return token;
}

const verifyRefreshToken = (token)=>{
    try{
        const decoded = jwt.verify(token, process.env.jwt_refresh_secret)
        return decoded;
    }
    catch(error){
        throw new APi_error.unauthorized("Invalid refresh token")
    }
}

const genrateResetToken = ()=>{
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex")

    return {rawToken, hashedToken}
}


export {
    genrateResetToken,
    genrateAccessToken,
    verifyAccessToken,
    genrateRefreshToken,
    verifyRefreshToken
}