import Api_error from '../../comman/utiles/APi_Error.js';
import User from "./auth.module.js";
import { verifyAccessToken } from "../../comman/utiles/jwt.js";


export const authenticate = async (req, res, next) => {
    let token ;
    console.log("..........12")
    if (req.headers.authorization?.startsWith('Bearer ')) {
        token = req.headers.authorization.split(' ')[1];    
    }
    if (!token) {
        return next(Api_error.unauthorized("Token not provided"));   
    }
    console.log(token);
    const decoded = await verifyAccessToken(token);
    const user = await User.findById(decoded.id)
    if(!user){
        return next(Api_error.unauthorized("User not found"));
    }
    req.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
    }
    next();
}
export const authorize = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(Api_error.forbidden("Insufficient permissions"));
        }
        next();
    };
};

export default { authenticate, authorize }