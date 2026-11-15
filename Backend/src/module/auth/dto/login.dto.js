import joi from "joi";
import BaseDto from "../../../comman/dto/base.dto.js";

class LoginDto extends BaseDto{
    static schema = joi.object({
        email: joi.string().trim().email().required(),
        password: joi.string().trim().min(6).max(20).required(),
    })
}   

export default LoginDto;